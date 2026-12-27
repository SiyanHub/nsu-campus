//! Diffuse sky visibility for architectural meshes. Project one building
//! onto a sequence of orthographic depth buffers, then gather at its own
//! vertices. This runs during export. Walking does not trace any of these rays.
//!
//! Two-sided geometry is common in the reconstruction. Keep both hemispheres
//! separate so a flipped face cannot turn a sunlit wall into a black one.
use std::cell::RefCell;
use std::f32::consts::TAU;
type V = [f32; 3];
#[derive(Default)]
struct Workspace {
    points: Vec<V>,
    normals: Vec<V>,
    faces: Vec<[u32; 3]>,
    light: Vec<u8>,
}
thread_local! {
    static BOX: RefCell<Workspace> = RefCell::new(Workspace::default());
}
#[unsafe(no_mangle)]
pub extern "C" fn sky_positions(points: usize, count: usize) -> *mut V {
    BOX.with(|m| {
        let mut mesh = m.borrow_mut();
        mesh.points.resize(points, [0.; 3]);
        mesh.normals.resize(points, [0.; 3]);
        mesh.faces.resize(count, [0; 3]);
        mesh.points.as_mut_ptr()
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn sky_normals() -> *mut V {
    BOX.with(|m| m.borrow_mut().normals.as_mut_ptr())
}
#[unsafe(no_mangle)]
pub extern "C" fn sky_triangles() -> *mut [u32; 3] {
    BOX.with(|m| m.borrow_mut().faces.as_mut_ptr())
}
#[unsafe(no_mangle)]
pub extern "C" fn sky_access(directions: usize) -> *const u8 {
    BOX.with(|m| {
        let mut d = m.borrow_mut();
        d.light = sky(&d.points, &d.normals, &d.faces, directions.clamp(4, 64));
        d.light.as_ptr()
    })
}
#[inline]
fn dot(a: V, b: V) -> f32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}
#[inline]
fn sub(a: V, b: V) -> V {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}
#[inline]
fn project(p: V, s: V, t: V, l: V) -> V {
    [dot(p, s), dot(p, t), dot(p, l)]
}
fn raster(a: V, b: V, c: V, depth: &mut [f32], w: usize) {
    let x0 = a[0].min(b[0]).min(c[0]).ceil() as usize;
    let x1 = a[0].max(b[0]).max(c[0]) as usize;
    let y0 = a[1].min(b[1]).min(c[1]).ceil() as usize;
    let y1 = a[1].max(b[1]).max(c[1]) as usize;
    if x1 < x0 || y1 < y0 {
        return;
    }
    let m = sub(b, a);
    let n = sub(c, a);
    let area = m[0] * n[1] - m[1] * n[0];
    if area.abs() < 0.015 {
        return;
    }
    let inv = 1. / area;
    let right = n[1] * inv;
    let left = -m[1] * inv;
    for y in y0..=y1 {
        let dx = x0 as f32 - a[0];
        let dy = y as f32 - a[1];
        let mut u = (dx * n[1] - dy * n[0]) * inv;
        let mut v = (dy * m[0] - dx * m[1]) * inv;
        let row = &mut depth[y * w + x0..=y * w + x1];
        for t in row {
            if u >= -0.0003 && v >= -0.0003 && u + v <= 1.0003 {
                *t = t.max(a[2] + u * m[2] + v * n[2]);
            }
            u += right;
            v += left;
        }
    }
}
fn sky(points: &[V], normals: &[V], faces: &[[u32; 3]], directions: usize) -> Vec<u8> {
    if points.is_empty() {
        return vec![];
    }
    let mut lo = [f32::INFINITY; 3];
    let mut hi = [f32::NEG_INFINITY; 3];
    for p in points {
        for i in 0..3 {
            lo[i] = lo[i].min(p[i]);
            hi[i] = hi[i].max(p[i]);
        }
    }
    let span = sub(hi, lo);
    let scale = (1450. / dot(span, span).sqrt().max(1.)).min(8.);
    let mut uv = vec![[0.; 3]; points.len()];
    let mut sums = vec![[0f32; 4]; points.len()];
    let mut depth = Vec::new();
    for k in 0..directions {
        // Stratified hemisphere directions. Avoid the unstable near-horizon band.
        let a = TAU * ((k as f32 + 0.31) * 0.618034).fract();
        let y = 0.065 + 0.925 * (k as f32 + 0.5) / directions as f32;
        let (sin, cos) = a.sin_cos();
        let h = (1. - y * y).sqrt();
        let light = [h * cos, y, h * sin];
        let s = [-sin * scale, 0., cos * scale];
        let t = [-cos * y * scale, h * scale, -sin * y * scale];
        let mut u0 = f32::INFINITY;
        let mut u1 = f32::NEG_INFINITY;
        let mut v0 = f32::INFINITY;
        let mut v1 = f32::NEG_INFINITY;
        for (dst, &p) in uv.iter_mut().zip(points) {
            *dst = project(sub(p, lo), s, t, light);
            u0 = u0.min(dst[0]);
            u1 = u1.max(dst[0]);
            v0 = v0.min(dst[1]);
            v1 = v1.max(dst[1]);
        }
        let w = (u1 - u0).ceil() as usize + 5;
        let rows = (v1 - v0).ceil() as usize + 5;
        for p in &mut uv {
            p[0] += 2. - u0;
            p[1] += 2. - v0;
        }
        depth.clear();
        depth.resize(w * rows, f32::NEG_INFINITY);
        for &[a, b, c] in faces {
            raster(
                uv[a as usize],
                uv[b as usize],
                uv[c as usize],
                &mut depth,
                w,
            )
        }
        for ((p, normal), sum) in uv.iter().zip(normals).zip(sums.iter_mut()) {
            let facing = dot(light, *normal);
            let weight = facing.abs();
            if weight < 0.12 {
                continue;
            }
            let x = (p[0] + 0.5) as usize;
            let y = (p[1] + 0.5) as usize;
            let dz = depth[y * w + x] - p[2];
            let index = if facing > 0. { 0 } else { 2 };
            // Depth bias follows the texel footprint on the sampled plane.
            let bias = 0.084 + 0.68 / (scale * weight);
            let cover = ((dz - bias) * 3.9).clamp(0., 1.);
            sum[index] += weight;
            sum[index + 1] += weight * (1. - cover);
        }
    }
    sums.iter()
        .map(|a| {
            let mut sky = 0f32;
            for i in [0, 2] {
                if a[i] > directions as f32 * 0.061 {
                    sky = sky.max(a[i + 1] / a[i]);
                }
            }
            (255. * sky).round() as u8
        })
        .collect()
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn floor_open_and_covered() {
        // One horizontal face and a wider roof. A probe one metre under
        // the middle must be shaded; a probe outside the eave stays lit.
        let p = [
            [-4., 1., -4.],
            [4., 1., -4.],
            [4., 1., 4.],
            [-4., 1., 4.],
            [0., 0., 0.],
            [14., 0., 0.],
            [0., 1., 0.],
        ];
        let n = [[0., 1., 0.]; 7];
        let f = [[0, 1, 2], [2, 3, 0]];
        let v = sky(&p, &n, &f, 32);
        assert!(v[4] < 45 && v[5] > 241 && v[6] == 255, "{v:?}");
        let reversed = sky(&p, &[[0., -1., 0.]; 7], &[[0, 2, 1], [2, 0, 3]], 32);
        assert_eq!(v, reversed);
    }
    #[test]
    fn upright_surfaces_do_not_occlude_themselves() {
        let p = [
            [-7., 0., 0.],
            [7., 0., 0.],
            [7., 5., 0.],
            [-7., 5., 0.],
            [0., 2., 0.],
        ];
        let v = sky(&p, &[[0., 0., 1.]; 5], &[[0, 1, 2], [2, 3, 0]], 28);
        assert!(v.iter().all(|n| *n > 251));
    }
}

//! Broad phase in 12 m bins followed by exact polygon and disc tests.
//! A separate instance is constructed for each map, including in the route checker.
use std::cell::RefCell;
type Point = [f64; 2];
const BIN: f64 = 12.0;
const WALKER: f64 = 0.35;
const STEM_R2: f64 = 0.18;

#[derive(Debug)]
struct Object {
    bounds: [f64; 4],
    verts: Vec<Point>,
    radius2: f64,
}
impl Object {
    fn hit(&self, x: f64, z: f64) -> bool {
        let [x1, z1, x2, z2] = self.bounds;
        if x < x1 || x > x2 || z < z1 || z > z2 {
            return false;
        }
        if self.verts.len() == 1 {
            let [a, b] = self.verts[0];
            return (x - a) * (x - a) + (z - b) * (z - b) < self.radius2;
        }
        let mut hit = false;
        let [mut a, mut b] = *self.verts.last().unwrap();
        for &[c, d] in &self.verts {
            let u = c - a;
            let v = d - b;
            let dot = u * u + v * v;
            if (b > z) != (d > z) && x < u * (z - b) / v + a {
                hit = !hit;
            }
            let h = if dot > 0. {
                (((x - a) * u + (z - b) * v) / dot).clamp(0., 1.)
            } else {
                0.
            };
            let dx = x - a - h * u;
            let dz = z - b - h * v;
            if dx * dx + dz * dz < self.radius2 {
                return true;
            }
            a = c;
            b = d;
        }
        hit
    }
}
#[derive(Default)]
struct Map {
    bounds: [f64; 4],
    nx: usize,
    nz: usize,
    bins: Vec<Vec<usize>>,
    objects: Vec<Object>,
    buffer: Vec<f64>,
    end: Point,
}
impl Map {
    fn start(&mut self, bounds: [f64; 4]) {
        let [x, z, end_x, end_z] = bounds;
        self.bounds = bounds;
        self.nx = ((end_x - x) / BIN).ceil() as usize + 1;
        self.nz = ((end_z - z) / BIN).ceil() as usize + 1;
        self.bins = vec![Vec::new(); self.nx * self.nz];
        self.objects.clear();
    }
    fn cell(&self, x: f64, z: f64) -> (usize, usize) {
        let i = ((x - self.bounds[0]) / BIN).floor() as usize;
        let j = ((z - self.bounds[1]) / BIN).floor() as usize;
        (i.min(self.nx - 1), j.min(self.nz - 1))
    }
    fn add(&mut self, verts: Vec<Point>, radius: f64) {
        let mut bounds = [
            f64::INFINITY,
            f64::INFINITY,
            f64::NEG_INFINITY,
            f64::NEG_INFINITY,
        ];
        for &[x, z] in &verts {
            bounds[0] = bounds[0].min(x - radius);
            bounds[1] = bounds[1].min(z - radius);
            bounds[2] = bounds[2].max(x + radius);
            bounds[3] = bounds[3].max(z + radius);
        }
        let (i0, j0) = self.cell(bounds[0], bounds[1]);
        let (i1, j1) = self.cell(bounds[2], bounds[3]);
        for j in j0..=j1 {
            for i in i0..=i1 {
                self.bins[j * self.nx + i].push(self.objects.len());
            }
        }
        self.objects.push(Object {
            bounds,
            verts,
            radius2: radius * radius,
        });
    }
    fn blocked(&self, x: f64, z: f64) -> bool {
        let [left, top, right, bottom] = self.bounds;
        if !(x >= left && x <= right && z >= top && z <= bottom) || self.bins.is_empty() {
            return true;
        }
        let (i, j) = self.cell(x, z);
        self.bins[j * self.nx + i]
            .iter()
            .any(|&k| self.objects[k].hit(x, z))
    }
    fn clear(&self, x: f64, z: f64, a: f64, b: f64) -> bool {
        let count = (((x - a) * (x - a) + (z - b) * (z - b)).sqrt() / 0.125)
            .ceil()
            .max(1.) as usize;
        (1..=count).all(|i| {
            let f = i as f64 / count as f64;
            !self.blocked(x + (a - x) * f, z + (b - z) * f)
        })
    }
    // Subdivide even long frames to avoid crossing a trunk between samples.
    // First try the true diagonal. If it hits, project motion onto the contact tangent.
    fn sweep(&self, x: f64, z: f64, dx: f64, dz: f64) -> Point {
        let count = (((dx * dx + dz * dz).sqrt() / 0.10).ceil() as usize).clamp(1, 1024);
        let (mut u, mut v) = (x, z);
        let (a, b) = (dx / count as f64, dz / count as f64);
        for _ in 0..count {
            if !self.blocked(u + a, v + b) {
                u += a;
                v += b;
                continue;
            }
            let mut best = 0.;
            let mut next = [u, v];
            let (i, j) = self.cell(u + a, v + b);
            for &k in &self.bins[j * self.nx + i] {
                let obj = &self.objects[k];
                if !obj.hit(u + a, v + b) {
                    continue;
                }
                let mut r2 = f64::INFINITY;
                let mut normal = [0., 0.];
                let [mut px, mut pz] = *obj.verts.last().unwrap();
                for &[qx, qz] in &obj.verts {
                    let (ex, ez) = (qx - px, qz - pz);
                    let dot = ex * ex + ez * ez;
                    let t = if dot == 0. {
                        0.
                    } else {
                        (((u - px) * ex + (v - pz) * ez) / dot).clamp(0., 1.)
                    };
                    let (x0, z0) = (u - px - t * ex, v - pz - t * ez);
                    let d = x0 * x0 + z0 * z0;
                    if d < r2 {
                        r2 = d;
                        normal = [x0, z0];
                    }
                    px = qx;
                    pz = qz;
                }
                if r2 > 1e-14 {
                    let [nx, nz] = normal;
                    let dot = (nx * a + nz * b) / r2;
                    let (tx, tz) = (a - nx * dot, b - nz * dot);
                    let score = a * tx + b * tz;
                    if score > best && !self.blocked(u + tx, v + tz) {
                        best = score;
                        next = [u + tx, v + tz];
                    }
                }
            }
            if best <= 1e-11 {
                for (tx, tz) in [(a, 0.), (0., b)] {
                    let score = a * tx + b * tz;
                    if score > best && !self.blocked(u + tx, v + tz) {
                        best = score;
                        next = [u + tx, v + tz];
                    }
                }
            }
            [u, v] = next;
        }
        [u, v]
    }
}
thread_local! {static MAP:RefCell<Map>=RefCell::new(Map::default());}

// The JS host fills this slice immediately, before invoking commit_map.
// Packets contain [point count, radius, x0,z0,...]. No pointer is retained by JS.
#[unsafe(no_mangle)]
pub extern "C" fn map_buffer(n: usize) -> *mut f64 {
    MAP.with_borrow_mut(|m| {
        m.buffer.resize(n, 0.);
        m.buffer.as_mut_ptr()
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn commit_map(x: f64, z: f64, a: f64, b: f64) -> i32 {
    MAP.with_borrow_mut(|m| {
        if !(x < a && z < b && a - x < 5000. && b - z < 5000.) {
            return -1;
        }
        m.start([x, z, a, b]);
        let mut i = 0;
        while i < m.buffer.len() {
            if m.buffer.len() - i < 2 {
                return -2;
            }
            let n = m.buffer[i] as usize;
            let r = m.buffer[i + 1];
            i += 2;
            if n == 0 || n > (m.buffer.len() - i) / 2 {
                return -3;
            }
            let verts = m.buffer[i..i + n * 2]
                .chunks_exact(2)
                .map(|p| [p[0], p[1]])
                .collect();
            let radius = if r > 0. {
                r
            } else if n == 1 {
                STEM_R2.sqrt()
            } else {
                WALKER
            };
            m.add(verts, radius);
            i += n * 2;
        }
        m.objects.len() as i32
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn blocked(x: f64, z: f64) -> bool {
    MAP.with_borrow(|m| m.blocked(x, z))
}
#[unsafe(no_mangle)]
pub extern "C" fn clear_segment(x: f64, z: f64, a: f64, b: f64) -> bool {
    MAP.with_borrow(|m| m.clear(x, z, a, b))
}
#[unsafe(no_mangle)]
pub extern "C" fn sweep(x: f64, z: f64, dx: f64, dz: f64) -> f64 {
    MAP.with_borrow_mut(|m| {
        m.end = m.sweep(x, z, dx, dz);
        m.end[0]
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn swept_z() -> f64 {
    MAP.with_borrow(|m| m.end[1])
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn empty_and_concave() {
        let mut m = Map::default();
        m.start([-20., -20., 70., 70.]);
        m.add(
            vec![
                [0., 0.],
                [18., 0.],
                [18., 6.],
                [6., 6.],
                [6., 18.],
                [0., 18.],
            ],
            WALKER,
        );
        assert!(m.blocked(3., 10.));
        assert!(m.blocked(6.1, 8.));
        assert!(!m.blocked(8., 8.));
        assert!(m.blocked(-21., 0.));
        assert!(!m.clear(9., 23., 9., -3.));
        assert!(m.clear(8., 8., 16., 29.));
    }
    #[test]
    fn walls_slide_and_stems_stop() {
        let mut m = Map::default();
        m.start([-50., -50., 50., 50.]);
        m.add(vec![[1., 1.]], 0.34);
        let [x, z] = m.sweep(-3., 1., 7., 0.);
        assert!((0.55..=0.67).contains(&x));
        assert_eq!(z, 1.);
        m.add(vec![[5., 0.], [9., 0.], [9., 40.], [5., 40.]], WALKER);
        let [x, z] = m.sweep(4., 4., 2.5, 4.);
        assert!((4.54..=4.65).contains(&x));
        assert!((z - 8.).abs() < 1e-9);
    }
}

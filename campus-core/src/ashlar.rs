//! Relief and pigment share one ashlar layout. The public build stores
//! standard glTF base colour, tangent-space normals and packed occlusion,
//! roughness and metalness. No photograph is embedded in these maps.
//!
//! Warm stone is also built as individual blocks at the closest entrance.
//! The geometry queries the same course boundaries as the rasterizer.
use crate::paving::{noise, rand};
use std::cell::RefCell;

const N: usize = 1024;
const LAYER: usize = N * N * 3;
const COURSES: i32 = 20;
const BLOCKS: i32 = 16;
thread_local! {
 static MAPS: RefCell<Vec<u8>> = const { RefCell::new(Vec::new()) };
}
fn value(row: i32, i: i32, kind: i32) -> f64 {
    rand(row.rem_euclid(COURSES), i.rem_euclid(BLOCKS), 347 + kind)
}
#[unsafe(no_mangle)]
pub extern "C" fn ashlar_cut(row: i32, i: i32) -> f64 {
    let shift = (row.rem_euclid(2) as f64) * 0.5 + (value(row, 0, 76) - 0.5) * 0.24;
    (i as f64 + shift + (value(row, i, 4) - 0.5) * 0.62) / BLOCKS as f64
}
#[unsafe(no_mangle)]
pub extern "C" fn ashlar_depth(row: i32, i: i32) -> f64 {
    0.015 + 0.024 * value(row, i, 1)
}
fn smooth(v: f64) -> f64 {
    let x = v.clamp(0., 1.);
    x * x * (3. - 2. * x)
}
fn byte(v: f64) -> u8 {
    v.round().clamp(0., 255.) as u8
}
fn write(buff: &mut [u8], n: usize, warm: bool) {
    let size = n * n * 3;
    let mut height = vec![0f32; n * n];
    let (rows, columns) = if warm { (COURSES, BLOCKS) } else { (16, 8) };
    let px = 1. / n as f64;
    let mm = if warm { 4800. } else { 3424. };
    let cut = |row, i| {
        if warm {
            ashlar_cut(row, i)
        } else {
            (i as f64 + 0.5 * (row & 1) as f64) / columns as f64
        }
    };
    for y in 0..n {
        let v = (y as f64 + 0.5) * px;
        let row = (v * rows as f64).floor() as i32;
        let bed = ((v * rows as f64).fract() - 0.5).abs();
        let mut i = -2;
        for x in 0..n {
            let u = (x as f64 + 0.5) * px;
            while u >= cut(row, i + 1) {
                i += 1;
            }
            let left = cut(row, i);
            let right = cut(row, i + 1);
            let raw = (u - left).min(right - u).min((0.5 - bed) / rows as f64) * mm;
            let s = |k| value(row, i, k) - 0.5;
            let n1 = noise(u, v, 31, 27) - 0.5;
            let n2 = noise(u, v, 83, 117) - 0.5;
            let n3 = noise(u, v, 189, 73) - 0.5;
            let n4 = noise(u, v, 340, 57) - 0.5;
            let grit = rand(x as i32, y as i32, 1003) - 0.5;
            let broad = noise(u, v, 9, 11) - 0.5;
            let pockets = smooth((n2 * 0.45 + n3 * 0.76 + n4 * 0.79 - 0.19) * 5.);
            let chipped = 1.65 * n2 + 3. * n3 + 1.82 * n4 + grit * 2.3 - 2.35 * pockets;
            let gap = raw + if warm { chipped } else { chipped * 0.53 };
            let block = smooth((gap - 1.21) / 3.54);
            let relief = smooth((gap - 1.1) / 8.4);
            let stone = if warm {
                let r = s(6);
                // Quartz, pale buff, grey-green schist and occasional iron staining.
                let f = smooth((s(7) * 0.5 + n1 * 0.55 + n2 * 0.55 + n3 * 0.29 - 0.135) * 3.9);
                let l = 201.
                    + r * 78.
                    + s(10) * 24.
                    + broad * 14.
                    + n1 * 21.
                    + n2 * 27.
                    + n3 * 33.
                    + n4 * 29.
                    + grit * 29.
                    - pockets * 24.;
                let warm = s(9) * 37. + s(8) * 16. + f * 24.;
                [
                    l + warm + 6.,
                    l - 4. - f * 28.,
                    l - 8. - warm * 0.835 - f * 36.,
                ]
            } else {
                let cloud = (n1 * 1.2 + n2 * 0.6 + n3 * 0.8).abs();
                let l = 205. + s(6) * 43. + n1 * 15. + n2 * 19. + n3 * 31. + n4 * 24. + grit * 34.
                    - cloud * 13.
                    - pockets * 17.;
                [l + s(9) * 8., l + s(10) * 7., l - s(9) * 9. - 3.]
            };
            let mortar = 148. + n1 * 16. + n3 * 25. + grit * 46.;
            let idx = y * n + x;
            let off = idx * 3;
            let point = if warm {
                s(1) * 4.81 + n1 * 1.21 + n2 * 1.07 + n3 * 1.18 + n4 * 0.84 + grit * 0.56
                    - pockets * 0.67
            } else {
                s(1) * 1.9 + n2 * 0.58 + n3 * 0.73 + n4 * 0.56 + grit * 0.38
            };
            height[idx] = (relief * (6.5 + point)) as f32;
            for c in 0..3 {
                buff[off + c] = byte(mortar * (1. - block) + stone[c] * block)
            }
            buff[2 * size + off] = byte(166. + 89. * smooth((gap - 0.5) / 5.));
            buff[2 * size + off + 1] =
                byte(241. - block * (35. + s(15) * 29. + n2 * 18. + grit * 14.));
            buff[2 * size + off + 2] = 0;
        }
    }
    // Image rows point down. glTF normal maps use tangent +Y up.
    let inv = 1. / (px * mm * 2.);
    for y in 0..n {
        let t = (y + n - 1) % n;
        let b = (y + 1) % n;
        for x in 0..n {
            let l = (x + n - 1) % n;
            let r = (x + 1) % n;
            let nx = (height[y * n + l] - height[y * n + r]) as f64 * inv;
            let ny = (height[b * n + x] - height[t * n + x]) as f64 * inv;
            let k = 127.5 / (1. + nx * nx + ny * ny).sqrt();
            let a = size + (y * n + x) * 3;
            buff[a] = byte(127.5 + k * nx);
            buff[a + 1] = byte(127.5 + k * ny);
            buff[a + 2] = byte(127.5 + k);
        }
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn ashlar_texture(warm: i32) -> *const u8 {
    MAPS.with(|cell| {
        let mut bytes = cell.borrow_mut();
        bytes.resize(3 * LAYER, 0);
        write(&mut bytes, N, warm != 0);
        bytes.as_ptr()
    })
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn seams_and_bounds() {
        for row in -22..22 {
            for i in -19..19 {
                let a = ashlar_cut(row, i);
                assert!((ashlar_cut(row + COURSES, i + BLOCKS) - a - 1.).abs() < 1e-8);
                assert!(ashlar_cut(row, i + 1) - a > 0.019);
                assert!((0.015..=0.039).contains(&ashlar_depth(row, i)));
            }
        }
    }
    #[test]
    fn finite_normals_and_dielectric_stone() {
        let n = 128;
        let sz = 3 * n * n;
        let mut v = vec![0; sz * 3];
        for warm in [true, false] {
            write(&mut v, n, warm);
            for q in v[sz..2 * sz].chunks_exact(3) {
                let r: f64 = q.iter().map(|&x| (x as f64 / 127.5 - 1.).powi(2)).sum();
                assert!((r - 1.).abs() < 0.02 && q[2] > 127);
            }
            assert!(
                v[2 * sz..]
                    .chunks_exact(3)
                    .all(|q| q[0] >= 160 && q[1] > 128 && q[2] == 0)
            );
        }
    }
}

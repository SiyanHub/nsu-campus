//! Metric, deterministic clump geometry for the downloadable GLB and WebGL.
//! References give silhouettes. Counts, lengths, stem spacing, and angles are estimates.
//! A clump is a root fan. Bending segmented culms carry short articulated lateral
//! branches, each with separate sprays. No board spans more than one spray.
use std::cell::RefCell;
use std::f32::consts::TAU;
use std::ops::{Add, Mul, Sub};
type Colour = u32;
const CULM: u8 = 0;
const SPRAY: u8 = 1;
const RAW: u8 = 2;
const VERTEX_WORDS: usize = 9;
const QUAD_WORDS: usize = 1 + 4 * VERTEX_WORDS;
#[derive(Clone, Copy, Default)]
struct V(f32, f32, f32);
impl Add for V {
    type Output = Self;
    fn add(self, q: Self) -> Self {
        V(self.0 + q.0, self.1 + q.1, self.2 + q.2)
    }
}
impl Sub for V {
    type Output = Self;
    fn sub(self, q: Self) -> Self {
        V(self.0 - q.0, self.1 - q.1, self.2 - q.2)
    }
}
impl Mul<f32> for V {
    type Output = Self;
    fn mul(self, k: f32) -> Self {
        V(self.0 * k, self.1 * k, self.2 * k)
    }
}
impl V {
    fn n(self) -> Self {
        self * (self.0 * self.0 + self.1 * self.1 + self.2 * self.2)
            .max(1e-15)
            .sqrt()
            .recip()
    }
    fn cross(self, o: Self) -> Self {
        V(
            self.1 * o.2 - self.2 * o.1,
            self.2 * o.0 - self.0 * o.2,
            self.0 * o.1 - self.1 * o.0,
        )
    }
    fn radial(a: f32) -> Self {
        V(a.cos(), 0., a.sin())
    }
    fn values(self) -> [f32; 3] {
        [self.0, self.1, self.2]
    }
}
const UP: V = V(0., 1., 0.);
struct Random(u32);
impl Random {
    fn r(&mut self, a: f32, b: f32) -> f32 {
        self.0 = self.0.wrapping_mul(1664525).wrapping_add(1013904223);
        a + (b - a) * ((self.0 >> 8) as f32 / 16_777_216.)
    }
}
fn shade(c: Colour, k: f32) -> Colour {
    let ch = |i: u32| ((((c >> i) & 255) as f32 * k).round().clamp(0., 255.) as u32) << i;
    ch(16) | ch(8) | ch(0)
}
#[derive(Default)]
struct Plant {
    data: Vec<f32>,
    stems: u32,
    r: f32,
}
impl Plant {
    fn quad(&mut self, mat: u8, p: [V; 4], n: [V; 4], uv: [[f32; 2]; 4], col: [Colour; 4]) {
        self.data.push(mat as f32);
        for i in 0..4 {
            if mat == CULM && p[i].1 <= 2.5 {
                self.r = self.r.max(p[i].0.hypot(p[i].2));
            }
            self.data.extend(p[i].values());
            self.data.extend(n[i].values());
            self.data.extend(uv[i]);
            self.data.push(col[i] as f32)
        }
    }
    fn pipe(
        &mut self,
        a: V,
        b: V,
        radii: [f32; 2],
        sides: u32,
        co: Colour,
        mat: u8,
        span: [f32; 2],
    ) {
        let dir = (b - a).n();
        let normal = if dir.1.abs() > 0.87 {
            V(1., 0., 0.)
        } else {
            UP
        };
        let x = dir.cross(normal).n();
        let z = dir.cross(x);
        let ring = |t: f32| x * (TAU * t).cos() + z * (TAU * t).sin();
        for j in 0..sides {
            let u = j as f32 / sides as f32;
            let v = (j + 1) as f32 / sides as f32;
            let m = ring(u);
            let n = ring(v);
            let [r, s] = radii;
            let [y, k] = span;
            self.quad(
                mat,
                [a + m * r, a + n * r, b + n * s, b + m * s],
                [m, n, n, m],
                [[u, y], [v, y], [v, k], [u, k]],
                [co; 4],
            )
        }
    }
    fn leaves(&mut self, root: V, angle: f32, slope: f32, len: f32, light: f32, seed: &mut Random) {
        let outward = V::radial(angle);
        let side = outward.cross(UP);
        let dir = (outward + UP * slope).n();
        let twist = seed.r(-1.39, 1.39);
        let width =
            (side * twist.cos() + dir.cross(side) * twist.sin()) * (len * seed.r(0.32, 0.49));
        let tip = root + dir * len - UP * (len * 0.21);
        let left = (outward * 0.42 + UP * 0.85 - side * 0.31).n();
        let right = (outward * 0.42 + UP * 0.85 + side * 0.31).n();
        let end = (outward * 0.78 + UP * 0.52).n();
        let c = shade(0xf1f4df, light * seed.r(0.84, 1.09));
        let shade = shade(c, 0.82);
        // Two tapered pieces give the broadside and edge different visibility.
        let mid = (root + tip) * 0.5 + UP * (len * 0.072);
        let offset = width * 0.76;
        let narrow = width * 0.94;
        let lo = mid - width;
        let hi = mid + width;
        self.quad(
            SPRAY,
            [root - offset, root + offset, hi, lo],
            [left, right, right, left],
            [[0.002, 0.998], [0.998, 0.998], [0.998, 0.5], [0.002, 0.5]],
            [shade, shade, c, c],
        );
        self.quad(
            SPRAY,
            [lo, hi, tip + narrow, tip - narrow],
            [left, right, end, end],
            [[0.002, 0.5], [0.998, 0.5], [0.998, 0.002], [0.002, 0.002]],
            [c; 4],
        );
    }
    fn culm(&mut self, s: &mut Random, id: u32, count: u32, short: bool, fringe: bool) {
        let t = (id as f32 + 0.13) / (count as f32);
        let a = id as f32 * 2.39996 + s.r(-0.33, 0.33);
        let radial = V::radial(a);
        let side = radial.cross(UP);
        // The large clump beside the lawn has mature upright leaders and a
        // curtain of younger, arching canes. Generate additional internodes
        // instead of stretching the foliage texture with the tree height.
        let h = if fringe {
            s.r(10.55, 12.95) * (1. - 0.395 * t * t)
        } else {
            (1. - 0.27 * t * t) * s.r(6.78, 8.35) * (if short { 0.88 } else { 1. })
        };
        let rad = s.r(0.021, 0.039) * (1. - 0.14 * t) * if fringe { 1.23 } else { 1. };
        let origin = radial * (0.325 * t.sqrt()) - UP * 0.19;
        let fan = s.r(0.65, 1.18) * (0.28 + if fringe { 2.19 } else { 1.45 } * t);
        let wind = V(0.16, 0., -0.09);
        let pos = |f: f32| {
            origin
                + UP * (h * f)
                + radial * (fan * (0.32 * f + 0.68 * f * f))
                + side * (0.095 * (6.4 * f + a).sin() * f)
                + wind * f.powi(3)
        };
        let radius = |f: f32| rad * (1. - 0.77 * f.powi(2));
        let tint = match id % 6 {
            0 => 0xd3bb74,
            1 => 0x8dab5d,
            2 => 0xa7b363,
            3 => 0x9fae65,
            4 => 0x779454,
            _ => 0x829949,
        };
        let nodes = (h / s.r(0.34, 0.45)).round() as usize;
        let first = if fringe {
            s.r(0.37, 0.52) * (1. - 0.62 * t)
        } else if short {
            s.r(0.28, 0.43)
        } else {
            s.r(0.37, 0.50)
        };
        for j in 0..nodes {
            let fraction = |j: usize| {
                let z = j as f32 / nodes as f32;
                z - 0.022 * (z * TAU).sin()
            };
            let l = fraction(j);
            let u = fraction(j + 1);
            let p = pos(l);
            let q = pos(u);
            let base_col = shade(tint, (0.71 + 0.24 * l) * s.r(0.89, 1.09));
            let r0 = radius(l);
            let r1 = radius(u);
            let n = if u < 0.5 { 7 } else { 5 };
            if u < 0.51 {
                let m = p + (q - p) * 0.039;
                self.pipe(
                    p,
                    m,
                    [r0 * 1.154, r0 * 1.113],
                    n,
                    base_col,
                    CULM,
                    [0.997, 0.957],
                );
                self.pipe(m, q, [r0 * 1.035, r1], n, base_col, CULM, [0.957, 0.003]);
            } else {
                self.pipe(p, q, [r0, r1], n, base_col, CULM, [0.997, 0.003]);
            }
            if u < first {
                continue;
            }
            let k = (u - first) / (1. - first);
            let span = (0.48 + 0.66 * (k * 3.14159).sin()) * s.r(0.76, 1.27);
            let az = a + j as f32 * 2.67 + s.r(-0.46, 0.46);
            let direction = V::radial(az);
            let height = s.r(0.29, 0.8) + 0.66 * k - if fringe { 0.48 * (1. - k) } else { 0. };
            let via = q + direction * (span * 0.48) + UP * (span * height * 0.59);
            let end = via + direction * (span * 0.52) + UP * (span * (height * 0.37 - 0.24));
            let twig = shade(0x7d9456, 0.81 + 0.28 * k);
            self.pipe(q, via, [0.009, 0.0056], 3, twig, RAW, [1., 0.]);
            self.pipe(via, end, [0.0056, 0.0024], 3, twig, RAW, [1., 0.]);
            let ambient = 0.67 + 0.41 * k;
            for i in 0..6 {
                let tilt = if i == 5 {
                    0.
                } else if i % 2 == 0 {
                    1.
                } else {
                    -1.
                };
                let mut seedpoint = via + (end - via) * (i as f32 * 0.2);
                if i < 2 {
                    seedpoint = q + (via - q) * (0.40 + 0.28 * i as f32)
                }
                let angle = az + tilt * s.r(0.5, 1.33);
                let slope =
                    s.r(-0.79, 0.39) + height * 0.36 - 0.24 - if fringe { 0.32 * t } else { 0. };
                let len = s.r(0.58, 1.03);
                self.leaves(seedpoint, angle, slope, len, ambient, s);
            }
        }
        self.stems += 1;
    }
    fn generate(&mut self, variant: u32) {
        self.data.clear();
        self.r = 0.;
        self.stems = 0;
        let mut seed = Random(0x3c174afd_u32.wrapping_mul(variant.wrapping_add(1)));
        let n = 9 + variant % 4;
        for i in 0..n {
            self.culm(&mut seed, i, n, variant % 3 == 1, variant >= 6)
        }
    }
}
thread_local! {static MODEL:RefCell<Plant>=RefCell::new(Plant::default());}
#[unsafe(no_mangle)]
pub extern "C" fn generate_bamboo(variant: u32) -> *const f32 {
    MODEL.with_borrow_mut(|m| {
        m.generate(variant);
        m.data.as_ptr()
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn bamboo_quads() -> usize {
    MODEL.with_borrow(|m| m.data.len() / QUAD_WORDS)
}
#[unsafe(no_mangle)]
pub extern "C" fn bamboo_stride() -> usize {
    QUAD_WORDS
}
#[unsafe(no_mangle)]
pub extern "C" fn bamboo_culms() -> u32 {
    MODEL.with_borrow(|m| m.stems)
}
#[unsafe(no_mangle)]
pub extern "C" fn bamboo_clearance() -> f32 {
    MODEL.with_borrow(|m| m.r)
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn growth_is_repeatable() {
        let mut p = Plant::default();
        p.generate(2);
        let data = p.data.clone();
        p.generate(2);
        assert_eq!(data, p.data);
        p.generate(3);
        assert_ne!(data, p.data);
    }
    #[test]
    fn all_variants_have_metric_bounds_and_finite_vectors() {
        for id in 0..9 {
            let mut p = Plant::default();
            p.generate(id);
            assert_eq!(p.data.len() % QUAD_WORDS, 0);
            assert!(p.data.iter().all(|v| v.is_finite()));
            assert!(p.r > 0.4 && p.r < 1.18);
            let mut h = 0_f32;
            for q in p.data.chunks_exact(QUAD_WORDS) {
                for v in q[1..].chunks_exact(VERTEX_WORDS) {
                    h = h.max(v[1]);
                    let len = v[3].hypot(v[4]).hypot(v[5]);
                    assert!((len - 1.).abs() < 0.0001);
                    if q[0] == 0. && v[1] < 2.21 {
                        assert!(v[0].hypot(v[2]) <= p.r + 0.001)
                    }
                    assert!(v[8] >= 0. && v[8] <= 16_777_215.);
                }
            }
            if id < 6 {
                assert!((6.0..10.).contains(&h));
            } else {
                assert!((10.0..15.25).contains(&h));
                let lowest = p
                    .data
                    .chunks_exact(QUAD_WORDS)
                    .filter(|q| q[0] == SPRAY as f32)
                    .flat_map(|q| q[1..].chunks_exact(VERTEX_WORDS).map(|v| v[1]))
                    .fold(f32::INFINITY, f32::min);
                assert!(lowest < 2.1, "wall of foliage starts at {lowest}");
            }
        }
    }
}

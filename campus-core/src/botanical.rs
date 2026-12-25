//! Original botanical material maps for the model builder. The sprays contain no
//! background image. Images are generated at GLB build time and embedded as PNGs.
use std::cell::RefCell;
use std::f32::consts::{PI, TAU};
thread_local! {static MAP:RefCell<Vec<u8>>=const{RefCell::new(Vec::new())};}
#[derive(Clone, Copy)]
struct Point(f32, f32);
impl Point {
    fn next(self, a: f32, r: f32) -> Self {
        Self(self.0 + r * a.sin(), self.1 - r * a.cos())
    }
    fn between(self, b: Self, t: f32) -> Self {
        Self(self.0 + (b.0 - self.0) * t, self.1 + (b.1 - self.1) * t)
    }
}
struct Paint<'a> {
    data: &'a mut [u8],
    seed: u32,
}
type RGB = [f32; 3];
fn tint([r, g, b]: RGB, v: f32) -> RGB {
    [v * r, v * g, v * b]
}
impl Paint<'_> {
    fn rand(&mut self, a: f32, b: f32) -> f32 {
        self.seed = self.seed.wrapping_mul(1664525).wrapping_add(1013904223);
        a + (b - a) * (self.seed >> 8) as f32 / 16_777_216.
    }
    fn store(&mut self, i: usize, c: RGB) {
        for (j, v) in c.into_iter().enumerate() {
            self.data[i + j] = v.round().clamp(0., 255.) as u8
        }
        self.data[i + 3] = 255;
    }
    // Distance and signed offset in the Frenet frame of one tip-tapering lanceolate blade.
    fn stroke(&mut self, a: Point, b: Point, w: f32, bend: f32, base: RGB, stem: bool) {
        let dx = b.0 - a.0;
        let dy = b.1 - a.1;
        let l = dx.hypot(dy).max(0.002);
        let h = w + bend.abs() + 2.;
        let x0 = (a.0.min(b.0) - h).max(0.) as usize;
        let x1 = (a.0.max(b.0) + h).clamp(0., 510.) as usize;
        let y0 = (a.1.min(b.1) - h).max(2.) as usize;
        let y1 = (a.1.max(b.1) + h).clamp(0., 510.) as usize;
        for y in y0..=y1 {
            for x in x0..=x1 {
                let u = x as f32 - a.0;
                let v = y as f32 - a.1;
                let t = (dx * u + dy * v) / (l * l);
                if !(0.0..=1.0).contains(&t) {
                    continue;
                }
                let lat = (v * dx - u * dy) / l - 4. * bend * t * (1. - t);
                let width = if stem {
                    w * (1. - 0.51 * t)
                } else {
                    w * (4. * t * (1. - t)).sqrt() * (1.34 - 0.64 * t) * (1. - t * t * 0.93) + 0.1
                };
                if lat.abs() > width {
                    continue;
                }
                let m = if stem {
                    1.
                } else if lat.abs() < 0.61 {
                    1.28
                } else {
                    0.92 + 0.21 * t
                        + lat / width * 0.106
                        + 0.039 * (lat * 4.6).cos()
                        + self.rand(-0.045, 0.045)
                };
                self.store(4 * (y * 512 + x), tint(base, m))
            }
        }
    }
    fn sprig(&mut self) {
        for p in self.data.chunks_exact_mut(4) {
            p.copy_from_slice(&[71, 105, 34, 0]);
        }
        let mut a = Point(256., 511.);
        let mut stems = vec![];
        for j in 0..9 {
            let side = if j % 2 == 0 { 1. } else { -1. };
            let c = a.next(self.rand(-0.13, 0.14), 42.);
            self.stroke(a, c, 2.64 - j as f32 * 0.17, 0., [105., 116., 40.], true);
            if j > 0 {
                let v = j as f32;
                let angle = side * self.rand(0.61, 1.12);
                let branch = self.rand(92., 148.) * (1. - 0.024 * v);
                let b = c.next(angle, branch);
                self.stroke(c, b, 1.55, 0., [112., 137., 58.], true);
                stems.push((c, b, angle, v));
            }
            a = c;
        }
        stems.push((a, a.next(0., 53.), 0., 9.));
        for (root, tip, theta, j) in stems {
            for k in 0..7 {
                let origin = root.between(tip, k as f32 / 6.);
                let tilt = if k % 2 == 0 { 1. } else { -1. };
                let theta = if k == 6 {
                    theta * 0.54
                } else {
                    theta * 0.57 + tilt * self.rand(0.53, 1.04)
                };
                let length = self.rand(70., 135.) * (1.03 - 0.018 * j);
                let mut b = origin.next(theta, length);
                b.0 = b.0.clamp(8., 504.);
                b.1 = b.1.max(7.);
                let bend = tilt * self.rand(-10., 17.);
                let w = self.rand(4., 9.1);
                let c = [
                    self.rand(62., 106.),
                    self.rand(116., 152.),
                    self.rand(30., 57.),
                ];
                self.stroke(
                    origin,
                    b,
                    w,
                    bend,
                    tint(c, 0.80 + 0.022 * j + 0.032 * k as f32),
                    false,
                );
            }
        }
    }
    // Repeating internode, pale wax under the dark collar, longitudinal fibres.
    fn pole(&mut self) {
        let mut fibers = Vec::new();
        for x in 0..128 {
            let phase = x as f32 * TAU / 128.;
            fibers.push(
                self.rand(0.93, 1.05) + 0.036 * (phase * 19.).sin() + 0.021 * (phase * 43.).cos(),
            )
        }
        for y in 0..256 {
            for (x, f) in fibers.iter().enumerate() {
                let ripple = (x as f32 * PI / 32.).sin() * 0.91;
                let v = y as f32 + ripple;
                let light = if (241.0..244.).contains(&v) {
                    0.48
                } else if (244.0..251.).contains(&v) {
                    1.12
                } else if (251.0..254.).contains(&v) {
                    0.74
                } else {
                    0.93
                };
                let mul = self.rand(0.975, 1.025) * light * f;
                let colour = if (232.0..241.0).contains(&v) {
                    [237., 243., 255.]
                } else if (244.0..254.0).contains(&v) {
                    [242., 220., 154.]
                } else {
                    [193., 218., 167.]
                };
                self.store(4 * (y * 128 + x), tint(colour, mul));
            }
        }
    }
}
#[unsafe(no_mangle)]
pub extern "C" fn botanical_map(stem: u32) -> *const u8 {
    MAP.with_borrow_mut(|m| {
        m.resize(
            if stem == 1 {
                128 * 256 * 4
            } else {
                512 * 512 * 4
            },
            0,
        );
        let mut p = Paint {
            data: m,
            seed: 7750429,
        };
        if stem == 1 {
            p.pole()
        } else {
            p.sprig()
        }
        m.as_ptr()
    })
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn leaf_silhouette_covers_fraction_of_texture() {
        botanical_map(0);
        MAP.with_borrow(|data| {
            let n = data.chunks_exact(4).filter(|p| p[3] > 0).count();
            assert!(n > 28_000 && n < 147_000);
        });
    }
}

//! Small, wrap-safe surface maps for game courts, perforated parking pavers
//! and banana leaves. Generated once during GLB construction, not per frame.
use std::cell::RefCell;
const N: usize = 512;
thread_local! {
    static TEX: RefCell<Vec<u8>> = const { RefCell::new(Vec::new()) };
}
pub(crate) fn rand(x: i32, y: i32, salt: i32) -> f64 {
    let mut t = (x as u32).wrapping_mul(0x9e37_79b1)
        ^ (y as u32).wrapping_mul(0xb529_7a4d)
        ^ (salt as u32).wrapping_mul(0x68e3_1da4);
    t ^= t >> 15;
    t = t.wrapping_mul(0x1b56_c4e9);
    t ^= t >> 13;
    t = t.wrapping_mul(0x85eb_ca77);
    f64::from(t ^ (t >> 16)) / f64::from(u32::MAX)
}
pub(crate) fn noise(u: f64, v: f64, cycles: i32, seed: i32) -> f64 {
    let x = u * cycles as f64;
    let y = v * cycles as f64;
    let ix = x.floor() as i32;
    let iy = y.floor() as i32;
    let s = |q: f64| q * q * (3. - 2. * q);
    let fx = s(x - x.floor());
    let fy = s(y - y.floor());
    let at = |a: i32, b: i32| {
        rand(
            (ix + a).rem_euclid(cycles),
            (iy + b).rem_euclid(cycles),
            seed,
        )
    };
    ((1. - fx) * at(0, 0) + fx * at(1, 0)) * (1. - fy) + ((1. - fx) * at(0, 1) + fx * at(1, 1)) * fy
}
fn perforated(u: f64, v: f64, r: f64) -> [f64; 3] {
    // A 1.92 m repeat contains six 32 cm concrete blocks in each direction.
    let x = u * 6.;
    let y = v * 6.;
    let h = rand(x.floor() as i32, y.floor() as i32, 79);
    let a = (x.fract() - 0.5).abs();
    let b = (y.fract() - 0.5).abs();
    let edge = (0.5 - a.max(b)) + 0.009 * (r - 0.5);
    let d = ((a - 0.238).abs().powi(4) + (b - 0.238).abs().powi(4)).powf(0.25) - 0.148;
    let fleck = noise(u, v, 74, 19);
    let p = d + 0.043 * (fleck - 0.5) + 0.021 * (r - 0.5);
    if p < 0. {
        let shade = (0.54 - 5. * p).min(1.);
        let tuft = noise(u, v, 29, 17);
        let leaves = (50. + 82. * tuft + 42. * r + 16. * fleck) * shade;
        let green = if tuft + r * 0.22 > 0.52 { 1.04 } else { 0.79 };
        return [leaves * 0.80, leaves * green, leaves * 0.53];
    }
    let base = 144. + (h - 0.5) * 26. + (r - 0.5) * 47. + (fleck - 0.5) * 21.;
    let lip = if edge < 0.016 {
        0.46
    } else if edge < 0.037 || p < 0.022 {
        0.79
    } else if edge < 0.046 || p < 0.043 {
        1.13
    } else {
        1.
    };
    [base * lip, base * lip * 1.01, base * lip * 0.944]
}
fn acrylic(u: f64, v: f64, r: f64) -> [f64; 3] {
    let v0 = noise(u, v, 8, 45) * 14. + noise(u, v, 23, 49) * 9.;
    let grade = noise(u, v, 110, 83) * 15.;
    let chip = if r > 0.976 { 28. } else { 0. };
    let value = 218. + v0 + grade + (r - 0.5) * 20. - chip;
    [value, value, value + 1.5]
}
fn leaf(u: f64, v: f64, r: f64) -> [f64; 3] {
    let d = (u - 0.5).abs() * 2.;
    let mid = (1. - d * 34.).clamp(0., 1.);
    let tip = (v - 0.76).max(0.);
    let t = (v - 0.066 * d - 0.045 * d * d) * 97.;
    let veins = t.fract();
    let strength = 13. * (1. - veins) * veins * 4. + if veins < 0.083 { 25. } else { 0. };
    let sun = 14. * noise(u, v, 9, 113) + 10. * noise(u, v, 24, 25) + 13. * r + strength;
    let dry = tip * 220. + ((d - 0.82) * 144.).max(0.);
    [
        37. + sun + dry + 80. * mid,
        91. + sun + dry * 0.27 + 69. * mid,
        24. + sun * 0.71 + 20. * mid,
    ]
}
fn render(kind: i32, buf: &mut Vec<u8>) {
    buf.resize(3 * N * N, 0);
    for (i, out) in buf.chunks_exact_mut(3).enumerate() {
        let x = i % N;
        let y = i / N;
        let n = rand(x as i32, y as i32, 32);
        let u = (x as f64 + 0.5) / N as f64;
        let v = (y as f64 + 0.5) / N as f64;
        let rgb = match kind {
            0 => perforated(u, v, n),
            1 => acrylic(u, v, n),
            _ => leaf(u, v, n),
        };
        for j in 0..3 {
            out[j] = rgb[j].round().clamp(0., 255.) as u8
        }
    }
}
/// RGB output is owned by the WASM instance until the next surface request.
#[unsafe(no_mangle)]
pub extern "C" fn surface_map(kind: i32) -> *const u8 {
    TEX.with(|t| {
        let mut v = t.borrow_mut();
        render(kind, &mut v);
        v.as_ptr()
    })
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn repeatable_surfaces() {
        assert_eq!(noise(0., 0.24, 13, 7), noise(1., 0.24, 13, 7));
        assert!(perforated(0.04, 0.04, 0.2)[1] < perforated(0.079, 0.079, 0.2)[1]);
        assert!(leaf(0.5, 0.43, 0.5)[1] > leaf(0.39, 0.43, 0.5)[1]);
        assert!(acrylic(0., 0.81, 0.5)[0] > 210.);
    }
}

//! Raised lawn derived from the south-bank silhouette and plan controls.
//! All six-tuples are [u,v,r_u,r_v,shoulder,height]. Horizontal units are
//! half-metre cells and the vertical offset is in metres. No extrapolation
//! through the compact supports, so the banks remain flush with the ponds.
pub const CELLS: [[f64; 6]; 17] = [
    [594., 666., 148., 135., 0.87, 1.511],
    [526., 645., 83., 85., 0.39, 3.156],
    [481., 655., 41., 72., 0.8, 1.076],
    [546., 628., 72., 82., 0.31, 0.499],
    [567., 658., 62., 89., 0.52, 0.566],
    [532., 698., 70.2, 80.85, 0.6, 0.526],
    [600., 744., 97., 88., 1., 0.952],
    [677., 663., 85., 81., 0.84, 1.739],
    [686., 649., 59., 70., 0.63, 0.865],
    [728., 676., 48., 64., 0.4, 0.766],
    [532., 729., 41., 57., 0.72, 0.267],
    [490., 710., 39., 47.5, 0.37, 0.27],
    [655., 729., 66., 65., 0.89, 0.609],
    [459., 671., 19., 58., 0.78, 0.116],
    [482., 663., 42., 79., 0.62, 1.048],
    [702., 679., 52., 77., 0.72, 0.719],
    [668., 642., 39., 49., 0.34, 0.233],
];
#[unsafe(no_mangle)]
pub extern "C" fn relief(u: f64, v: f64, rise: f64, shape: f64) -> f64 {
    let k = (1. - u * u - v * v).max(0.);
    k * k * rise * (1. + (1. - k) * shape)
}
#[unsafe(no_mangle)]
pub extern "C" fn lawn_len() -> usize {
    CELLS.len()
}
#[unsafe(no_mangle)]
pub extern "C" fn lawn_data() -> *const f64 {
    CELLS.as_ptr().cast()
}
fn ramp(lo: f64, hi: f64, x: f64) -> f64 {
    let t = ((x - lo) / (hi - lo)).clamp(0.0, 1.0);
    t * t * (3.0 - 2.0 * t)
}
/// Narrow low strip between the two water bodies. Traced from the fall aerial.
/// End tapers stop before the water and the crossing, both at reference grade.
#[unsafe(no_mangle)]
pub extern "C" fn channel_axis(v: f64) -> f64 {
    435.0 + 11.1 * ramp(638., 670., v) + 18.1 * ramp(677., 717., v) - 3.0 * ramp(717., 756., v)
}
fn channel(u: f64, v: f64, h: f64) -> f64 {
    if !(439.0..477.0).contains(&u) || !(641.0..746.0).contains(&v) {
        return h;
    }
    let w = ramp(439., 445., u) * ramp(641., 659., v) * (1. - ramp(731., 746., v));
    let x = (u - channel_axis(v)).abs();
    h * (1. - w * (1. - ramp(0., 11.5, x))) - 0.102 * w * (1. - ramp(0., 3.75, x))
}
#[unsafe(no_mangle)]
pub extern "C" fn lawn_height(u: f64, v: f64) -> f64 {
    if !(439.0..=777.0).contains(&u) || !(530.0..=833.0).contains(&v) {
        return 0.;
    }
    let mut sum = 0.;
    for &[x, z, rx, rz, s, h] in &CELLS {
        if (x - u).abs() >= rx || (z - v).abs() >= rz {
            continue;
        }
        sum += relief((u - x) / rx, (v - z) / rz, h, s);
    }
    channel(u, v, sum)
}
/// Surface derivative along eastward or southward grid direction, metres per metre.
#[unsafe(no_mangle)]
pub extern "C" fn lawn_grade(u: f64, v: f64, axis: u32) -> f64 {
    if (438.9..477.1).contains(&u) && (640.9..746.1).contains(&v) {
        let (du, dv) = if axis == 0 { (0.001, 0.) } else { (0., 0.001) };
        return (lawn_height(u + du, v + dv) - lawn_height(u - du, v - dv)) * 1000.;
    }
    let mut g = 0.;
    for &[x, z, rx, rz, s, h] in &CELLS {
        let a = (u - x) / rx;
        let b = (v - z) / rz;
        let k = 1. - a * a - b * b;
        if k <= 0. {
            continue;
        }
        let d = if axis == 0 { a / rx } else { b / rz };
        g -= 4. * d * h * k * (2. + s * (2. - 3. * k));
    }
    g
}
/// Effective planar walking distance per metre of desired surface movement.
#[unsafe(no_mangle)]
pub extern "C" fn pace(slope: f64) -> f64 {
    let effort = 1. + slope.clamp(0., 0.35) * 0.92;
    (1. / ((1. + slope * slope).sqrt() * effort)).max(0.65)
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn profile_has_two_sides() {
        let low = lawn_height(616., 646.);
        assert!(lawn_height(540., 651.) > low + 2.0);
        assert!(lawn_height(680., 661.) > low + 1.2);
        assert!(lawn_height(662., 635.) > 2.95);
        assert_eq!(lawn_height(595., 844.), 0.);
        assert_eq!(lawn_height(625., 516.), 0.);
    }
    #[test]
    fn shallow_channel_tapers_at_both_ends() {
        assert_eq!(lawn_height(435., 641.), 0.);
        assert!(lawn_height(channel_axis(704.), 704.) < -0.09);
        assert!(lawn_height(channel_axis(704.) + 4., 704.) > 0.08);
        assert_eq!(lawn_height(462., 758.), 0.);
    }
    #[test]
    fn derivative_and_speed() {
        for i in 0..360 {
            let u = 428. + i as f64;
            let v = 622. + (i % 91) as f64;
            let d = (lawn_height(u + 0.001, v) - lawn_height(u - 0.001, v)) * 1000.;
            assert!((lawn_grade(u, v, 0) - d).abs() < 1.0e-5);
        }
        assert!(pace(0.2) < pace(-0.2));
        assert_eq!(pace(0.), 1.);
    }
}

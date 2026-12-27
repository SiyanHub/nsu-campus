//! The last few metres of grass above the south pond. Two opposite
//! obliques constrain the middle cross section. The ends are interpolated.
//! Rows are [u, waterline v, transition width in v, vertical drop (m)].
//! The first two columns are checked against the model's smoothed shoreline.
const BANK: [[f64; 4]; 34] = [
    [491.375, 770., 6.4883, 0.],
    [494.5, 775., 7.7096, 0.05209],
    [497.5, 781., 7.6831, 0.16541],
    [501.5625, 787.625, 6.7953, 0.27622],
    [506.6875, 794.875, 6.2668, 0.32302],
    [512.875, 802.75, 5.9238, 0.31776],
    [520.125, 811.25, 5.7355, 0.31159],
    [526.6875, 818.59375, 5.6, 0.30602],
    [532.5625, 824.78125, 5.4446, 0.30102],
    [537.75, 829.8125, 5.2563, 0.29661],
    [542.25, 833.6875, 5.0021, 0.29279],
    [547.5, 837.5, 4.8478, 0.28832],
    [553.5, 841.25, 4.8332, 0.28323],
    [560.25, 844.9375, 4.9528, 0.27749],
    [567.75, 848.5625, 5.1177, 0.27111],
    [575.75, 851.28125, 5.3342, 0.26431],
    [584.25, 853.09375, 5.6374, 0.25709],
    [593.25, 854., 5.9157, 0.24944],
    [602.75, 854., 6.0338, 0.24136],
    [611.5, 853.28125, 5.9362, 0.23392],
    [619.5, 851.84375, 5.7349, 0.22712],
    [626.75, 849.6875, 5.5606, 0.22096],
    [633.25, 846.8125, 5.4421, 0.21544],
    [640.625, 842.875, 5.225, 0.20917],
    [648.875, 837.875, 5.0082, 0.20216],
    [658., 831.8125, 4.8499, 0.1944],
    [668., 824.6875, 4.7316, 0.1859],
    [677.3125, 818.03125, 4.661, 0.17798],
    [685.9375, 811.84375, 4.6367, 0.17065],
    [693.875, 806.125, 4.6325, 0.16391],
    [701.125, 800.875, 4.7165, 0.1331],
    [707.25, 795.9375, 4.946, 0.07627],
    [712.25, 791.3125, 5.3226, 0.02317],
    [716.125, 787., 6.0171, 0.],
];
#[unsafe(no_mangle)]
pub extern "C" fn bank_count() -> usize {
    BANK.len()
}
#[unsafe(no_mangle)]
pub extern "C" fn bank_sections() -> *const f64 {
    BANK.as_ptr().cast()
}
/// Height correction is zero outside the bank, including the dry path.
/// Below the water surface the fade is just to make ray picking continuous.
#[unsafe(no_mangle)]
pub extern "C" fn bank_height(u: f64, v: f64) -> f64 {
    if !(BANK[0][0]..BANK[BANK.len() - 1][0]).contains(&u) || !(750.0..861.0).contains(&v) {
        return 0.;
    }
    let hi = BANK.partition_point(|q| q[0] <= u);
    let (a, b) = (BANK[hi - 1], BANK[hi]);
    let f = (u - a[0]) / (b[0] - a[0]);
    let mix = |i: usize| a[i] + f * (b[i] - a[i]);
    let dist = mix(1) - v;
    let x = if dist > 0. {
        1. - dist / mix(2)
    } else {
        1. + dist / 6.
    };
    if x <= 0. {
        return 0.;
    }
    -mix(3) * x * x * (3. - 2. * x)
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn rolling_shore_is_monotone_and_meets_the_water() {
        for [u, v, d, h] in BANK {
            let mut last = 0.0;
            for step in 0..=20 {
                let current = bank_height(u, v - d + d * (step as f64) / 20.);
                assert!(current <= last + 1e-8 && current >= -h - 1e-8);
                last = current;
            }
            assert!((last + h).abs() < 1e-8);
        }
        assert_eq!(bank_height(600., 844.), 0.);
        assert!((bank_height(600., 854.) + 0.244).abs() < 0.002);
    }
}

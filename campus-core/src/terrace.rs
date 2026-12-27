//! Continuous contact profile of the C5 lake overlook.
//! Grid metres = 0.5 * grid units. Heights are in metres relative to the
//! same water surface as the rest of the south basin. The dimensions are
//! estimates from two oblique photographs, not engineering specifications.

#[unsafe(no_mangle)]
pub extern "C" fn terrace_join(u: f64) -> f64 {
    930.0 - (u - 515.0) * if u < 515.0 { 0.14 } else { 0.3125 }
}

#[unsafe(no_mangle)]
pub extern "C" fn terrace_height(u: f64, v: f64, base: f64, level: f64) -> f64 {
    const DECK: f64 = 0.19;
    const TOTAL: f64 = 4.0 * 0.09;
    // Allow for round-off introduced by projecting back from world metres.
    const ERR: f64 = 1e-8;
    let join = terrace_join(u);
    if !(508.0 - ERR..=522.6 + ERR).contains(&u) || !(918.9 - ERR..=join + ERR).contains(&v) {
        return base;
    }
    if v < 923.5 {
        return if (509.8 - ERR..=520.8 + ERR).contains(&u) {
            level + DECK
        } else {
            base
        };
    }
    if v <= 926.0 {
        // Match tread corners, with no sudden eye-height changes.
        return level + DECK + TOTAL * ((v - 923.5) / 2.5);
    }
    let top = level + DECK + TOTAL;
    top + (base + 0.045 - top) * ((v - 926.0) / (join - 926.0)).min(1.0)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn lower_landing_does_not_extend_to_side_returns() {
        for u in [508.0, 509.799, 520.801, 522.6] {
            assert_eq!(terrace_height(u, 922., 2.8, 2.0), 2.8);
        }
        for u in [509.8, 515.0, 520.8] {
            assert_eq!(terrace_height(u, 918.9, 2.8, 2.0), 2.19);
            assert_eq!(terrace_height(u, 918.899, 2.8, 2.0), 2.8);
        }
    }

    #[test]
    fn each_tread_has_the_same_rise_in_both_directions() {
        for u in [508., 510., 515., 520., 522.6] {
            let height = |v| terrace_height(u, v, 2.7, 2.0);
            for i in 0..=4 {
                let h = height(923.5 + i as f64 * 0.625);
                assert!((h - 2.19 - 0.09 * i as f64).abs() < 1e-9);
            }
            let join = terrace_join(u);
            assert!((height(join) - 2.745).abs() < 1e-9);
            assert_eq!(height(join + 0.001), 2.7);
        }
    }
}

//! Arc-length positions for paired stepping stones on the cross-lawn trail.
//! Use the same station on both sides of a bend. Starting again at each
//! survey segment gives large gaps at some corners and overlaps at others.
use std::cell::RefCell;

#[derive(Default)]
struct Trail {
    points: Vec<[f64; 3]>, // projected metres and distance from the start
}

impl Trail {
    fn add(&mut self, x: f64, z: f64) -> f64 {
        if !x.is_finite() || !z.is_finite() {
            return f64::NAN;
        }
        let length = match self.points.last() {
            Some(&[a, b, s]) => {
                let ds = (x - a).hypot(z - b);
                if ds < 1.0e-7 {
                    return s;
                }
                s + ds
            }
            None => 0.,
        };
        self.points.push([x, z, length]);
        length
    }
    fn centre(&self, s: f64) -> [f64; 2] {
        let n = self.points.len();
        if n == 0 || !s.is_finite() {
            return [f64::NAN; 2];
        }
        let i = self.points.partition_point(|p| p[2] < s);
        if i == 0 || i == n {
            let [x, z, _] = self.points[i.min(n - 1)];
            return [x, z];
        }
        let [x, z, start] = self.points[i - 1];
        let [a, b, end] = self.points[i];
        let t = (s - start) / (end - start);
        [x + t * (a - x), z + t * (b - z)]
    }
    fn sample(&self, s: f64, side: f64) -> [f64; 2] {
        let [x, z] = self.centre(s);
        // A short chord keeps neighbouring stone edges parallel through
        // survey vertices, including the turns around the east knoll.
        let [a, b] = self.centre(s - 0.47);
        let [c, d] = self.centre(s + 0.47);
        let (dx, dz) = (c - a, d - b);
        let len = dx.hypot(dz);
        if len < 1.0e-8 {
            return [x, z];
        }
        [x - dz * side / len, z + dx * side / len]
    }
}

thread_local! {
    static TRAIL: RefCell<Trail> = RefCell::new(Trail::default());
}

#[unsafe(no_mangle)]
pub extern "C" fn trail_reset() {
    TRAIL.with_borrow_mut(|v| v.points.clear());
}
#[unsafe(no_mangle)]
pub extern "C" fn trail_push(x: f64, z: f64) -> f64 {
    TRAIL.with_borrow_mut(|v| v.add(x, z))
}
#[unsafe(no_mangle)]
pub extern "C" fn trail_at(s: f64, side: f64, axis: u32) -> f64 {
    if axis > 1 {
        return f64::NAN;
    }
    TRAIL.with_borrow(|v| v.sample(s, side)[axis as usize])
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn station_and_lateral_offsets_follow_metres() {
        trail_reset();
        assert_eq!(trail_push(1., 2.), 0.);
        assert_eq!(trail_push(4., 6.), 5.);
        assert_eq!(trail_push(4., 6.), 5.);
        assert_eq!(trail_push(4., 12.), 11.);
        assert!((trail_at(2.5, 0.25, 0) - 2.30).abs() < 1e-8);
        assert!((trail_at(2.5, 0.25, 1) - 4.15).abs() < 1e-8);
        assert_eq!(trail_at(9., -0.5, 0), 4.5);
        assert_eq!(trail_at(9., 0., 1), 10.);
        assert_eq!(trail_at(0., 0., 1), 2.);
        assert_eq!(trail_at(11., 0., 1), 12.);
        trail_reset();
        assert!(trail_at(4., 0.5, 0).is_nan());
    }
    #[test]
    fn paired_rows_keep_their_width_through_a_bend() {
        let mut path = Trail::default();
        for i in 0..=24 {
            let a = (i as f64 * 3.).to_radians();
            path.add(6. * a.sin(), 6. * a.cos());
        }
        for i in 0..=70 {
            let s = i as f64 * 0.1;
            let [a, b] = path.sample(s, -0.24);
            let [c, d] = path.sample(s, 0.24);
            assert!(((a - c).hypot(b - d) - 0.48).abs() < 1e-10);
        }
    }
}

//! Walk dynamics shared between guided and freely controlled visits.
//! The eyes stay 1.67m above the ground when stationary. No view snaps when
//! entering the vicinity of a historical camera in free exploration mode.
use std::f64::consts::TAU;

#[unsafe(no_mangle)]
pub extern "C" fn walk_filter(old: f64, desired: f64, dt: f64, active: i32) -> f64 {
    let rate = if active == 0 { 32.0 } else { 19.5 };
    old + (desired - old) * (1.0 - (-rate * dt.clamp(0.0, 0.30)).exp())
}

#[unsafe(no_mangle)]
pub extern "C" fn advance_phase(old: f64, distance: f64, dt: f64) -> f64 {
    let speed = distance / dt.max(0.001);
    let step_length = 0.766 + 0.156 * (speed - 1.55).clamp(0., 4.);
    (old + distance * TAU / step_length).rem_euclid(TAU)
}
#[unsafe(no_mangle)]
pub extern "C" fn eye_lift(phase: f64, step_speed: f64) -> f64 {
    // A modest vertical acceleration at heel strike, fading out at a stop.
    let t = (step_speed / 1.55).clamp(0., 1.);
    (phase.sin() + 0.149 * (phase * 2.0 - 0.62).sin()) * 0.015 * t * t * (3.0 - 2.0 * t)
}
#[unsafe(no_mangle)]
pub extern "C" fn trail_tilt(slope: f64, rise: f64) -> f64 {
    // Down-positive pitch. Look ahead along the slope without tilting the manual view.
    (0.024 - 0.66 * slope.atan() - 0.37 * rise).clamp(-0.189, 0.227)
}

/// Angular gain in radians per CSS pixel. Positive horizontal input turns right.
/// Keep fine aiming precise at a narrow field of view. Never amplify a wide lens.
#[unsafe(no_mangle)]
pub extern "C" fn look_gain(sensitivity: f64, fov: f64) -> f64 {
    let angle = (fov.clamp(21., 55.).to_radians() * 0.5).tan();
    0.0025 * sensitivity.clamp(25., 225.) * 0.01 * angle / 27.5_f64.to_radians().tan()
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn smooth_motion_is_frame_independent() {
        let mut velocity = 0.;
        for _ in 0..6 {
            velocity = walk_filter(velocity, 1.64, 1. / 60., 1);
        }
        assert!((velocity - walk_filter(0., 1.64, 0.1, 1)).abs() < 1e-9);
        assert!(walk_filter(velocity, 0., 0.17, 0) < 0.06);
    }
    #[test]
    fn mouse_sensitivity() {
        assert!((look_gain(100., 55.) - 0.0025).abs() < 1e-9);
        assert!(look_gain(100., 23.) < 0.0011);
        assert_eq!(look_gain(75., 76.), look_gain(75., 55.));
    }
    #[test]
    fn anchored_when_still() {
        let a = advance_phase(1., 0., 1. / 30.);
        assert_eq!(eye_lift(a, 0.), 0.);
        assert!(trail_tilt(0.16, 0.) < 0. && trail_tilt(-0.11, 0.) > 0.);
        for k in 0..550 {
            let ph = k as f64 / 55.;
            assert!(eye_lift(ph, 5.45).abs() < 0.018)
        }
    }
}

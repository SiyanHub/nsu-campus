//! Height under a covered, bowed gallery. Everything is in metres, in the
//! plan frame of the building. A signed station is positive on the east.
//! The rendering has distinct treads. The walking camera uses a continuous
//! surface between nosings, also when crossing diagonally.

#[unsafe(no_mangle)]
pub extern "C" fn arcade_edge(station: f64, crown: f64, bend: f64) -> f64 {
    crown - bend * station * station
}

#[unsafe(no_mangle)]
pub extern "C" fn arcade_rise(
    outward: f64,
    station: f64,
    above: f64,
    width: f64,
    crown: f64,
    bend: f64,
    wall: f64,
    run: f64,
) -> f64 {
    if above <= 0. || outward < wall - 0.15 || station.abs() > width + 0.19 || run <= 0. {
        return 0.;
    }
    let delta = arcade_edge(station, crown, bend) - outward;
    let contact = ((delta + 0.14) / run).clamp(0., 1.);
    let side = ((width + 0.19 - station.abs()) / 0.52).clamp(0., 1.);
    above * contact.min(side)
}

#[cfg(test)]
mod tests {
    use super::*;
    const HALF: f64 = 15.;
    fn rise(x: f64, z: f64) -> f64 {
        arcade_rise(x, z, 0.73, HALF, 33.34, 0.009, 25.2, 1.54)
    }
    #[test]
    fn follows_each_bowed_entry() {
        for i in -28..=28 {
            let z = 0.5 * i as f64;
            let edge = arcade_edge(z, 33.34, 0.009);
            assert_eq!(rise(edge + 0.2, z), 0.);
            assert_eq!(rise(edge - 2.0, z), 0.73);
            let mut last = 0.;
            for n in 0..=60 {
                let y = rise(edge + 0.2 - n as f64 * 0.04, z);
                assert!(y >= last && y <= last + 0.02);
                last = y;
            }
        }
    }
    #[test]
    fn exterior_is_at_grade() {
        assert_eq!(rise(27., 15.2), 0.);
        assert_eq!(rise(27., -15.2), 0.);
        assert_eq!(rise(24.9, 0.), 0.);
        assert_eq!(rise(34., 0.), 0.);
        assert!(rise(31., 0.) > rise(31., -13.));
        assert_eq!(rise(31., -13.), rise(31., 13.));
    }
}

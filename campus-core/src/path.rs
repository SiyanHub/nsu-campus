//! Eight-neighbour A* over the half-metre pedestrian grid. No diagonal corner cuts.
//! Ground costs bake in paving preference, steep surfaces and proximity to walls.
//! Float32 storage with f64 priorities keeps browser and model checks deterministic.
use std::{cell::RefCell, f64::consts::SQRT_2};

#[derive(Default)]
struct Search {
    w: usize,
    h: usize,
    fee: Vec<u8>,
    prev: Vec<i8>,
    cost: Vec<f32>,
    open: Vec<(u32, f64)>,
    road: Vec<u32>,
    visited: usize,
}
impl Search {
    fn resize(&mut self, w: usize, h: usize) {
        self.w = w;
        self.h = h;
        self.fee.resize(w * h, 0);
        self.prev.resize(w * h, 0);
        self.cost.resize(w * h, 0.);
    }
    fn insert(&mut self, id: usize, rank: f64) {
        let mut i = self.open.len();
        self.open.push((0, 0.));
        while i > 0 {
            let j = (i - 1) >> 1;
            if self.open[j].1 <= rank {
                break;
            }
            self.open[i] = self.open[j];
            i = j;
        }
        self.open[i] = (id as u32, rank);
    }
    fn take(&mut self) -> Option<usize> {
        let id = self.open.first()?.0 as usize;
        let item = self.open.pop().unwrap();
        if self.open.is_empty() {
            return Some(id);
        }
        let mut i = 0;
        let n = self.open.len();
        while 2 * i + 1 < n {
            let mut j = 2 * i + 1;
            if j + 1 < n && self.open[j + 1].1 < self.open[j].1 {
                j += 1;
            }
            if item.1 <= self.open[j].1 {
                break;
            }
            self.open[i] = self.open[j];
            i = j;
        }
        self.open[i] = item;
        Some(id)
    }
    fn plan(&mut self, first: usize, last: usize) -> usize {
        self.open.clear();
        self.road.clear();
        self.visited = 0;
        let (w, h) = (self.w, self.h);
        if first >= w * h || last >= w * h || self.fee[first] == 0 || self.fee[last] == 0 {
            return 0;
        }
        let deltas = [
            (-1i32, 0i32),
            (1, 0),
            (0, -1),
            (0, 1),
            (-1, -1),
            (-1, 1),
            (1, -1),
            (1, 1),
        ];
        let offset = deltas.map(|(a, b)| a + w as i32 * b);
        self.prev.fill(0);
        self.prev[first] = 9;
        self.cost[first] = 0.;
        self.insert(first, 0.);
        let u = (last % w) as i32;
        let v = (last / w) as i32;
        while let Some(i) = self.take() {
            if self.prev[i] < 0 {
                continue;
            }
            self.prev[i] = -self.prev[i];
            self.visited += 1;
            if i == last {
                break;
            }
            let x = (i % w) as i32;
            let z = (i / w) as i32;
            for (k, &(dx, dz)) in deltas.iter().enumerate() {
                let (a, b) = (x + dx, z + dz);
                if a < 0 || b < 0 || a >= w as i32 || b >= h as i32 {
                    continue;
                }
                let j = (i as i32 + offset[k]) as usize;
                if self.fee[j] == 0 || self.prev[j] < 0 {
                    continue;
                }
                if k > 3
                    && (self.fee[(i as i32 + dx) as usize] == 0
                        || self.fee[(i as i32 + dz * w as i32) as usize] == 0)
                {
                    continue;
                }
                let step = if k > 3 { 0.5 * SQRT_2 } else { 0.5 };
                let g = self.cost[i] as f64 + step * (self.fee[i] as f64 + self.fee[j] as f64);
                if self.prev[j] != 0 && self.cost[j] as f64 <= g + 0.001 {
                    continue;
                }
                self.prev[j] = (k + 1) as i8;
                self.cost[j] = g as f32;
                let aa = (a - u).abs() as f64;
                let bb = (b - v).abs() as f64;
                self.insert(j, g + 10.7 * (aa.max(bb) + (SQRT_2 - 1.) * aa.min(bb)));
            }
        }
        if self.prev[last] >= 0 {
            return 0;
        }
        let mut i = last;
        while i != first {
            self.road.push(i as u32);
            i = (i as i32 - offset[(-self.prev[i] - 1) as usize]) as usize;
        }
        self.road.push(first as u32);
        self.road.reverse();
        self.road.len()
    }
}

thread_local! {static NAV:RefCell<Search>=RefCell::new(Search::default());}
#[unsafe(no_mangle)]
pub extern "C" fn nav_allocate(w: usize, h: usize) -> *mut u8 {
    NAV.with_borrow_mut(|q| {
        if w == 0 || h == 0 || w > 8192 || h > 8192 || w * h > 16_000_000 {
            return std::ptr::null_mut();
        }
        q.resize(w, h);
        q.fee.as_mut_ptr()
    })
}
#[unsafe(no_mangle)]
pub extern "C" fn nav_find(first: usize, last: usize) -> usize {
    NAV.with_borrow_mut(|q| q.plan(first, last))
}
#[unsafe(no_mangle)]
pub extern "C" fn nav_path() -> *const u32 {
    NAV.with_borrow(|q| q.road.as_ptr())
}
#[unsafe(no_mangle)]
pub extern "C" fn nav_cost() -> *const f32 {
    NAV.with_borrow(|q| q.cost.as_ptr())
}
#[unsafe(no_mangle)]
pub extern "C" fn nav_expanded() -> usize {
    NAV.with_borrow(|q| q.visited)
}
#[cfg(test)]
mod test {
    use super::*;
    #[test]
    fn no_corner_cuts() {
        let mut s = Search::default();
        s.resize(2, 2);
        s.fee.copy_from_slice(&[10, 0, 0, 10]);
        assert_eq!(s.plan(0, 3), 0);
        s.fee[1] = 10;
        assert_eq!(s.plan(0, 3), 3);
        assert_eq!(s.road, [0, 1, 3]);
        assert_eq!(s.plan(1, 1), 1);
        assert_eq!(s.plan(1, 4), 0);
    }
    #[test]
    fn paths_prefer_sidewalk() {
        let mut s = Search::default();
        s.resize(5, 3);
        s.fee.fill(10);
        s.fee[6..=8].fill(32);
        assert_eq!(s.plan(5, 9), 5);
        assert!(!s.road.contains(&7));
        s.fee[6..=8].fill(10);
        assert_eq!(s.plan(5, 9), 5);
        assert!(s.road.contains(&7));
    }
}

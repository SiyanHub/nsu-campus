//! Common spatial kernel. All world coordinates are metres, east/up/south.
//! The Python build packages the same WASM into both the mesh builder and offline viewer.
mod arcade;
mod ashlar;
mod bamboo;
mod botanical;
mod collision;
mod daylight;
mod path;
mod paving;
mod relief;
mod shore;
mod terrace;
mod trail;
mod walk;

#[unsafe(no_mangle)]
pub extern "C" fn nsu_core_version() -> u32 {
    0x0004_0001
}

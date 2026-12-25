"""Build the Rust spatial library and inline it for offline file: use."""
from pathlib import Path
from hashlib import sha256
import os,shutil,subprocess,sys,base64
root=Path(__file__).resolve().parents[1]
crate=root/'campus-core'
target=root/'work/cargo'
js=root/'viewer/wasm-bytes.js'
manifest=crate/'Cargo.toml'
paths=sorted(crate.glob('src/**/*.rs'))+[manifest]
source=sha256(b''.join(p.read_bytes().replace(b'\r\n',b'\n') for p in paths)).hexdigest()
cargo=shutil.which('cargo')
if not (cargo and shutil.which('rustc')) or '--cached' in sys.argv:
 if not js.exists() or source not in js.read_text(encoding='utf8').splitlines()[0]:
  sys.exit('Install Rust with the wasm32-unknown-unknown target to rebuild the spatial core.')
 print('Using packaged Rust WASM built from',source[:12]);sys.exit(0)
def build(command,*args):
 subprocess.run([cargo,command,'--manifest-path',str(manifest),'--offline','--target-dir',str(target),*args],check=True)
if '--test' in sys.argv:build('test')
build('build','--release','--target','wasm32-unknown-unknown')
data=(target/'wasm32-unknown-unknown/release/nsu_footpath.wasm').read_bytes()
assert data[:4]==b'\x00asm'
js.write_text('// cargo build --target wasm32-unknown-unknown / '+source+'\nexport default "'+base64.b64encode(data).decode()+'"\n',encoding='utf8')
print('Rust/WASM',len(data),sha256(data).hexdigest())

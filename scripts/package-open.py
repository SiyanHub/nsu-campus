"""Create archives from the checked public-only distribution."""
from pathlib import Path
import hashlib, json, subprocess, zipfile

root=Path('web')
assert json.loads((root/'campus.json').read_text(encoding='utf8')).get('public') is True
subprocess.run(['node','scripts/check-open.mjs'],check=True)
out=Path('work')/'releases'
out.mkdir(exist_ok=True,parents=True)
common=['DATA.md','Three-LICENSE.txt','EZ-Tree-LICENSE.txt']
instruction="""成都东软学院 · 青城山校园漫游

这是非官方的三维教学模型。建筑轮廓、门朝向、坡度、树木、道路和出入口均有推估。请勿作为现实出行或工程测量依据。
来源与署名见 DATA.md。校方全景、照片和视频保留在来源网站。更多记录和构建方法见 https://github.com/SiyanHub/nsu-campus 。

"""
start="""解压后双击 index.html，用桌面版 Chrome 或 Edge 打开。文件已包含运行所需的模型与贴图。首次载入可能需要数秒。
WASD 行走，Shift 加速。拖动转头，或单击锁定鼠标，Esc 释放。E 俯瞰，再按 E 回到原处。
M 打开地图，G 选择路线，H 隐藏界面，I 调节灵敏度、步速和视野。V 查看全景位置与原始页面链接。
"""
model="""请导入 NSU.glb。每单位 1 米，原始 glTF 坐标 X 向东、Y 向上、Z 向南。
多棵树、多辆车和多段围栏可共享同一几何体，编辑软件会将它们读作多个实例。
交付文件包含几何和 PBR 材质。网页里的地面投影、远景树、昼夜照明与动态反射使用实时着色器，在其他软件中外观会不同。
"""
def digest(file):
 with file.open('rb')as f:return hashlib.file_digest(f,'sha256').hexdigest()
checks=[]
for stem,file,note in [('NSU-browser','index.html',start),('NSU-GLB','NSU.glb',model)]:
 target=out/(stem+'.zip')
 with zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED,compresslevel=4) as z:
  z.writestr('README.txt',(instruction+note).encode('utf-8-sig'))
  for name in [file,*common]:
   z.write(root/name,name)
  z.write('sources/inscriptions.md','sources/inscriptions.md')
 with zipfile.ZipFile(target)as z:
  assert z.testzip() is None
  with z.open(file) as f:assert hashlib.file_digest(f,'sha256').hexdigest()==digest(root/file)
 value=digest(target)
 print(stem,target.stat().st_size,value,flush=True)
 checks.append(value+'  '+target.name)
(out/'SHA256SUMS.txt').write_text('\n'.join(checks)+'\n',encoding='ascii')

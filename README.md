# 成都东软学院 · 青城山校园漫游

成都东软学院主校区和成都健康医疗科技产业园校区的非官方三维模型。可在电脑浏览器里连续步行、俯瞰和选点，附以米为单位的通用 GLB。

![从草坡望向钟楼的模型画面](sources/posters/start.jpg)

## 直接下载

[浏览器离线包](https://github.com/SiyanHub/nsu-campus/releases/download/v0.4.0-preview.3/NSU-browser.zip) · [通用 GLB 模型](https://github.com/SiyanHub/nsu-campus/releases/download/v0.4.0-preview.3/NSU-GLB.zip) · [版本记录和校验值](https://github.com/SiyanHub/nsu-campus/releases/tag/v0.4.0-preview.3)

解压浏览器包后双击 `index.html`，从情人坡步行出发。按 `E` 可以随时俯瞰，从空中再按一次返回原来的落脚点。下载包来自对应的预览版提交。主分支仍在根据公开资料补充细节，如需最新模型可按下方步骤构建。

## 从源码构建

使用 Node.js 22.12 或更新版本。在仓库根目录运行

```sh
npm ci
npm run build
npm run verify
```

双击 `web/index.html` 即可用桌面版 Chrome 或 Edge 打开，不需要启动本地服务。模型和渲染器已嵌入网页。单独的 `web/NSU.glb` 适合在 Blender 等软件中导入。首次加载要解压几何与材质，请保留硬件加速。构建前请预留约 2 GB 磁盘空间。

| 操作 | 按键 |
| --- | --- |
| 行走和加速 | WASD，按住 Shift 快走 |
| 转头 | 拖动鼠标，或单击锁定指针，Esc 释放。Q 切换鼠标模式 |
| 俯瞰和返回原地 | E |
| 选落脚点和朝向 | M 打开地图，在可通行位置按住左键拖出朝向 |
| 小地图 | 步行时跟随当前位置，滚轮缩放，左击空地落脚，右击寻路，点「全图」看两区 |
| 沿路步行 | 右击地面，或按 / 搜索目的地后选择「走过去」。WASD 接管 |
| 视角和路线 | G 选择地面视角、航拍视角或 11 条步行路线 |
| 查看模型图集和历史全景链接 | P 或 V。查看校方原始资料需要网络 |
| 调节灵敏度、速度、视角和渲染分辨率，隐藏界面，记录视角 | I、H、C |

画面卡顿时按 `I`，把渲染分辨率调到 75% 左右。这个设置只改变三维画面的像素数，保留菜单字号、转头灵敏度与步行速度。浏览器会在本机记住这些设置。

### 三维场景

| 体育场 | 健康园 | 西门 |
|---|---|---|
| ![体育场](sources/posters/MEET.jpg) | ![健康园](sources/posters/FN.jpg) | ![西门](sources/posters/W.jpg) |

- 52 个楼号、158 个分区轮廓。双校区分别设置基准方向，部分建筑按航拍边线单独调整。
- 情人坡采用连续高度场，包含两侧隆起、浅沟与林缘。沿南湖弧形小径可以看到分散景石、草岸和九盏锥形灯，数量、尺寸和位置按不同年份影像推估。弯道上有两列随地形排列的方形踏石。南湖东岸沿 D5 校道补了竹带、银杏、低篱和弯臂灯。竹丛包含竹节、枝叶与碰撞范围。F12 双段转折楼梯的步行高度跟随台阶变化。
- C5 和 C7 北侧各有一座亲水平台，均采用两层不规则石板铺地、四级踏步和折角玻璃栏。下层离水面的垂直距离暂按 19 厘米，C5 平台向湖心调整约 1.3 米以接现有步道。可在「校园地点」中选择「亲水平台」或「东侧平台」走到湖边。
- 主校区体育场按运动会照片调整了球场的 26 条深浅草带、端线后的红色塑胶和北侧旗台。南湖内弯按秋季航拍补了成组低灌木、独立树和东侧修剪小树，保留水线空隙。
- A8 入口参照校方一层平面和外景照片建模。走上弧形台阶可以从四根红柱间进入门廊。F2 南侧设有圆形镜池，沿池边可到遮阳伞下的露台。
- E5 依校方考点平面和航拍分出三座内院、四组南侧台阶和北侧凸翼。C5、C7、A7 临湖立面、华天图书馆西门和中庭采光顶依据不同时间的影像推绘。馆内尚未开放自由通行。
- A9 按校方视频和校图调整了门厅、三段坡顶和石墙。D12 东翼南端按 2022 年迎新照片推绘，照片中楼号部分被树枝遮挡，识别与朝向仍需核实。
- 石墙表面有按块排列的石材、灰缝和凹凸细节。Rust 在构建时从 28 个方向估计檐下、门廊及内院的遮光，结果写入通用 GLB 顶点颜色。
- 模型保留校门、门卫室、栅栏和球场围网。移动时会检测建筑、水体、栏杆与树干，尽量沿障碍表面滑动。
- Rust 与 WebAssembly 负责空间计算，Three.js 负责实时显示。模型图集与路线封面由浏览器渲染器生成。公开版不会下载校方原始照片、历史全景或视频。

## 数据、范围与复核

本项目以米为单位复原校园。建筑高度、入口朝向、林下道路、树种密度、坡高以及门禁开合状态仍有推估。相机位置来自不同日期的照片和视频，缺少整校同日测绘与每条路双向覆盖。模型不能证明任意位置已达到实景精度。校内道路或设施的实际通行情况以现场为准。

[资料来源和许可](DATA.md) · [近期变化与缺口](sources/current-status.json) · [南湖教学楼](sources/lake-classrooms.json) · [双平台](sources/lake-terrace.json) · [步道绿化与路灯](sources/south-verge.json) · [体育场](sources/field.json) · [图书馆](sources/library-west.json) · [E5](sources/e5-fit.json) · [场地观察记录](sources/campus-field.json) · [双峰、鞍部与南湖](sources/lawn-relief-evidence.json) · [情人坡北岸](sources/lawn-bank-evidence.json) · [围栏与校门](sources/rim-evidence.json) · [踏石小径](sources/lawn-stones.json) · [东岸竹林](sources/east-bank-bamboo.json) · [A8 弧廊](sources/hall-a8.json) · [A9](sources/hall-a9.json) · [D12](sources/d12-front.json) · [西正门与 B1、C1](sources/west-gate.json) · [F2 南门和镜池](sources/health-courtyard.json) · [健康园](sources/health-residences.json) · [题字说明](sources/inscriptions.md)

## 开发和检查

`npm test` 验证随仓库提供的 WebAssembly 模块。`npm run verify` 检查 glTF、轮廓、离线文件、可分发素材、坡地网格和围栏碰撞，并双向检查校门通道、健康园门前人行道和三条湖坡步道。另用步行时的 Rust 碰撞算法沿 201 段道路中心线往返逐步检查。`npm run test:browser` 需要本机已安装 Chrome，用真实键鼠事件测试行走、鼠标锁定、俯瞰返回、小地图、两座亲水平台、A8 门廊和 F12 楼梯。测试后可用 `python scripts/visibility.py --open` 复核 30 个步行起点的楼体遮挡情况。`npm run perf` 启动离线 Chrome，分别记录十段转头、步行和快走的帧间隔、移动距离与显卡信息。检查报告保存在 `checks/`。

模型几何在 `scripts/`，渲染与交互在 `viewer/`，Rust 源码在 `campus-core/`。预计算的行人通行边界和路线随仓库提供。只改界面时可直接构建。修改楼体、地形、门、植被或道路后，可用已安装 NumPy、Shapely 2、SciPy、rasterio 和 pyproj 的 Python 3 环境执行以下步骤。最后一步会检查道路中心线与楼体、水面的相交，并输出米制模型的地理坐标对照文件。

```sh
node scripts/build.mjs --open --model
python scripts/clearance.py --open
python scripts/route.py --open
node scripts/strolls.mjs --open
node scripts/build.mjs --open --web
npm run render:posters
node scripts/build.mjs --open --web
npm run verify
python scripts/check.py --open
```

## 运行 Rust 测试

使用支持 Rust 2024 的稳定工具链。核心库没有外部 crate 依赖。

```sh
cargo test --manifest-path campus-core/Cargo.toml --offline
```

安装 WebAssembly 编译目标后，运行以下命令可以生成网页加载用的 `viewer/wasm-bytes.js`。构建脚本需要 Python 3。

```sh
rustup target add wasm32-unknown-unknown
python scripts/kernel.py --test
```

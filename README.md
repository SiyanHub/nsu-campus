# 成都东软学院 · 青城山校园漫游

成都东软学院两个校区的非官方三维复原项目。以米为单位组织校园建筑、步道、水面和植被，目标是在电脑浏览器里从俯瞰切到第一人称连续步行。

## 当前进展

已公开 Rust 空间计算核心、WebAssembly 绑定和浏览器端的三维渲染及键鼠控制。场景生成器和公开版资源还在整理。校方实拍、全景原片和未授权转发的素材不随代码发布。

- 地形使用连续高度场，表现情人坡两侧隆起和坡脚浅沟。
- 空间哈希配合扫掠碰撞处理树干、围栏、建筑与水边，移动时可沿障碍物滑动。
- 步行和路线共用速度、坡度与转头控制。竹节、细枝、叶片及地表纹理由程序生成。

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

## 验证浏览器绑定

仓库带有匹配源码的 WebAssembly 模块。安装 Node.js 后，运行 `npm test` 可直接验证门洞、沿墙滑动、坡高和视野缩放。

## 资料与精度

参考[校方分区图](https://www.nsu.edu.cn/HTML/service/article_129.html)、[影像东软](https://www.nsu.edu.cn/HTML/image/list_49.html)、[校方相册](https://www.nsu.edu.cn/HTML/image/article_201.html)与[全景入口](https://www.nsu.edu.cn/HTML/image/article_207.html)。各资料拍摄时间不同。建筑轮廓、坡高、树种、围栏和校门开合状态包含推估，未经过全校园现状测绘。模型用途为学习、展示与虚拟漫游。

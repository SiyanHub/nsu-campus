# 模型题字

`inscriptions.json` 收录场景里 17 组固定文字的三角网和部分挤出轮廓。中文校名、校训和简体题字采用马善政手写体，繁体“華天圖書館”采用霞鹜文楷 TC 粗体，楼牌、园区石刻和英文采用 Noto Sans SC 的 700 字重。字形和间距用于模拟实景，未对原题字逐笔描摹。模型加载时无需字体文件。

| 字体 | 版权及许可 | 下载及校验 |
| --- | --- | --- |
| Ma Shan Zheng Regular 2.003 | Copyright 2018 The Ma Shan Zheng Project Authors · [SIL OFL 1.1](https://raw.githubusercontent.com/google/fonts/main/ofl/mashanzheng/OFL.txt) | [MaShanZheng-Regular.ttf](https://raw.githubusercontent.com/google/fonts/main/ofl/mashanzheng/MaShanZheng-Regular.ttf) · SHA-256 `6d2546bb189c732a8ca29af9e22457b152387d158aa459e4ac2ce1e51788b7fb` |
| LXGW WenKai TC Bold 1.330 | Copyright 2024 The LXGW WenKai Project Authors · [SIL OFL 1.1](https://raw.githubusercontent.com/google/fonts/main/ofl/lxgwwenkaitc/OFL.txt) | [LXGWWenKaiTC-Bold.ttf](https://raw.githubusercontent.com/google/fonts/main/ofl/lxgwwenkaitc/LXGWWenKaiTC-Bold.ttf) · SHA-256 `5c9feadfd928f3ae3860e7d001ad3d0d0c55b0157fff08cd4d51b51aca677f23` |
| Noto Sans SC 2.004-H2 | Copyright 2014–2021 Adobe, with Reserved Font Name “Source” · [SIL OFL 1.1](https://raw.githubusercontent.com/google/fonts/main/ofl/notosanssc/OFL.txt) | [NotoSansSC[wght].ttf](https://raw.githubusercontent.com/google/fonts/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf) · SHA-256 `a3041811a78c361b1de50f953c805e0244951c21c5bd412f7232ef0d899af0da` |

如需重新生成，安装 `fonttools`、`numpy`、`shapely` 和 `mapbox-earcut`，将上述三个字体文件按原文件名放在同一目录。仓库不附带字体。以下示例从项目根目录运行。

```sh
python scripts/signs.py --public --font-dir ./fonts
```

脚本直接写入 `sources/inscriptions.json`。可将 `--font-dir` 替换为环境变量 `NSU_FONT_DIR`，也可用 `--output` 指定其他输出位置。不同版本的字形曲线和三角剖分库可能改变顶点顺序。

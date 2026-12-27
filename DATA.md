# 校园空间资料与署名

成都东软学院青城山校园与健康园的非官方学习模型。使用米制坐标，glTF 的 X、Y、Z 正向分别为东、上、南。局部测图网格以半米为一格。主校园与健康园分别有旋转变换，见 `scripts/plan.mjs`。尺寸和方位综合图示、建筑轮廓、影像与地形估算。仅供虚拟漫游，不用于现场导航。

## 地理数据

- 地图参照道路、水体和球场位置 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。转换为局部坐标并截取、简化。源于 OpenStreetMap 的地图数据库和相应派生地图数据按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。重建使用的路径、对照点及其生成代码随项目提供。
- Zheng 等的 [CBMF 四川数据](https://doi.org/10.5281/zenodo.18595960)用于周边建筑与校内高度对照。截取、投影、简化了局部轮廓与高度。Wanben Wu 的 [CNBH-10m 2020](https://doi.org/10.5281/zenodo.7923866)提供历史高度对照。两者采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。
- [Copernicus DEM GLO-30](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) 给出大范围起伏。局部重新投影并平滑，草坡、沟道和台阶另按照片估计。Contains modified Copernicus DEM data (2021). © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018 provided under COPERNICUS by the European Union and ESA. All rights reserved.
- [ESA WorldCover 2021 v200](https://esa-worldcover.org/en/data-access) 的 S2 RGBNIR 局部窗口用于校外地表类型区分与着色。Zanaga, D. et al. (2022). [ESA WorldCover 10 m 2021 v200](https://doi.org/10.5281/zenodo.7254221). [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium.
- [Meta and World Resources Institute (WRI), 2026. Version 2 High Resolution Canopy Height Maps (CHMv2)](https://registry.opendata.aws/dataforgood-fb-forestsv2/). Source imagery for CHM © 2016 Vantor. Accessed 25 December 2026. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). 提取并配准历史树冠候选点，剔除与水体、道路和房屋相撞的位置。该数据不能确认当前单棵树的位置或品种。

## 材质与软件

[Poly Haven](https://polyhaven.com/license) 授予 [CC0](https://creativecommons.org/publicdomain/zero/1.0/) 的原始材质、法线和光照图用作通用表面。

- [leafy grass](https://polyhaven.com/a/leafy_grass)
- [asphalt 01](https://polyhaven.com/a/asphalt_01)
- [concrete pavement](https://polyhaven.com/a/concrete_pavement)
- [grey plaster](https://polyhaven.com/a/grey_plaster)
- [roof tiles 14](https://polyhaven.com/a/roof_tiles_14)
- [concrete floor 02](https://polyhaven.com/a/concrete_floor_02)
- [pavement 05](https://polyhaven.com/a/pavement_05)
- [mossy rock](https://polyhaven.com/a/mossy_rock)
- [kloofendal 48d partly cloudy puresky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky)

树皮和部分叶片贴图取自 Daniel Greenheck 的 [EZ Tree](https://github.com/dgreenheck/ez-tree) 1.1.0，保留 [MIT 许可证](sources/surface/EZ-Tree-LICENSE.txt)。浏览器渲染使用 [Three.js r180](https://github.com/mrdoob/three.js/tree/r180)，离线版附其 MIT 许可。竹节、竹叶、铺装、球面和建筑构件等由项目程序生成。中文铭文使用三维轮廓，未打包字体文件。

## 校园观察依据

[校方分区图](https://www.nsu.edu.cn/HTML/service/article_129.html)、[官方 VR 入口](https://www.nsu.edu.cn/HTML/image/article_207.html)、[校方相册](https://www.nsu.edu.cn/HTML/image/article_201.html)、[校园影像](https://www.nsu.edu.cn/HTML/image/list_49.html)、[2025 年 1 月影像](https://www.nsu.edu.cn/HTML/image/2025/01/article_4131.html)和[2025 年 11 月影像](https://www.nsu.edu.cn/HTML/image/2025/11/article_4421.html)用于识别地标、推算机位、对齐地面和立面。这里只提供相关链接、观察记录和重建结果，原照片、全景与视频的权利归原权利人。校门、出入口、树木、设施与场地可能已改变，资料日期不能代替当前现场复核。

[E5 考点公告及分层示意](https://cec.nsu.edu.cn/2025/2AD9A932-04C6-4301-90B4-FBAD21C45937.html)给出一至三层平面。校方考场只覆盖部分房间，模型据可见屋面和分层图分段推估，无法断定楼层总数。图书馆西侧、南湖教学区和当前各楼用途的参考链接见 [E5 记录](sources/e5-fit.json)、[华天图书馆](sources/library-west.json)、[南湖岸线](sources/lake-classrooms.json)和[校方近期资料索引](sources/current-status.json)。

以上各项许可仅适用于相应来源的材料。

# 飞驰巢湖 · 第三方素材与说明

本游戏为 BEIYOO AI 的离线试玩项目。游戏内的车队、车型表现、速度、道具和竞赛结果均为虚构设定。第三方名称和标志用于识别产品或组织，相关权利归各自权利人。收录不表示第三方赞助、合作或代言。

## 程序和图标

- [Three.js 0.185.1](https://www.npmjs.com/package/three/v/0.185.1) 提供 3D 引擎和 RoundedBoxGeometry。构建时将模块引用改为内嵌数据。保留 [MIT 许可](licenses/THREE.txt)。
- [Lobe Icons 1.107.0](https://www.npmjs.com/package/@lobehub/icons-static-svg/v/1.107.0) 提供车队和路牌图标，调整显示尺寸后嵌入。保留 [MIT 许可](licenses/LOBE-ICONS.txt)。
- [qrcode 1.5.4](https://www.npmjs.com/package/qrcode/v/1.5.4) 与 [dijkstrajs 1.0.3](https://www.npmjs.com/package/dijkstrajs/v/1.0.3) 用于在浏览器内生成手机手柄和手机直玩的二维码。相关代码已内嵌，生成二维码时无需联网。保留[版权声明与 MIT 许可](licenses/QR.txt)。
- 本项目未另外指定自有源码、品牌、插画和游戏配乐的开源许可。游戏中的三首配乐《逐浪冲刺》《湖畔微风》《小鹕大巡游》使用 Sound 制作。知识卡概念插画使用 ImageGen 生成。

## 地图与摄影

- 道路参考数据 © OpenStreetMap contributors，遵循 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。[版权与署名](https://www.openstreetmap.org/copyright)。取样后连接分隔车道、缩放、平滑、闭合。原参考线和加工折线一同提供在 [game/geo](game/geo/)。
- 地表分类使用 [ESA WorldCover 2021 v200](https://doi.org/10.5281/zenodo.7254221)，从栅格统计地类比例并提取岸线，沿用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。高程使用 [Copernicus DEM GLO-30](https://registry.opendata.aws/copernicus-dem/)，取样后平滑坡度并调整引桥。原文署名见 [credits.txt](game/geo/credits.txt)。赛段、桥梁、建筑及湖面按游戏需要缩景，不能用于导航。
- 风景卡的 15 张实景照片来自 Wikimedia Commons。每张图片对应的摄影者、来源、许可、画面裁切和处理说明见[摄影署名表](game/cards99/PHOTO-CREDITS.md)。在游戏内可查看未裁切构图和许可链接。
- 年鉴、骑行图鉴及知识卡引用的资料在相应界面内单独列出。选录反映 2026 年的产品和发布资料，实际能力可能变化。

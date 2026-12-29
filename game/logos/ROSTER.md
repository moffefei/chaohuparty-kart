# 飞驰巢湖 · 扩展车队图标来源

沿用[原车队图标](README.md)的 [Lobe Icons 静态 SVG，1.107.0](https://www.npmjs.com/package/@lobehub/icons-static-svg/v/1.107.0)。下列文件从[该版 npm 分发包](https://registry.npmjs.org/@lobehub/icons-static-svg/-/icons-static-svg-1.107.0.tgz)的 `package/icons/` 目录按原样复制，仅换成本地资源名。

| 车队 | 本地资源 | 分发包文件 | 识别图案 |
| --- | --- | --- | --- |
| [小米 MiMo](https://lobehub.com/icons/xiaomimimo) | [mimo.svg](mimo.svg) | `xiaomimimo.svg` | 小米 MiMo 专属黑色双行字标，该版仅提供单色图案 |
| [Mistral](https://icons.lobehub.com/components/mistral/) | [mistral.svg](mistral.svg) | `mistral-color.svg` | 黄、橙、红像素图形 |
| [Meta](https://lobehub.com/icons/meta) | [meta.svg](meta.svg) | `meta-color.svg` | Meta 蓝色环形标识，用于识别 Llama 所属机构 |
| [阶跃星辰 Step](https://icons.lobehub.com/components/stepfun/) | [stepfun.svg](stepfun.svg) | `stepfun-color.svg` | 阶跃星辰蓝色阶梯图形 |

Gemma 复用原有的 [gemma.svg](gemma.svg)。图标库使用 [MIT 许可](LICENSE)，构建时已有许可文本随离线页面保留。标志归各自权利人所有，仅供车队识别。图标的使用不代表相应厂商实际参赛、赞助或代言。赛车属性仅为游戏设定。

已核对 npm 分发包的 SHA-512 完整性。四份 SVG 的视框均为 24 × 24，只有静态路径、标题和必要的本地渐变，没有脚本、外链、外部字体或位图。构建脚本在内嵌时将尺寸从 1em 转为 256 像素，车库和车身贴图可离线读取。

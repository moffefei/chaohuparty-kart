# 飞驰巢湖 · Chaohu Party

[第一次玩？先看《说明.txt》](release/说明.txt)　选版本、开房间、扫码和按键操作都在这里。

## 桌面安装版 1.2.0

选对应的系统下载，先解压 ZIP，再运行里面的安装程序。两个下载分别来自 windows 和 macos 分支，仅含安装包、安装说明及 SHA-256 校验文件。Gitee 直接下载大文件可能要求登录。

| 系统 | 安装包 | 如何启动 |
| --- | --- | --- |
| Windows 10 / 11 x64 | [下载 Windows 安装包 ZIP，约 14.1 MiB](https://gitee.com/moffe/chaohuparty/repository/archive/windows.zip) · [校验值](release/ChaohuParty-1.2.0-Windows-x64-Setup.exe.sha256) | 双击 EXE 安装，从桌面或开始菜单启动 |
| macOS 13 及以上，Apple 芯片和 Intel | [下载 Mac 通用版 ZIP，约 17.7 MiB](https://gitee.com/moffe/chaohuparty/repository/archive/macos.zip) · [校验值](release/ChaohuParty-1.2.0-macOS-Universal.dmg.sha256) | 打开 DMG，将「飞驰巢湖」拖进 Applications，再从应用程序启动 |

打开「飞驰巢湖」，选「本机游戏」用键盘或实体手柄玩，选「手机联机」让同一可信 Wi-Fi 下的朋友扫码。启动器内置本地服务，游戏在默认浏览器里运行，无需安装 Python。游戏期间保留启动窗口，玩完点「退出」。普通局域网使用触控，需配置体感转向时请用电脑 ZIP 版和受信任的 HTTPS。

Windows 安装包未签名，Mac 使用本地临时签名，未获 Apple 公证。若系统阻止运行，可选用下方电脑 ZIP 版。存档保存在浏览器中，原 ZIP 版进度不会自动转移。[查看安装、卸载和排查方法](desktop/HELP.txt)

## 免安装 ZIP

[**下载电脑试玩包 1.2.0（约 11.1 MiB）**](https://gitee.com/moffe/chaohuparty/repository/archive/play.zip)　·　[**手机独立版 ZIP**](https://gitee.com/moffe/chaohuparty/repository/archive/mobile.zip)　·　[启动与故障排查](HELP.txt)

两个下载都只含游玩文件和署名，不含开发工程和依赖目录。Gitee 可能会显示「下载仓库」及图形验证。电脑包来自 play 分支，手机包来自 mobile 分支。

**完整解压，双击 `drive.html`。** 用新版 Chrome 或 Edge 等桌面浏览器打开。正常游玩不需要安装程序、登录账号或连接网络。不要在压缩包、聊天软件或 Gitee 的文件预览页里运行。

## 三段新路，怎么开到

「单站冲刺」和「同屏竞速」都能直接选段。跑「环湖十站」时沿主路就能经过三处。它们是游戏创作的景观，十段里程和小地图进度仍按原来的路线计算。

| [03　中庙 → 北岸湿地](docs/lake-tunnel.jpg) | [06　东湾 → 散兵](docs/mountain-tunnel.jpg) | [10　西岸圩田 → 合肥滨湖](docs/park-ride.jpg) |
| --- | --- | --- |
| ![湖底隧道玻璃顶外的鱼群](docs/lake-tunnel.jpg) | ![银屏山隧道的导向灯和壁画](docs/mountain-tunnel.jpg) | ![从过山车第一座坡顶俯瞰滨湖乐园](docs/park-ride.jpg) |
| 透过玻璃拱顶看鱼群游过。按 C 试试驾驶舱视角。 | 驶过[巢湖大桥](docs/bridge.jpg)，再沿导向灯穿山。 | 以[合肥融创乐园](https://you.ctrip.com/sight/hefei196/1941985.html)为灵感，主路连续三次爬坡和俯冲，旁边有翻滚列车和摩天轮。 |

## 手机怎么玩

**iPhone 扫手柄码遇到「连接地址不可用」**　1.1.2 已修复 Safari 的配对问题。手柄网页由电脑提供，请更新电脑安装版或电脑 ZIP 版，再开启「手机联机」。用 iPhone 系统相机扫描「手机当手柄」二维码，在 Safari 打开。已经在用新版房间的玩家刷新原页面即可，无需下载手机独立版。

**想在手机上跑一局，推荐扫「手机直接玩」。** 电脑和手机接入同一个可信 Wi-Fi。安装版在启动窗口选「手机联机」即可。使用电脑 ZIP 版时，先解压并准备 Python 3.8 或更新版。Windows 双击 `Phone-Windows.bat`，macOS 双击 `Phone-macOS.command`。也可在解压目录运行 `py -3 phone.py`（Windows）或 `python3 phone.py`（macOS、Linux）。保持启动窗口开启，电脑会打开两个二维码。

| 扫哪个码 | 玩法 |
| --- | --- |
| 手机当手柄 | 横握手机，边看电脑边控制一辆车。每个人扫同一个码，电脑选「同屏竞速」，确认各自的座位。键盘、标准手柄和手机可混用，总计最多 4 人。 |
| 手机直接玩 | 在手机浏览器里选车和赛段，独立开一局。支持横竖屏、触控、卡册和本机存档。无需占用电脑的手柄席位。 |

![手机手柄横屏布局](docs/phone-pad.png)

扫码后看到[竖屏提示](docs/phone-rotate.png)时，把手机横过来，手柄会自动切换到左右布局。画面没转动时，请解除竖屏锁定，也可点「继续竖屏使用」。转屏会松开所有按键并保留原来的座位。

- **左手转向**　按住左转或右转，直接在两键之间滑动就能换向。
- **右手驾驶**　按住右下蓝色油门全速行驶，下滑减小油门。刹车紧挨油门，投弹和冲刺在上方。
- **选车与发车**　用方向键移动，「冲刺 / 确认」选定。点顶部「发车 / 暂停」开始或暂停比赛。手柄分配以电脑上的座位表为准。多人断线后比赛会暂停，重新连接再继续。

**体感转向** 需要手机支持方向传感器和受信任的 HTTPS。默认局域网 HTTP 可触控。已有受信任证书时，按 [HELP.txt](HELP.txt) 配置 HTTPS，再在手机手柄页点击「体感转向」并授权。握稳手机校准，左右倾斜即可转弯。详见 [MDN 的设备方向权限说明](https://developer.mozilla.org/en-US/docs/Web/API/DeviceOrientationEvent/requestPermission_static)。

**没有电脑时**，可以尝试解压手机独立版，用能够运行本地网页的浏览器打开 `index.html`。若系统只能预览本地文件，请改用局域网扫码。赛车需要 WebGL 2，手机手柄页不需要。电脑双击 `drive.html` 或使用原来的 Start 启动器均不会开放局域网服务。

![手机直接玩，横屏浏览器游戏画面](docs/mobile-race.jpg)

## 第一场怎么玩

- **选择难度**　首次竞速默认标准。按住 W / ↑、RT / ZR 或屏幕油门行驶，松开滑行至停止。低难度自动给油，按正常速度巡航。家庭接力和骑行保持自动。按 P、Esc 或暂停键可换难度、调音乐和音效、看操作说明或年鉴。两档单车纪录分开保存，发车后改难度不计纪录。
- **先跑一段**　选「单站冲刺」从 10 段里挑一段。想直接看巢湖大桥，选第 06 段「东湾 → 散兵」。还可以在年度进化赛里撞过月份门，或连续跑完环湖十站。
- **看赛况**　环湖游戏赛道全长 15.584 km，选段框列出十段里程。小地图上的橙色圆环是你，小青点是对手，白点是站点。所有车按实际进度落在同一条线上，车距很近时标记会重叠。
- **一起开车**　选「同屏竞速」，2～4 人各自控制赛车。选「一屏同场」共用一个镜头，或选「分屏竞速」各看各的视角。系统中先配对手柄，再回游戏按键认座。支持最多 4 支标准手柄，P1 也可用键盘。家庭接力模式可以轮流跑。低难度一屏同场自动追赶。标准难度一屏车距超过 40 米时暂时分屏，缩到 20 米内自动合回。
- **收集 99 张竖牌**　36 张模型基础、24 张厂商产品、24 张创业实战、15 张环湖与合肥人文实拍。共 SSS、SSR、SR、R、N 五级。点封印看挑战，拾取蓝芯片、撞中月牌或骑行到站解锁。点卡翻到背面读知识，再点看正面。卡牌等级不代表产品排名。
- **休闲骑行**　无需竞速，沿湖巡游，经过 42 个年鉴站点。可主动翻阅资料或从选定站点出发。

| 键盘 | 操作 |
| --- | --- |
| ↑ 或 W | 标准难度给油，松开滑行 |
| ← / → 或 A / D | 转向，松开完成漂移喷射 |
| ↓ 或 S | 刹车 |
| 空格 / F / E | 起步或加速 / 投弹 / 释放技能 |
| C / P / R | 切视角 / 暂停 / 播放器 |
| 骑行 B / N / M | 按铃 / 下一站 / 图鉴 |

![选车和模式选择](docs/garage.jpg)

## 打不开怎么办

1. 如果只看到文字、白屏或一直在装配赛车，请先把**整个 ZIP** 解压到电脑，右键 `drive.html`，选择新版 Chrome 或 Edge。允许页面运行 JavaScript。
2. 如果浏览器限制本地文件，使用解压包中的备用启动器。它只监听本机 127.0.0.1，需 Python 3.8 或更新版本。Windows 双击 `Start-Windows.bat`，macOS 双击 `Start-macOS.command`。也可在解压目录手动启动。

   Windows 命令

   ```bat
   py -3 play.py
   ```

   macOS 或 Linux 命令

   ```sh
   python3 play.py
   ```

   终端会打印网址并尝试打开浏览器。若未自动打开，复制窗口中显示的完整网址。默认使用 `http://127.0.0.1:8765/drive.html`，端口占用时会自动切换。保留终端窗口，结束时按 Ctrl+C。

3. 若提示 3D 不可用，检查浏览器图形加速，重启浏览器并更新显卡驱动。3D 赛道需要 WebGL 2。设备不支持时仍可浏览年鉴与已解锁卡牌。本机服务只解决文件打开限制。
4. 更多方法见 [HELP.txt](HELP.txt)，包括手柄识别、声音和存档。进度保存在当前浏览器本地。换路径、端口或启动方式可能读到不同的存档。

如果在聊天软件内没有开始下载，请复制页面顶部的试玩包链接，粘贴到桌面浏览器中打开。也可以进入 [play 分支](https://gitee.com/moffe/chaohuparty/tree/play)，确认当前分支为 play，再选择下载 ZIP。

## 从源码构建

仅供修改游戏时使用。Node.js 20 或更新版，依赖锁定在 Three.js 0.185.1。

```sh
npm ci --ignore-scripts
npm test
npm run build
```

输出为独立的 `drive.html`。在已安装 Python 3 的环境运行 `python3 tools/package.py`，Windows 使用 `py -3 tools/package.py`，可重建电脑和手机两份玩家 ZIP、手机单文件与 SHA-256 校验文件。构建过程使用本地素材，无需地图 API 密钥。

[电脑版校验文件](release/ChaohuParty-1.2.0.zip.sha256)和[手机版校验文件](release/ChaohuParty-Mobile-1.2.0.zip.sha256)仅对应 release 目录中的同名归档。Gitee 自动生成的分支 ZIP 使用不同的顶层目录和压缩参数。

`python3 -B tools/test_phone.py` 检查配对、权限、断线、换码和席位回收。装有 Python Playwright 和 Chrome 时可运行 `python3 -B tools/check-phone-play.py`，在本机回环网络联调四个手机手柄。运行 `python3 -B tools/check-pad-orientation.py` 检查横竖屏切换、滑动转向和多指操控。二维码解码测试 `python3 tools/check-phone-qr.py` 还需 OpenCV 和 NumPy。

在 Mac 上启动一个专用 iPhone 模拟器，使用 `python3 -B tools/check-pad-safari.py <模拟器UDID>` 测试 Safari 配对和连续输入。测试使用独立的临时回环房间，无需扫描真实房间的二维码。

### 构建桌面安装版

在装有 Xcode 命令行工具的 Mac 上准备 Python 3.9+、Go（本次构建用 1.27.5）、NSIS 3 Unicode 和 librsvg。确保 go、makensis、rsvg-convert 位于 PATH。先运行 npm run pack:game，核对 release/说明.txt 和版本号，再运行 python3 desktop/build.py。构建器会执行 Go 测试与静态检查、运行固定版本的 go-winres 生成图标资源，在 release 目录生成 Windows x64 EXE 和 macOS 通用 DMG 及各自 SHA-256。该流程没有使用发行证书。

## 关于场景和素材

道路参考 OpenStreetMap，地表和湖岸参考 ESA WorldCover，高程来自 Copernicus DEM。桥位、地形、建筑、赛道长度与坡度为适应游戏进行了调整，不能用于导航。年鉴与产品信息以 2026 年的资料为例，外部资料链接需要网络。

[第三方归属与许可](THIRD_PARTY.md)　·　[地图来源](game/geo/credits.txt)　·　[摄影来源](game/cards99/PHOTO-CREDITS.md)

本项目公开提供游戏和构建文件，尚未指定自有代码与素材的开源许可证。

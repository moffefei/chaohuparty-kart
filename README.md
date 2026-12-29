# 飞驰巢湖 · Chaohu Party

[**下载电脑版 ZIP（约 11.1 MiB）**](https://gitee.com/moffe/chaohuparty/repository/archive/play.zip)　·　[启动与故障排查](HELP.txt)

这是独立试玩包，不含开发工程和依赖目录。Gitee 可能会显示「下载仓库」及图形验证，完成验证后下载的是仅供游玩的 play 分支。

**完整解压，双击 `drive.html`。** 用新版 Chrome 或 Edge 等桌面浏览器打开。正常游玩不需要安装程序、登录账号或连接网络。不要在压缩包、聊天软件或 Gitee 的文件预览页里运行。

![四辆卡丁车驶上巢湖大桥](docs/bridge.jpg)

## 第一场怎么玩

- **先跑一段**　选「单站冲刺」从 10 段里挑一段。想直接看巢湖大桥，选第 06 段「东湾 → 散兵」。还可以在年度进化赛里撞过月份门，或连续跑完环湖十站。
- **一起开车**　选「同屏竞速」，2～4 人各自控制赛车。选「一屏同场」共用一个镜头，或选「分屏竞速」各看各的视角。系统中先配对手柄，再回游戏按键认座。支持最多 4 支标准手柄，P1 也可用键盘。家庭接力模式可以轮流跑。
- **收集 99 张竖牌**　36 张模型基础、24 张厂商产品、24 张创业实战、15 张环湖与合肥人文实拍。共 SSS、SSR、SR、R、N 五级。点封印看挑战，拾取蓝芯片、撞中月牌或骑行到站解锁。点卡翻到背面读知识，再点看正面。卡牌等级不代表产品排名。
- **休闲骑行**　无需竞速，沿湖巡游，经过 42 个年鉴站点。可主动翻阅资料或从选定站点出发。

| 键盘 | 操作 |
| --- | --- |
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

输出为独立的 `drive.html`。在已安装 Python 3 的环境运行 `python3 tools/package.py`，Windows 使用 `py -3 tools/package.py`，可重建玩家 ZIP 与 SHA-256 校验文件。构建过程使用本地素材，无需地图 API 密钥。

[校验文件](release/ChaohuParty-1.0.0.zip.sha256)仅对应 release 目录中的同名归档。Gitee 自动生成的 play 分支 ZIP 使用不同的顶层目录和压缩参数，二者解压后文件内容相同。

## 关于场景和素材

道路参考 OpenStreetMap，地表和湖岸参考 ESA WorldCover，高程来自 Copernicus DEM。桥位、地形、建筑、赛道长度与坡度为适应游戏进行了调整，不能用于导航。年鉴与产品信息以 2026 年的资料为例，外部资料链接需要网络。

[第三方归属与许可](THIRD_PARTY.md)　·　[地图来源](game/geo/credits.txt)　·　[摄影来源](game/cards99/PHOTO-CREDITS.md)

本项目公开提供游戏和构建文件，尚未指定自有代码与素材的开源许可证。

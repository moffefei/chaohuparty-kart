# 飞驰巢湖 · 经典卡丁车版 · iPhone 与 iPad

App 版本 1.0.0，构建 1，支持 iOS / iPadOS 16.4 及以上。系统 WebKit 负责渲染本机游戏，3D 比赛需要 WebGL 2。赛道、知识卡和声音都已打包。退出后重新打开会进入车库，卡牌和设置保存在这台设备。卸载会清除 App 数据。

## 安装到自己的设备

1. 在 Mac 上完整解压安装工程，保留 `ios` 和 `content` 两个文件夹的相对位置。使用支持当前手机系统版本的 Xcode，在 **Xcode → Settings → Accounts** 登录自己的 Apple 账户。已有独立工程包可以跳过源码构建。
2. 连接并解锁 iPhone 或 iPad，按系统提示信任 Mac。在设备的 **设置 → 隐私与安全性 → 开发者模式** 按系统提示启用并确认。
3. 打开 `ios/ChaohuKart.xcodeproj`，在 **ChaohuKart → Signing & Capabilities → Team** 选择自己的团队，保留自动签名。若提示包名已被占用，改为自己的唯一 Bundle Identifier，更新时沿用同一标识。
4. 在 Xcode 顶部选中自己的手机或平板，按 **⌘R** 构建并安装。若系统提示信任开发者，请先确认是自己的 Apple 账户。安装完成后，在主屏幕点「飞驰巢湖」即可离线玩。

只有一部配对 iPhone 和一个签名团队时，也可以双击同级目录中的 `install-iphone.command`，由 Xcode 自动签名并安装。多设备、多团队或首次配置请按上面步骤选择。脚本只调用本机 Xcode，不接收账号密码。

使用免费的 Personal Team 时，Apple 规定描述文件有效期为 7 天。到期后连接设备，用同一账户和包名重新安装。请保留安装工程。这个 ZIP 供 Mac 上的 Xcode 使用，无法在 iPhone 文件管理器里点开安装。

[Apple 个人团队说明](https://developer.apple.com/help/account/basics/about-your-developer-account) · [Apple 真机运行指南](https://developer.apple.com/documentation/xcode/running-your-app-on-simulated-or-physical-devices)

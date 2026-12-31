# 飞驰巢湖 · 经典卡丁车版 · HarmonyOS NEXT

应用版本 1.0.0，首个构建。编译目标为 HarmonyOS 6.1.1（API 24），面向 HarmonyOS 5.0.0（API 12）及更新系统的手机、平板。使用 ArkTS 和 ArkWeb 运行内置游戏，无需电脑开房或应用商店。比赛需要系统支持 WebGL 2。应用不申请联网或相册权限，点资料链接时会交给系统处理。

## 在自己的鸿蒙设备上安装

1. 解压工程包，在电脑上的 [DevEco Studio](https://developer.huawei.com/consumer/cn/deveco-studio/) 选择 **Open**，打开包含 `build-profile.json5` 和 `AppScope` 的目录。已包含游戏、图标和署名，无需另装游戏开发依赖。
2. 在自己的设备上打开开发者模式和 USB 调试，通过数据线连接电脑，按设备提示允许调试。在 DevEco Studio 中选择该设备。
3. 打开 **File → Project Structure → Project → Signing Configs**，选择默认配置，按提示登录已开通开发权限的华为账号，启用自动签名，为当前设备生成调试签名。证书和密码保留在自己的电脑上。
4. 选择 **entry**，点击 **Run**。安装完成后可以拔线，在桌面打开「飞驰巢湖」。如果更新已有安装并希望保留成绩，请在运行配置中选择保留应用数据。

**真机需要有效的签名和包含该设备的调试授权。** 向另一部手机分发时需要为它配置签名。未签名的 HAP 不能直接装到真机。多设备与手动签名请参阅[华为调试指南](https://developer.huawei.com/consumer/cn/doc/app/agc-help-debug-overview-0000001955332054)。安装后游戏可离线运行，调试授权到期请重新签名。

## 从 kart 源码生成独立工程

如果已有解压的独立工程，跳过本节。在仓库根目录运行以下命令，输出目录必须尚未存在。

```sh
npm ci
npm run build:mobile
python3 mobile/harmony/stage.py mobile/dist/ChaohuKart
```

打开生成的工程进行签名。请勿提交签名后的 `build-profile.json5` 或密钥文件。已配置 HarmonyOS Command Line Tools 时，也可在生成的工程目录执行 `hvigorw --mode module -p product=default -p module=entry@default assembleHap --no-daemon` 检查编译。输出位于 `entry/build/default/outputs/default/`。

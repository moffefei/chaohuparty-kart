# 飞驰巢湖 · 经典卡丁车版 · Android

## 手机安装

将签名的 `Kart-Android.apk` 传到手机，从文件管理器打开。系统如有提示，只允许可信的安装来源，安装后可以关闭该来源的安装权限。请遵守设备管理和系统验证要求。打开桌面上的「飞驰巢湖」即可离线开赛。

- 安装要求 Android 8.0 或更新系统。比赛需要新版 Android 系统 WebView 和可用的 WebGL 2。若停在加载界面，请检查系统 WebView 更新。
- 支持横竖屏，返回键先关闭弹窗或暂停比赛。在车库按返回会退到后台。手机当电脑手柄依然使用电脑端二维码。
- 本机保存进度和偏好。同签名新版可覆盖旧版，卸载会清除应用数据。APK 不申请联网和存储权限，点击外部资料会尝试打开系统浏览器。
- 仅在支持安装 Android APK 的设备上使用。纯鸿蒙系统请参考[鸿蒙工程](../harmony/README.md)。

## 从源码构建

需要 JDK 17、Android SDK Platform 35、Build Tools 35.0.0、Python 3 和本项目需要的 Node.js。在项目根目录运行下列命令。请将 `ANDROID_HOME` 指向本机 SDK，将 JDK 的 `java`、`javac`、`keytool` 加入 `PATH`。macOS 默认查找 `~/Library/Android/sdk`。

```sh
npm ci
npm run build:mobile
python3 mobile/android/build.py
```

输出为 `mobile/android/out/Kart-Android.apk`。脚本用 AAPT2 编译清单及资源，D8 生成字节码，Google apksig 签名并检查 v2、v3 签名、资源表对齐及包内文件。APK 内只有游戏内容、原生启动代码和应用资源。

也可用 `python3 mobile/android/build.py --tools /path/to/tools --out /path/to/Kart-Android.apk` 指定离线工具目录。本次 macOS 构建使用下表中的发布件，只有 AAPT2 需要提取可执行文件。编译依赖留在本机。

| 工具目录中的文件 | 构建依赖 |
| --- | --- |
| `aapt2` | [Google Maven AAPT2 8.10.1-12782657](https://dl.google.com/dl/android/maven2/com/android/tools/build/aapt2/8.10.1-12782657/aapt2-8.10.1-12782657-osx.jar) |
| `d8.jar` | [Google Maven R8 8.8.34](https://dl.google.com/dl/android/maven2/com/android/tools/r8/8.8.34/r8-8.8.34.jar) |
| `apksig.jar` | [Google Maven apksig 8.10.1](https://dl.google.com/dl/android/maven2/com/android/tools/build/apksig/8.10.1/apksig-8.10.1.jar) |
| `android.jar` | [Maven Central 的 Android 15 编译依赖](https://repo.maven.apache.org/maven2/org/robolectric/android-all/15-robolectric-12650502/android-all-15-robolectric-12650502.jar) |

## 签名和更新

首次构建会在用户目录 `~/.local/share/chaohuparty-kart/android/` 创建签名密钥和随机口令。请加密备份整个目录，切勿提交、随包发布或发给其他人。以后换电脑构建更新版，务必先恢复该目录。覆盖安装须使用原签名和同一包名 `com.beiyoo.chaohukart`，发布新版前在 `AndroidManifest.xml` 递增 `versionCode` 并维护独立的 `versionName`。

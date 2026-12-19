---
title: Android 发布与签名指南
---

# Android 打包与 Release 签名指南

本站使用 **Capacitor** 将静态构建产物（`docs/.vitepress/dist`）直接打包进 Android APK，安装后完全离线可用。

## 1. 环境准备

- Node.js 20+ 与 npm
- JDK 21（配置 `JAVA_HOME`）
- Android SDK（配置 `ANDROID_HOME`，建议安装 API 34/35 Build-Tools）

## 2. 日常同步与构建 Debug APK

```bash
# 构建网页并同步资源到 android/
npm run cap:sync

# 构建 debug APK
cd android
gradlew.bat assembleDebug   # Windows
# ./gradlew assembleDebug   # macOS / Linux
```

产出路径：`android/app/build/outputs/apk/debug/app-debug.apk`。

## 3. 生成 Release 签名密钥（仅首次）

> 请妥善保管 `.keystore` 文件与密码，**不要提交到 Git 仓库**（已在 `.gitignore` 中忽略）。

```bash
keytool -genkey -v -keystore fun-soul-release.keystore ^
  -alias funsoul -keyalg RSA -keysize 2048 -validity 10000
```

按提示填写密码与组织信息即可生成 `fun-soul-release.keystore`。

## 4. 配置签名并构建 Release APK

在 `android/keystore.properties`（同样不要提交到 Git）中填入：

```properties
storeFile=../fun-soul-release.keystore
storePassword=你的密钥库密码
keyAlias=funsoul
keyPassword=你的密钥密码
```

在 `android/app/build.gradle` 的 `android { ... }` 中加入 `signingConfigs` 并在 `buildTypes.release` 引用它，然后执行：

```bash
npm run cap:sync
cd android
gradlew.bat assembleRelease
```

签名后的包位于：`android/app/build/outputs/apk/release/app-release.apk`。

## 5. 网页端配置 `base` 路径

如果部署到 Gitee Pages 等子路径（例如 `https://user.gitee.io/fun-soul/`），构建时指定环境变量即可：

```bash
# PowerShell
$env:BASE="/fun-soul/"; npm run build
```

Android 打包请保持默认 `BASE=/`（不设置即可）。

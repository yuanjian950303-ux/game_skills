# 从网页到移动工程

## 新建轻量项目

以下命令中的 SKILL 指本 SKILL.md 所在目录的绝对路径。从工作区根目录执行。传入项目名默认创建 output/<项目名>/，传入含斜杠的明确路径时使用该路径。仅在新目录使用。最后一项可选 web、android、ios、both，始终包含网页。包名示例仅供本地开发，正式项目沿用用户的应用标识。名称支持中英文、数字、空格、下划线和短横线。

```sh
node "$SKILL/scripts/create.mjs" star-trail 星轨 com.example.startrail both
cd output/star-trail
npm start
```

访问 http://127.0.0.1:8080/ 。模板直接托管 www，需 Node 和 Python 3，网页无需 npm install。www/game.js 包含轨道躲避玩法。按项目改写规则和画面，修改标题时同时检查 www/title.js 和原生显示名。开发服务器只监听本机。

原样模板的回归测试需 Chrome。在独立临时目录安装 playwright-core 后，从该目录执行下列命令。测试将访问上述本地端口，先确认是本项目。改玩法后在游戏项目中维护专用用例，更新选择器、输入和断言。

```sh
npm install --no-audit --no-fund playwright
node "$SKILL/scripts/smoke.mjs" ./smoke-01 8080
```

输出目录必须是新路径。检查 smoke.json 与三种视口的开局、移动、暂停、碰撞和重开截图。失败时保留现场和错误，进程返回非零。该测试依赖模板变量并固定随机数。游戏修改后直接采用 [上游试玩器](session.md)，按新规则写测试计划。

## 网页验收

- 已有构建链使用锁文件对应的包管理器。Phaser 先确认主版本，在场景结束时解除全局监听，避免重启后多次执行。用生产目录在子路径和断网条件下测试本地资源。检查字体、音频解锁和首屏加载失败后的恢复。
- 测窄屏、桌面、横竖切换及背景恢复。用画布可见矩形换算触点，扣除留黑区域。只对游戏区域限制滚动，处理 pointercancel。多指操作按 pointerId 独立追踪。测刘海屏、安全区、边缘手势和系统返回。
- 将高负载场景与空场对比，先测再调像素比、透明叠层、纹理尺寸或对象分配。固定时间推进测试和真实帧率试玩各验证一次。

## Capacitor 8 模板

先核对 [环境要求](https://capacitorjs.com/docs/v8/updating/8-0) 和 [工作流](https://capacitorjs.com/docs/v8/basics/workflow)。已有工程遵循其主版本。新模板使用 Node 22+，iOS 编译需 macOS 与 Xcode 26+。Android 核对 SDK、Gradle Wrapper 与 JDK。工程生成和设备构建可分开进行。

在生成的游戏根目录首次执行 npm install 并保留锁文件。仅对所选且尚未创建的平台运行 npm run add:android 或 npm run add:ios。后续每次更新先产出网页文件，再运行 npm run sync:android 或 npm run sync:ios。已有项目没有这些脚本时使用本地 cap sync 对应平台。webDir 应直接包含 index.html，正式包不要依赖开发服务器。比对同步前后关键资源，防止测试旧包。

- Android 在 android 目录运行 ./gradlew assembleDebug，检查 app/build/outputs/apk 下实际产物，用 adb devices 确认目标后安装测试。发布 AAB 与调试 APK 分开处理。
- iOS 用本地 npx cap open ios 或在 ios/App 下用 xcodebuild -list 查看实际 workspace 或 project 和 scheme。按查到的名称选择模拟器构建，例如默认 SwiftPM 工程可用下行。模拟器构建不能作为真机签名包交付。

```sh
xcodebuild -project App.xcodeproj -scheme App -destination 'generic/platform=iOS Simulator' -derivedDataPath ./Build build
```

在设备上验证冷启动、离线、电话或切后台中断、音频恢复、系统返回、存档升级和持续运行温升。需要时按已有插件接入原生生命周期，避免与网页事件重复结算。

## 离线 WebGL 和音频

若交付可双击的 HTML，同时测最终文件和解压后的源码入口。在 file 协议下，图片能显示仍可能被 WebGL 拒绝上传为纹理，XHR 也可能无法读取本地音频。将需要解码的资源在打包时转成内嵌数据，避免依赖运行时网络和浏览器权限更改。验证角色实际出现在截图里、音频缓冲区解码完成、用户首次输入解锁播放、暂停和恢复时各音轨状态正确。对斜射同时验证枪口朝向与弹丸速度，角色放大后复查平台遮挡、受击与拾取范围。

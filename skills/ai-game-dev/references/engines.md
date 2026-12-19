# 引擎工程适配

先找仓库已有 CI 和命令行导出脚本。对照实际安装版本的官方文档确认目标支持、渲染后端、插件和构建模块。保留用户的工程标识和资源引用。不要为了试跑而升级编辑器。

| 线索 | 实现与导出检查 |
| --- | --- |
| Godot 的 project.godot | 检查入口场景、InputMap、物理步进、暂停时 UI 处理模式及导出模板。Godot 4 可用 godot --headless --path . --quit 检查启动，读取 export_presets.cfg 的实际名称再用 --export-debug 导出。若同时面向 Web，先检查脚本语言、渲染器及线程的宿主限制。 |
| Unity 的 ProjectSettings/ProjectVersion.txt | 匹配编辑器和 Packages 锁定版本，保留 .meta。按已有输入系统绑定动作，检查场景列表、物理层、画布缩放与安全区。先跑 EditMode 规则测试，再用 PlayMode 验证场景切换。批量构建复用项目实际存在的静态构建方法，查看日志及 BuildReport。 |
| Cocos Creator 的 assets、settings 和 creator 版本信息 | 保留 UUID 和 .meta，检查首场景、设计分辨率、触控事件解绑、资源分包与原生插件。使用对应版本构建配置，分别验证 Web 和原生资源路径及加载顺序。 |

三端先用同一个小关卡验证输入、材质、物理、音频和存档。Web 导出用 HTTP 服务检查 WASM、压缩响应头和跨源隔离需求。Android 使用实际导出工程的 Gradle 任务，iOS 检查导出的 Xcode 工程、依赖与签名。若 Web 缺少某项能力，隔离平台调用并提供可验证的降级路径，向用户说明体验差异。

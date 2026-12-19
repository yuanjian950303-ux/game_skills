---
name: ai-game-dev
description: 开发、迭代和试玩 Web/H5、Android、iOS 等平台的 2D/3D 游戏。按项目选择游戏策划、数值平衡、关卡、美术资产、玩法实现、触控、性能、自动试玩和打包工作流。支持 Canvas、Phaser、Three.js、Unity、Godot、Cocos Creator 等。普通应用和游戏攻略无需调用。
---

# AI 跨平台游戏开发

本 Skill 负责选择 GitHub 上游入口、衔接项目目录和平台差异。开发前按路由表执行 `route.py read 前缀/名称`，阅读并应用返回的上游 SKILL.md 和当前任务需要的相对引用。仅列目录或校验版本不算使用。交付时简述实际采用的上游入口和应用结果。

按用户语言协作。先读目标项目指引、清单、锁文件、场景入口和构建脚本。以用户目标、现有引擎版本和交付形式选路。新建完整游戏从 `core/game-loop` 开始，专项修改直接进入对应阶段。只要求策划或评审时不改工程。

## 项目目录

新游戏默认保存到工作区的 `output/<项目名>/`，每个游戏独立一个目录。先确定工作区根目录，再进入项目开发。源码和资源留在项目内，交付文件放在项目的 `dist/`，截图和录像放在 `previews/`。打包源码时排除这两个目录。不要把游戏产物放进技能或上游目录。

续作优先定位已有项目并原地修改，不重复嵌套 output。用户指定的路径优先。同名非空目录不得覆盖。

## 交接与续作

先读已有进度并对照当前代码。开发节奏和阶段交接沿用所选上游工作流。

长任务、恢复或需要自动试玩时读 [上游进度与试玩](references/session.md)。优先用上游记录。跨会话只维护一处进度索引，短任务不建档。

## 调用原文

将 SKILL 设为本文件所在目录的绝对路径，保持工作目录在用户项目。每阶段先读一份最匹配的原文，只在缺少能力时补读。以下命令以完整新游戏为例。

```sh
python3 "$SKILL/scripts/route.py" read core/game-loop
```

按输出路径解析上游相对引用，仓库根路径引用以相应检出目录为准。不要把上游工程当用户工程。避免递归调用总路由。用 list core 查其他入口，read 缺库时按锁定提交自动从 GitHub 获取该库，执行上游脚本前用 check core 校验对应库。冲突时保留现场。上游无法使用时说明原因和实际采用的替代方案。详见 [来源和维护](references/sources.md)。

## 路由表

| 当前目标 | 优先读取 |
| --- | --- |
| 完整新游戏、持续试玩改进 | `core/game-loop`。一次性原型用 `core/prototype-fast`。未定引擎且选择影响交付时用 `godo/engine-guide` |
| 设计文档、快速策划、数值、关卡 | 按需选 `core/game-docs`、`studio/quick-design`、`studio/balance-check`、`core/level-design` |
| 具体玩法或系统 | 例如 `core/roguelike`、`core/card-game`、`core/game-feel`、`core/save-systems`、`core/input-systems`。通过 list core 找其他类型 |
| Web、Android、iOS 共用网页工程 | 先读 `web/web-game-foundations`，再按引擎选择 `web/phaser-2d-game` 或 `web/three-webgl-game`。仅在需要脚手架或移动打包时补充[本地模板](references/web-mobile.md) |
| Phaser 维护 | `core/phaser-core` 区分主版本。v4 按需 list phaser，例 `phaser/scenes`、`phaser/scale-and-responsive`。v3 不直接套 v4 API |
| Unity | 玩法用 `core/unity-csharp-scripting` 等。编辑器先 list unity，例如 `unity/unity-cli`。构建用 `core/unity-build-pipeline`，包体用 `core/unity-build-size` |
| Godot、Unreal、Cocos 等 | [本地引擎适配](references/engines.md) 加 list core，如 `core/godot-nodes-scenes`、`core/godot-export`、`core/unreal-packaging`。Cocos 沿用本地指引 |
| 美术、精灵、模型 | 网页 3D 模型 `web/web-3d-asset-pipeline`，美术方向 `studio/art-bible`，资产计划 `core/create-game-assets`，精灵接入 `web/sprite-pipeline`，生成与 DCC 工具按来源表选 |
| 试玩、性能、交付 | 浏览器实际输入 `core/web-game-playtest`，视觉验收 `web/game-playtest`，性能 `core/performance-optimization`，发布前检查 `studio/release-checklist` |

## 兼容与验收

- 上游作为专业参考。忽略其宿主工具权限、内嵌 shell、自动钩子、角色调度和无关配置。按当前环境适配，不自动安装插件、连接外部服务、传素材、消费额度或发布。运行附带脚本前检查其内容、依赖与副作用。
- 开发任务要实现并验证。以同一组动作映射触摸和键鼠，检查安全区、后台恢复、触摸取消、重开清理。用真实输入走通启动、关键操作、输赢或存档恢复，检查截图与日志并复测修复项。模板测试仅覆盖原样模板。
- 分平台报告实际产物、启动方式、操作、测试证据和限制。明确区分网页模拟、工程生成、构建成功和真机验证。签名使用用户已有安全配置。

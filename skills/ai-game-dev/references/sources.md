# 上游来源与兼容性

从 skills/ai-game-dev 加载时，上游默认缓存到 skills 的上级目录下的 .cache/upstream。独立解压时使用 ai-game-dev 同级的 upstream。已有同级 upstream 优先，软链接按真实路径解析。Git 稀疏检出保留所需目录及根文件。仓库名、提交和目录见 [锁文件](upstream.lock.json)。上游原文留在各自仓库，遵循各自许可。若将代码或素材拷入成品，另核对该文件的许可、NOTICE 和署名要求。

| 前缀 | 上游 | 使用条件 |
| --- | --- | --- |
| core | [GameDev Agent Skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) | Apache-2.0，主工作流、引擎与玩法。跳过上游 router |
| studio | [Claude Code Game Studios](https://github.com/Donchitos/Claude-Code-Game-Studios) | MIT，提取设计方法、检查表和产出格式。跳过 Claude 专用命令、模型、钩子和工作室初始化，缺 project.yaml 时用实际项目事实 |
| godo | [Godogen](https://github.com/htdt/godogen) | MIT，选引擎、截图与 godo/asset-gen。先确认生成工具与预算 |
| web | [OpenAI Game Studio](https://github.com/openai/plugins/tree/main/plugins/game-studio) | 仅本地查阅，所检目录未见独立 LICENSE。跳过总路由 |
| phaser | [Phaser](https://github.com/phaserjs/phaser/tree/master/skills) | MIT，v4 专题原文。若引用未检出的 src，以项目安装版本为准 |
| unity | [Unity 官方](https://github.com/Unity-Technologies/skills) | Unity Companion License，仅用于 Unity 相关项目，先查编辑器和 CLI 可用性 |
| rest | [Unity-Skills](https://github.com/Besty0728/Unity-Skills) | MIT，rest/unity-skills 仅适合已配置 UnitySkills REST 包的项目 |
| mcp | [Unity-MCP](https://github.com/IvanMurzak/Unity-MCP) | Apache-2.0，mcp/guide 是 README。已有连接时用其支持的工具，不同时驱动 REST |
| sprite | [sprite-gen](https://github.com/aldegad/sprite-gen) | Apache-2.0，sprite/sprite-gen 依赖具体提供商与本机工具，查脚本前置条件 |
| blender | [blender-skills](https://github.com/arjun988/blender-skills) | MIT，blender/asset-optimization 或 blender/export-pipeline。生成与导出需对应 Blender 环境 |
| scenario | [Scenario](https://github.com/scenario-labs/skills) | MIT，scenario/scenario-game-assets 或 scenario/scenario-sprite-animation。涉及服务时确认 MCP、数据范围与用量授权 |

## 维护

以下命令在安装目录或游戏工程均可执行。把 SKILL 设为封装目录的绝对路径。多库操作逐库处理，任一失败最终返回非零。

```sh
python3 "$SKILL/scripts/route.py" restore core web
python3 "$SKILL/scripts/route.py" check
python3 "$SKILL/scripts/route.py" list core
python3 "$SKILL/scripts/route.py" path core/game-loop
```

- restore 需要支持 sparse-checkout 的 Git，缺库才下载。已有同版本仓库校验后跳过，缺检出目录时仅扩展干净仓库。已有文件缺失或修改时保留现场，先核查本地改动。只安装部分库时用 check core web 等指定范围。
- check 检查提交、锁定目录中受版本控制的文件、入口的常规相对 Markdown 文件链接和锁文件列明的额外依赖。动态引用、外部服务、运行时兼容性仍需实测。read 和 path 仅校验指定入口。path 返回入口目录。
- 只在有更新需求时操作。先检查来源、授权、接口和版本差异，暂停并发维护。用下列第一行指定已核实的完整提交，按需替换库名。新版本在独立目录校验，入口减少时拒绝切换。成功后原子替换锁文件，原目录保留。复跑代表任务，失败时用第二行切回上次版本。只保留一个上次版本指针，再次回滚会切回刚离开的版本。更新后重新打包锁文件。

```sh
python3 "$SKILL/scripts/route.py" update core "$COMMIT_SHA"
python3 "$SKILL/scripts/route.py" rollback core
```

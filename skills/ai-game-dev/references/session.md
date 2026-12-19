# 续作、试玩与交接

已有项目沿用进度文件，找不到且需要跨会话时，在工程根使用 .game-dev/progress.md。只更新与当前任务相关的段落，保留用户原有记录。写入时机为首次可玩、关键选择变化、验证完成或中断。记录可定位的证据，避免包含密钥与个人信息。

- 目标与约束 — 操作、验收路径、平台、已定引擎与原因。
- 当前版本 — 提交或改动文件、启动命令、关键资源和存档兼容限制。
- 验证 — 最近可信版本、实际通过及未测平台、日志或截图位置、上游 journal 目录。
- 下一步 — 最先要复现的具体行为、预期结果及阻塞条件。

恢复时先核对当前代码、工作区变更和用户最新目标，再读取 journal 的 status。历史记录只作证据。若有新改动，重新验证再继续，不用旧快照覆盖工程。项目已经有进度系统时仅补缺失的信息。

## 直接用 Game Loop 和 Web Game Playtest

从游戏工程解析脚本绝对路径。首次执行先检查脚本内容和依赖。以下变量在同一 shell 中使用。

```sh
route_game() { python3 "$SKILL/scripts/route.py" "$@"; }
route_game check core
LOOP=$(route_game path core/game-loop)
QA=$(route_game path core/web-game-playtest)
```

多轮迭代优先读 "$LOOP/references/checkpoints.md"。按上游规则在持久、私有且不进入构建和版本库的位置选新的 JOURNAL 目录，记入进度索引。PYTHON 为 Python 3.10+ 解释器路径。仅首次 start，后续用 status。缺合适的解释器时保留上述简短记录即可。

```sh
"$PYTHON" "$LOOP/scripts/game_loop.py" start "$JOURNAL" --brief "$GOAL" --evidence "$BASELINE"
"$PYTHON" "$LOOP/scripts/game_loop.py" status "$JOURNAL"
```

浏览器游戏优先用现有测试。需要新用例时读 core/web-game-playtest 和 "$QA/references/browser-plans.md"。按实际选择器与输入编写 PLAN，覆盖操作前后、失败或替代路径和重开，保留全屏截图。每个视口使用新的 OUT 目录。以下命令从有 playwright 和 Chrome 的可信工具目录运行，使用实际本地 URL 及绝对路径。

```sh
node "$QA/scripts/playtest.mjs" "$URL" --channel chrome --plan "$PLAN" --out "$OUT"
```

Canvas 关卡优先复用上游 browser-plans.md 的 Canvas and touch 约定。若采用 expectState，先确认测试页提供只读的 window.render_game_to_text()，返回 JSON 字符串。仅在测试入口暴露适配器。画布出现不代表贴图已解码，先等可操作状态，断言稳定的阶段变化，避免精确帧号和移动坐标。多文件网页用本地 HTTP 服务，另测最终离线文件。

跑射类关卡至少复测一条从出生到结算的真实输入路径。检查平台分类与掉落重生位置一致、强化后仍能触发关键 Boss 招式、暂停冻结、失败续战和胜利重开。涉及移动加射击时用同时按下的输入测试，单独点击两个按钮无法验证多指控制。上游计划不支持条件分支或并发多指时，在工程测试中补充 Playwright 用例，保持游戏状态只读。

检查截图、状态与报错。仅对确认保留且对应本次运行的改动，在游戏工程运行下行。非网页任务省略 --web-report。模板 smoke.json 单独作证据，不传给 --web-report。丢弃改动和结束迭代按上游 checkpoints.md 执行。

```sh
"$PYTHON" "$LOOP/scripts/game_loop.py" keep "$JOURNAL" --change "$CHANGE" --evidence "$RESULT" --next "$NEXT" --web-report "$OUT/report.json"
```

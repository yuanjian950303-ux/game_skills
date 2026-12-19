# 裂谷突击 · 绯羽行动

单关三段，水电站、深潜机房、熔光港区。地图 21840，战斗和碰撞按 120 Hz 固定步长。点击开始后按方向或开火进入战斗。AD 左右，W 向上，S 下蹲，组合方向优先于自动瞄准。J 连射、空格/K 二段跳、Esc 暂停。Q 穿透、E 导弹、R 清弹并短暂无敌。守卫开盾后跳过横扫，远离垂直轰击。失败从本局最近检查点继续，刷新重置。

## 工程

用 Chrome 打开 index.html。game.js 负责游戏规则、手柄以外的输入、声效和前后景画布。src/world.js 是 Three.js 实时模型和透视场景。world.js 是离线构建结果。使用 Three.js 0.187.0 和 esbuild 在本目录执行以下命令重新打包：

    npm install --no-save three@0.187.0 esbuild
    npx esbuild src/world.js --bundle --minify --outfile=world.js
    python3 src/package.py

src/score.py 通过 NumPy、SciPy、FFmpeg 生成 assets/rush.mp3 与 siege.mp3。成品已含音轨，无需运行。原画在 assets/ace.png 与 port.png。相机位于游戏平面前 1180 单位，横向映射为世界坐标减 cam。WebGL2 不可用时降级为简化画面。

## 回归

用 /?test 和 .game-dev/playtest.json 执行基础检查。检查四个方向组合键与 J、二段跳、三招冷却、三段过关与死亡重试。真机性能和移动端音频策略仍需设备验证。

## 绯羽角色与音频升级

src/feather.js 使用单独的正交角色层，头部与躯干由侧面材质映射到曲面，腿部两段逆向运动学，马尾按多条变截面曲线生成。人物站立高度约 230，枪口位置由 game.js 的 muzzle 和 pose 共同决定。检查斜射时同时观察枪口、手和子弹。角色高度改变后，枪口、接触判定、道具拾取范围均有调整。

散射、护盾、超频、僚机、急救、穿甲、技能重置、时间减速共八种补给。暂停界面可以分别更改音乐和效果音增益。普通敌人增加俯冲、狙击、巡逻连射、迫击和投弹行为。更新后的本地音频渲染需 macOS 内置 DLS 乐器。源码根目录执行以下命令即可重制音乐和枪声音频，随后再次打包。

    xcrun clang -isysroot "$(xcrun --show-sdk-path)" src/orchestra.c -framework AudioToolbox -framework AudioUnit -o /tmp/rift-orchestra
    python3 src/score.py /tmp/rift-orchestra
    python3 src/package.py

同一打包命令也会刷新 local.js，供 file 协议下源码入口读取人物纹理和音效。不要手工编辑生成的 local.js 或 world.js。

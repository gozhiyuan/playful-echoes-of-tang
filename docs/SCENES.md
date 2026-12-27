# 场景作者手册
范例：src/books/tang/scenes/lushan.js（先读它，再读 src/engine/world.js 的"作者 API"、src/engine/nature.js 全部导出、src/engine/paint.js 的 paintMat/rawMat/TIMES）。
调试页：`node tools/shot.cjs "http://localhost:5173/tools/scene.html?s=<id>&v=<variant>&t=day&cam=x,y,z,tx,ty,tz" out.png --wait 100`；参数还有 at=点名(玩家跟随视角) paint=0(线稿世界) fill=blank:card actors=模型@点:动作 wx=天气 nav=1(检查每个点是否可达：除纯凝视点外必须全部 ok 且可达)。
```js
export default { id, times:{day:{TIMES 覆盖字段}}, timesFor:{po:{day:{...}}}, build(w, variant){...} }   // 坐标：米；x 右，z 南为正；角度 deg：0=面向 +z，90=面向 +x，180=面向 -z
```
要点
- 美术：青绿山水 + 淡彩 + 墨线。大面积留白与雾，前景有遮挡物（树枝/檐角/石），中景有主体，远景层叠山影。颜色取 N.PIG。避免空旷平地与均匀撒布：成组、疏密、引导视线。每个 point 都应该是一个"可截图的构图"。
- 几何尽量合并：N.merge([...parts]) + N.mesh()；重复物用 w.scatter 实例化。场景总 draw call ≤ 110，三角 ≤ 600k（手机要能跑）。静态小物合进一个 mesh。
- 碰撞：w.circle / w.box / w.bounds；台基楼梯桥用 w.deck。可玩区域半径 ≤ navR（默认80）。主通道宽≥3m，不要让玩家卡住。人物高1.7m，门洞高≥2.6m。
- 灯：w.lamp(x,y,z,半径,色,强度,仅夜晚) 可注册任意多个，自动取最近8个；灯笼/窗纸本体用 N.solidMat({emissive:.8}) 的合并 mesh。
- 动态：w.onUpdate((t,dt)=>{})。水/瀑布/雾团/天气用 nature 里现成的；可自行加新的，放在自己的场景文件或 arch.js 中。
- 场景可以导出 `w.amb=[{id,at:[x,y,z],r}]` 环境声；`w.api={...}` 给玩法模式用的接口（如巡逻路线、船）。
- 渲染管线在 sRGB 空间工作（ColorManagement 关闭）。不透明材质的 alpha 通道存放折痕线信息，别写透明进去；透明物用 paintMat({transparent:true}) 或 rawMat({transparent:true})。
# 玩法模式 src/books/tang/modes/<id>.js
`export default async function run(ctx){ ... return 'win' }`
ctx = { game, world, player:{pos,yaw,moving,lock(bool),actor,setPose}, ui, input(ui.input), audio:{sfx(id),music(id)}, tick(fn(dt,t))→取消函数, wait(ms)→Promise, bark(who,text,ms)（头顶/底部短句，不暂停）, hint(text), meter(0..1|null,label) }
模式运行期间引擎照常更新世界；需要接管镜头用 world.shot(pos,look,fov,k)，结束时 world.follow()。模式必须能在 1-4 分钟内结束、有失败宽容、可重试，手机可玩。
# 诗影 src/books/tang/cinema/<id>.js 见 docs/CINEMA.md
# 运行时补充（game.js 已实现，读 mode()/movePlayer()）
模式期间 player 可由引擎移动（A/D/W/S/摇杆），`player.lock(true)` 停用；镜头默认跟随。模式模块可 `export const persistent = true`（如 stillness：run 立即返回 {stop()}，效果常驻本章，读档会以 restore=true 重新调用）。game.speedK 可调玩家速度倍率。

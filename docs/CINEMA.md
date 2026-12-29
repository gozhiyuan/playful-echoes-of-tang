# 诗影（电影动画）作者手册
目标：YouTube 成片水准，1080p 24fps，无 UI；同一份代码在游戏里实时播放、独立回放、离线逐帧导出。**完全由 t 决定（确定性）**：update(t) 可跳转到任意时刻，不得依赖上一帧、Math.random（用 mulberry）、Date。
```js
import * as THREE from 'three'; import * as N from '../../../engine/nature.js'; import {G,paintMat,rawMat,mulberry} from '../../../engine/paint.js'; import {Stage} from '../../../engine/cinema.js';
export default { id:'c1_lushan', async create(S){ /* S: Stage 实例 */ ...; return { update(t){...} } } }
```
Stage 提供：S.scene S.camera（已含天空 S.sky、太阳 S.sun）、S.time(preset 或对象)=设时辰（可每帧调 S.mixTime(a,b,k) 渐变）、S.post.u（uFade 纸/黑淡入淡出：Vector4(r,g,b,强度) uDrunk uVig uLine uGrain uSat uCon）、S.dur、S.lines=[{i,text,en,start,end}]、S.cue(name)=秒、
S.actor(model,pose)->Promise<Actor>（actor.g 定位，S 会按 t 推进动作；换动作用 S.poseAt(actor,[[t,'pose'],...]) 声明式）、S.prop(id)、
S.text(str,{font:'brush'|'cursive'|'kai',size(屏高比例),vertical,color})->TextPlane（屏幕空间书法，.set({x,y(-1..1),reveal 0..1 墨迹书写进度,alpha,dissolve 0..1 化散})；reveal 逐字晕开）、S.text3D(str,{...,height 米})->世界空间书法面片、
S.titleCard()（默认在片头画面角落竖排题目+作者，自动）、S.subtitles（默认自动：诗句中文竖排或底部书法+英文小字，随 lines 淡入淡出；可 S.subtitles.mode='bottom'|'vertical'|'none' 并自绘）、
工具：S.ease.{inOut,out,in,linear}、S.seg(t,a,b)->0..1 夹紧、S.path([[t,x,y,z,tx,ty,tz,fov],...])->镜头轨迹（Catmull-Rom 平滑），S.camAt(track,t)。
可复用场景模块的函数（如 lushan 的峰与瀑布），但每部片都应有**游戏里没有的**想象力画面。角色近景可用，但注意模型是低模陶俑风，宜中远景、背影、剪影、手部道具特写。
预览：`node tools/shot.cjs "http://localhost:5173/tools/cine.html?id=c1_lushan&t=31" out.png --wait 100`；接触表：`node tools/sheet.cjs c1_lushan 12 out.png`（均匀取12帧拼图）。
音轨与时间轴：public/assets/audio/cine/<id>.json/.mp3（音频组产出；没有时 Stage 用 poems.js 自动生成临时时间轴）。
性能：手机实时能跑：≤120 draw call、≤400k 三角、单层全屏特效；体积感用面片与噪声，不做 raymarch 重循环。

## 短版、选择、静默字幕（V2）

- 剧情里放短版，影阁和导出放全片。剪辑表是 `src/books/tang/cinema/cuts.json`，改完跑 `python tools/audio/cine_cut.py <id>`，时间表和声音一次出。没进剪辑表的片子照放全片。
- `S.F` 是玩家的旗标，没有存档时是空的。读它之前想一遍“空的会拍成什么”：应当跟原来一样。
- `S.say(起, 止, 中, 英, { ink: 1 })` 上一句不出声的字，写在 `create` 里，用片内时间。白纸底子加 `ink: 1`。
- 片内时间小于 0 是片头，只有短版有。`frame(t)` 里先 `P?.at(t)`，再 `t = Math.max(0, t)`，别提早 `return`：片名、印章会没人去藏。
- `painted.js` 的 `duo()` 拍两个人对话，竖屏会自己收拢。`y` 从下往上数。
- 每部的分镜和小样怎么看，在 `docs/V2/FILMS.md`。

## 影片工作室与离线导出
- 影阁的四种讲法、离线渲染参数见 `docs/FILMS.md`。
- 看片：`MODE=trailer ASPECT=9:16 TS=1,4,9 node tools/sheet.cjs <id> 3 out.png`
- 新加一部：`cinema/<id>.js` + `poems.js`（`cine:'<id>'`）+ `tools/audio/cine.py` 的 `ALL`；讲解与预告要在 `scripts.js` 写一段，再跑 `explain.py <id>` 与 `explain.py --verse`，最后 `pinyin.py`、`manifest.py`。
- 声音：整片 −16 LUFS 左右，真峰值 ≤ −1 dB。

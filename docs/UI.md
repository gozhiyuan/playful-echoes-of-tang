# UI 契约（src/ui/*，DOM overlay，挂在 #ui；样式 src/ui/ui.css）
`import {UI} from '../ui/index.js'; const ui = new UI(root, bus, book)`。引擎调用：
- `await ui.title({hasSave, onSettings})` → 'new'|'continue'|'gallery'|'settings'（标题画面覆盖在实时3D背景上；gallery/settings 由 UI 自行打开并返回）
- `await ui.nameEntry()` → {name, body:'m'|'f'}（像在"修复日志"上签名）
- `await ui.say({who,name,text,expr,isPlayer,kind:'say'|'narr'|'think'})`  打字机；点击/空格/E 先补全后前进；text 可含 [[词|codexId]]（点开小注，不推进）；长按/按钮可快进；有回看记录
- `await ui.choose([{text,locked,lockText,heart}])` → index（数字键/点击/方向键+回车）
- `ui.endTalk()` 收起对话框
- `ui.toast(text, icon?)`；`ui.unlock({kind:'image'|'codex'|'poem'|'bond'|'heart'|'item'|'ending'|'cine', id, title, sub, delta})` 右侧/顶部优雅的解锁提示；image 用卡面小动画；队列化
- `ui.goal(text, distance?)` 当前目标；`ui.interact(label|null, key?)` 交互提示（手机上变成大按钮）
- `await ui.chapterCard({no,title,sub,battery})` 章节题卡
- `await ui.fade('black'|'paper'|'clear', ms)`；`ui.hud(bool)`；`ui.letterbox(bool)`
- `await ui.pickImage({title,hint,cards:[id]})` → cardId|null 补白选卡
- `ui.gaze(on)`；`ui.gazeProgress(0..1, label)`；入神取景框（毛笔画框）
- `ui.book(tab?)` 打开"行卷"（暂停）：意象图鉴 / 诗卷·诗影 / 人物·知己 / 史料（史/演/疑 印章）/ 我的诗 / 小说（调用 novel 模块）/ 支线与目标 / 设置（音量×3、文字速度、画质、镜头灵敏度、存档导入导出、回标题）
- `ui.cineOverlay({onSkip,onNext,onRate,onExport,replay,recording,unit})` / `ui.cineOverlayEnd()` 放片时的按钮，一直看得见（没动静时淡一些）：下一句 →、快放 F（一倍半、两倍，不变调）、跳过 Esc；录制时只有“作罢”。音轨和快慢在 engine/reel.js，影阁预览也用它
- `await ui.ending({id,title,text,stats})` 结局页 → 'novel'|'gallery'|'title'
- 触控：`ui.input` 对象 {move:{x,y}, look:{dx,dy}(引擎每帧读后清零), pinch, buttons:Set}；桌面键鼠也由 UI 的 input.js 统一：WASD/方向键移动，Shift跑，拖拽转镜头，滚轮缩放，E/空格交互，Q或按住右键=入神，Tab/B=行卷，Esc。左半屏虚拟摇杆，右半屏拖拽。`ui.input.on('interact'|'gaze'|'book'|'esc', cb)`。
bus 事件（引擎发）：'state' 状态变化。UI 通过 `bus.game` 读取 state（见下）与 `bus.game.actions`（playCine(id)、exportCine(id)、exportNovel('pdf'|'md'|'txt')、setSetting(k,v)、exportSave()、importSave(text)、toTitle(), paused）。
- `await ui.map({title?,save?})` 舆图（M）。地点见 books/tang/places.js（`ll` 经纬度或 `map` 0..1；`only` 外传用到才出现；`pages` 残页的典故 id，标记 `flag.x_pg_<地点>_<n>`）。选定后直接 `game.explore`；标题画面里返回 `{explore,opts}`
- `await ui.trialResult(rec)` → true 再来一次；`await ui.chapterEnd(chapter,state,nextId)` 章末一页（zhangmo.js，`game.fast` 时不出现）：舆图上这一章从白描洇成青绿、地名落印、墨线画到下一站，旁边是小结、“下一步”、往下走／画外走走。`nextId` 空着就是全书走完。“下一步”那句话写在 `books/<书>/next.js`
- 目标达成的印由 `ui.goal` 自己判断（同一章里旧目标的 `if` 不再成立）；闲笔的出现/了却记在 `state.sq`
- 典故：台词里出现 `[[词|id]]` 即收入（`game.meetCodex`），出处存 `state.cx[id]={ch,w,l,r}`；`ui.book('codex',{open:id})` 直接翻到那一条
- 阅读：Ctrl/长按 疾读，A 自动，S 跳过读过的（遇到没读过的句子、选择、诗影、关卡就停），C 看典故，H 回看。读过的句子存 localStorage `eot_read`，一次性提示存 `eot_tips`
- 续写：novel/sequel.js。收入的章节在 `state.sequel=[{title,text,ts,src}]`；claude.ai 作品需声明 `sample` 能力，没有就走复制提示词/贴回

## state（存档 JSON）
```js
{v:1, player:{name,body}, heart:{hao,qing,jing,shi废弃,qi}, bond:{libai,dufu,wangwei,xiaoman}, flags:{}, images:[id], poems:[id], codex:[id], items:{id:n}, cines:[id], endings:[id], myPoems:[{ch,title,lines:[4],with,score}], log:[{t:'novel'|'quote'|'illus'|'poem'|'chapter'|'choice',...}], chapter, scene, at:[x,z,yaw], node:null, playtime, met:[charId], settings:{...}, cats:n}
```
`nw:{images:[],poems:[],people:[],mine:[],roads:[],last:栏名}`：行卷里新得、还没点进那一栏看过的。得东西时 `game.fresh(栏, 编号)`；点进那一栏就清（`ui.sawNew`）。典故用自己的账 `cx[id]`：`s` 栏目翻过了，`r` 这条读过了。旧存档没有 `nw`，当作都看过。
endings/cines/images 图鉴另存一份跨周目的 meta（localStorage key `eot_meta`），存档 key `eot_save`。
book 对象（src/books/tang/index.js 导出）：{title, cast:{id:{name,model,portrait,bond?:true,bio}}, cards:{id:{name,cat,mood,ch,hidden,desc}}, poems, codex:{id:{title,type:'史'|'演'|'疑',text,src}}, items:{id:{name,desc}}, chapters:[...], endings:{id:{title,text,hint}}, cinema:{id:{title}}}

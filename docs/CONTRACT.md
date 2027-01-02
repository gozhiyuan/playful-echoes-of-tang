# 工程契约

技术：Vite + 原生 ES modules + three@0.180（WebGL2）。无框架。UI 用 DOM/CSS。中文界面。目标：桌面 + 手机浏览器（iPhone Safari / Android Chrome），30fps+。
引擎 `src/engine/*` 与"书"无关；内容 `src/books/tang/*`（另一本书 = `node tools/new_book.mjs <id>`，见 [NEW_BOOK.md](NEW_BOOK.md)）。资源在 `public/assets/*`，一律写 `A('…')`（`src/engine/asset.js`），不手写 `assets/…`：正式版文件名带哈希。禁止 eval/new Function、外链资源、alert/confirm/prompt。localStorage 需 try/catch。

截图：`npm run dev` 开着（不热更新，改完刷新），`node tools/shot.cjs "<url>" out.png [--w 1280 --h 720 --wait ms --eval "js"]`。几个人同时改时：只改自己名下的文件，开浏览器的命令前面加 `tools/slot.sh` 排队，用完必须关。

## 剧情 DSL（*.story 文本，由 engine/story.js 解析）
```
## node_id                      节点开始
// 注释
李白|smile: 台词                 说话人|表情（表情可省）。说话人用显示名；引擎用 cast 表映射
我: ...                         玩家说出口的话
: 旁白
> 内心独白
? 选项文字 {if 表达式} {need heart.qing>=3 "情 3"}     need=不满足时显示为锁定并给出提示；if=不满足时不显示
  缩进两格的选项体（可含任何语句，包括嵌套选项）
? 另一个选项 -> other_node       行尾 -> 直接跳转
@if 表达式 / @elif / @else / @end      表达式里 name 是玩家取的名字（v2）：@if name=='贾淳'，选项上写 {if name!='贾淳'}
-> node_id                      跳转（不返回）
@call node_id                   调用后返回
@命令 参数...
```
同一组相邻 `?` 构成一次选择，执行完选项体后继续往下。文本插值 `{name}` 玩家名、`{word}`=flag.xiaoman_word。`[[词]]` 或 `[[词|codexId]]` = 可点开的史料词条。
表达式：`flag.x` `flag.x=='人'` `bond.libai>=30` `heart.hao>=3` `item.charcoal` `image.yinhe` `cine.c1_lushan` `count.images>=28` `result`（上一个 duel/mode 的结果）、`&& || ! ( )`、数字、单引号字符串。未定义为 false/0。
命令：
`@set flag [值=true]` `@bond libai 5` `@heart hao 1` `@item 名id [n]`（负数移除）`@image cardId`（获得意象）`@codex id` `@poem id`（诗入诗卷）
`@cine id` 播动画｜`@duel id` 结果 result='win'|'lose'｜`@mode id` 玩法模式 result 由模式决定｜`@fill blankId` 打开补白选卡，结果写 flag.<blankId>=cardId 并在场景里画出来
`@move actor point [run]`（等待走到；后缀 `&` 不等待）`@warp actor point[+右,上,前] [face=谁]` `@wear actor 模型`（当场换一身，位置和手里的东西不动） `@face actor actor2|point[+右,上,前]` `@pose actor 动作` `@show actor` `@hide actor` `@player point`
`@cam actor|point [near|mid|wide|low|over]` `@cam free` `@fade black|paper|clear [ms]` `@wait ms` `@time day|dusk|night|dawn` `@weather none|snow|rain|petal|ash|leaves` `@music id|none` `@sfx id` `@shake`
`@paint point 半径 [ms]` 在某处晕开颜色｜`@paintall [ms]`｜`@unpaint [ms]`
`@chapter ch2` 时间一跳，进入下一章｜`@nameentry`｜`@ending end_guren`
`@novel 文本` 写进玩家的小说（第一人称"我"，散文笔法，每段60-180字，可含{name}、按分支写不同段落）｜`@quote 李白: 话` 记入小说的对话｜`@illus id` 在此处插图（id=动画id或当前画面 `shot`）
动作集：idle walk run sit lie drink talk bow point recite write play(弹琴) sleep cheer sad
表情集：normal smile laugh sad surprise drunk serious

## 章节定义 chapters/chN.js（与 chN.story 同名配套）
```js
// 剧本 chN.story 按同名自动懒加载，不用 import
export default { id:'ch1', no:'第一章', title:'银河', sub:'开元十三年 · 秋 · 庐山', scene:'lushan', variant:null, spawn:'start', time:'day', weather:'none', music:'lushan', battery:61, start:'ch1_start',
 paint:'blank'|'full',            // 开场世界是否未着色
 actors:[{id:'libai',name:'李白',model:'libai_young',at:'pool',pose:'sit',if:'!flag.x',talk:'ch1_libai',wander:0}],  // if 不满足时不在场；同一 id 可多条，取第一条满足者
 hotspots:[{id:'bridge',at:'gully',r:3,label:'断桥',node:'ch1_bridge',if:'!flag.gully',auto:false,once:false,pri:-.3}],   // pri 不写就按老规矩；提示一次只亮一个，热点跟能搭话的人站在同一点上，要写负数才压得过他
 gazes:[{image:'feiliu',at:'falls',y:12,if:'',range:70,node:'ch1_got_feiliu'}],  // 入神可捕捉的意象；node 可省；must:true＝故事等着这一眼，收过了也还能看
 goals:[{if:'!flag.met_libai',text:'顺着水声往上走',at:'pool'}, ...],   // 从上到下第一条满足者=当前主线目标，猫会带路
 sides:[{id,title,if:'出现条件',done:'完成条件',text:'说明',at:'point'}],
}
```
## 场景地点（剧情与场景共用；坐标由场景作者定，名字以此为准，可增不可删）
- **studio**: start desk book phone window lamp shelf door cat
- **lushan**: start tea(茶寮) granny woodcutter gully(断涧,补白 id=gully) gully_far shrine(废寺) pine(古松崖) deer pool(瀑布潭,李白) pool_b falls(瀑布,凝视点) censer(香炉峰,凝视) ledge(夜观石台) ledge_b cloud(云海) exit
- **changan**: start(坊门) xiaoman(灯摊) lantern(灯楼) tavern(酒肆) tavern_a tavern_b tavern_c bridge canal stage(胡旋台) temple(寺) wangwei(寺中) chaoheng market gate(金光门) garden(李白寓所花园) garden_b garden_c cellar(地窖口,po) cellar_a cellar_b cellar_c dufu(po) letter(取信处,po) peidi(po) drum(鼓楼) alley1 alley2 alley3 peony wall_e wall_w(隔墙两侧) charcoal(木炭) 
- **wangchuan**: start stream bridge bamboo(竹里馆) wangwei wangwei_b lake deep(深林) moss(青苔石) deer peidi1 peidi2 peidi3 woodcutter pine exit
- **songshan**: start gate hall(堂) table seat1 seat2 seat3 seat4 seat5 terrace(临河露台) terrace_b river(黄河,凝视) furnace(丹炉) horse grass1 grass2 grass3(诗稿) cliffpine shimen(石门) shimen_b shimen_c exit
- **gorge**: start(白帝城头) libai pier boatman boat ／ 行船后 night(夜泊滩) night_b night_c fire
- **caishi**: start hut(屋前) bed bedside yangbing xiaoman desk path river(江边矶石) river_b moon(凝视) snowpine banquet banquet_a..banquet_f(隐藏结局月下长桌)
## 角色模型 id（public/assets/models/）
player_m player_f libai_young libai_mid libai_old dufu dufu_old wangwei hezhizhang peidi chaoheng yuandanqiu cenxun liyangbing xiaoman_child xiaoman_adult huji boatman granny monk woodcutter soldier_tang soldier_rebel villager_m villager_f child ／ 动物 cat deer horse monkey crow crane
立绘 id 同上（public/assets/portraits/<id>_<expr>.webp）
## 模式 id：stealth_curfew stealth_ruin stillness echo_seek rapids
## 斗诗 id：tutorial hezhizhang wangwei libai finale ／ 可选：woodcutter huji peidi dufu
## 意象卡 id（境 tian天 shui水 shan山 mu木 ren人；情 hao豪 qing情 jing静 qi奇）
ch0 gudeng孤灯(ren,jing)
ch1 ziyan紫烟(shan,qi) feiliu飞流(shui,hao) yinhe银河(tian,qi) gusong古松(mu,jing) yunhai云海(shan,jing) bailu白鹿(mu,qi)* hujiu壶酒(ren,hao)
ch2 denghuo灯火(ren,qing) mingyue明月(tian,qing) mudan牡丹(mu,qing) jingui金龟(ren,hao) huxuan胡旋(ren,qi) gusheng鼓声(ren,hao) yingzi影子(ren,jing)*
ch3 kongshan空山(shan,jing) fanjing返景(tian,jing) qingtai青苔(mu,jing) qingquan清泉(shui,jing) qinsheng琴声(ren,qing)*
ch4 huanghe黄河(shui,hao) baifa白发(ren,qing) luori落日(tian,hao) qiufeng秋风(tian,qing) changjian长剑(ren,hao)*
ch5 chuncao春草(mu,qing) fenghuo烽火(tian,hao) jiashu家书(ren,qing) hanya寒鸦(mu,jing) luohua落花(mu,qing)*
ch6 caiyun彩云(tian,qi) qingzhou轻舟(shui,hao) yuansheng猿声(shan,qing) wanshan万山(shan,hao)
ch7 jiangyue江月(shui,qi) guyan孤雁(tian,qing) kongbei空杯(ren,jing) dapeng大鹏(tian,hao)*
（*=隐藏）
## 诗影 id（cinema）：c0_open(片头·入画) c1_lushan c2_yuexia c3_luzhai c4_jiangjinjiu c5_chunwang c6_baidi c7_wenyue
## 音乐 id：title studio lushan changan wangchuan songshan ruin gorge caishi duel ending ／ 每个 cinema 自带配乐+朗诵：audio/cine/<id>.mp3 + <id>.json


# 第二轮新增（round 2）

## 演出命令（engine/stage.js）
凡是台词/旁白里写到的动作，都要真的演出来：先动作，后台词；动作段不超过 6 秒，宁可一次一拍。
- `@act 人 动作 [秒] [hold] [at=位置] [&]` 演一个动作。一次性动作等做完，循环动作演 N 秒，然后回到基本姿势；`hold` 停在末帧（之后用 `@rest 人` 放开）；`&` 不等待（可以边说话边做）。`me` = 玩家。
- `@goto 人 位置 [run] [face=位置] [d=米] [now] [&]` 走到某处/某人跟前（目标是人时默认停在 1.15m 外并面向他）；`now` = 直接放到那儿（可带高度，如站上凳子）。
  （`@goto 人 某处+偏移 now` 摆得很近的两个人，镜头不会再把他们拨开；到节点结束为止）
- `@prop 名 at 位置 [model=模型] [scale=] [rot=度] [float]` 放道具（画片还可以写 `lean=往右斜几度 grip=握在几成高`，长东西别挡脸）；`@prop 名 to 位置 [毫秒] [arc=抛高] [&]` 移动/抛/递（目标是手就落进手里）；`@prop 名 off` 收走。道具模型：public/assets/models/prop_<id>.glb 或 books/tang/props.js 的程序化模型。
- `@bark 人 话`（`@bark - 话` 不写名字）：浮一句，不停下来等，人能接着走。放在段落末尾。章节里的 `calls` 是同一种字，走到哪儿响到哪儿，见 `src/engine/calls.js`
- `@hand 人 位置|none [L|LR] [h=离地米] [r=东西半径] [near=站多远] [rub=来回抹的半幅，米] [stay] [毫秒] [&]` 手真的放到那样东西上：太远先走过去，低就蹲下，够不着探身。位置写法同 `@prop`，也可以是人身上：`人/R` `人/L` 手、`人/B` 肩背（自己的就是怀里）、`人/H` 脸、`人/F` 脚。叠在 `@act`、坐姿上都行；一直搁着，到 `none`、走开或这一段演完，写了毫秒就到时收回。搁着手时 `@cam 人 hands` 拍的就是那只手。`node tools/act_check.mjs [章]` 列出“说了没演”的线索。
- `@clasp 甲 乙 [match] [by=火的点位] [毫秒]` 甲拉过乙的手，握住，带着翻成掌心朝上；`match` 是两只手掌竖起来贴在一起比大小，再拿开；`@clasp 甲 乙 none` 放手。两个人离 1.3 米以内、手里都空着才行。自动用靠镜头那一侧的手，先摆 `@cam 甲~乙 palm`（只看两双手）。
- `@ride 人 马 up` 一步一步上马：走到镫边、扶鞍、踩镫、跨腿、落座，约四秒（src/engine/mount.js）。不写 `up` 是直接坐上，开场摆人用。跳过、自动测试、看不见时也直接坐上。
- `@pat 甲 乙 [几下=2]` 拍背：手一下一下离开再落下，后一下比前一下轻。
- `@pass 东西 甲 乙`、`@prop 东西 to 人/R`：远了会自己挪近，两只手对到同一处，接稳了递的人才松手；`@prop 东西 to 点位` 够得着桌面就用手搁过去。不用再另写 `@act … give/take`，也不用自己摆手（见 src/engine/hands.js）。
- 站着写字、吹笛、扫地：`@act 人 write at=墙边的点` 自动用 `write_wall`（举手往墙上写）；左手拿着本子用 `write_stand`；都没有才跪着写。站着吹笛 `flute_stand`，拿扫帚 `sweep`。怎么把一段话排成戏见 [V2/STAGING.md](V2/STAGING.md)
- `@hand 马 位置|none [chew] [毫秒] [&]` 牲口没有手，就伸嘴：脖子带着头够过去，嘴唇碰到那样东西；`chew` 含着嚼。例：`@hand horse libai/L chew stay`。
- `@pass 道具 甲 乙 [model=]` 递东西：甲伸手，乙伸手接，东西真的换手，演完再说话。
- `@hold 人 道具|none` 长期拿着。`@look 人 位置|none` 只转头看。`@emote 人 ！|？|…|♪|怒|汗|笑|泪` 头顶一笔墨；`@emote 人 闭眼` / `睁眼` / `冷眼`（不笑）/ `泪眼` / `笑眼` 只动眼皮（坐着睡着用）。
- `@act … hold=.4` 停在动作 40% 处不动，直到 `@rest 人`。`@tremble 人 [幅度=.05]|none` 手发抖（叠在动作上）。`@cam 甲~乙 hands|near|mid` 侧面拍两人之间，甲总在画左（递东西、递杯子都用它）。末尾加 `cut` 直接切过去。`@api 名 [参数] [&]` 调场景的 `w.api.名(game, …参数)`（如 ch6 的 `board`/`shove 米 毫秒`/`ashore`）。
- 章节定义可写常驻道具 `props:[{id,at,if,model,scale,rot}]`：按条件自动摆/收，读档重进也在（剧情里可照常用 `@prop 名 …` 动它，条件变了会收走）。
- `@fx splash|drip|dust|spark|petal|ink|breath|snow|leaf|gold 位置 [倍数]`
- 镜头新增：`@cam 人 close|hands|side|back|full`（原有 near mid wide low over）。
- 剧本只说看谁、多近；挡没挡、压没压着台词框和大像、两个人装不装得下，由 `src/engine/shots.js` 挑。挑不出能看见的双人镜头，就改成一人一个近景，谁开口拍谁。竖屏的 `甲~乙` 多半是从乙肩后看甲。
- 同一个机位撑过三句台词（或四句旁白）还没有新的 `@cam`，引擎接着排：两个人、听的人、说话的人，轮着来。真要一直盯着，末尾写 `hold`：`@cam 李白 close hold`。
- 说话的人摆着大像时：三维的头不超过画面高一成半（视角自动放宽，`close` 当 `near` 拍），镜头也不许单给听的人——单给了，引擎会改成两个人都在。要拍听的人什么脸色，把 `@cam` 放在旁白那句前面，或者写 `hold`。
- 场景定点机位（`w.shots`）照用，但说话的人叫东西挡住时会让位给上面的规矩。查全书机位：`npm run test:shots`；看某一章：`node tools/test/shots.mjs ch6 --port --v`（`--dull` 列同一个机位撑太久的地方）。
- 机位拍的是写在墙上、门上的一首诗：在 `w.shots` 第五项写上字占的地方 `[[左,上,z],[右,下,z],一竖行几个字]`（第四项写 0，样板见 `zhuang/scene.js` 的 `door near`）。字要在一块竖直的平面上；写在门上的，按门关着的时候量。手机电脑都一样：先拉开、再挪，竖着张到 `FOVMAX`（82 度）还不够就直直往后退，最多 1.5 米，整首让到对话框上头；退的路上有墙、树、人，或者退了以后一个字不到 24 像素，就照原机位（不用退的时候不管字多小）。大像只有真盖住字才收，别处照留。
- 玩法自己摆机位的，先 `w.shot(…)`，再 `setPage(w, box, area)`（`engine/shots.js`，样板见 `zhuang/ti.js`）；次序不能反，`w.shot` 会把上一回的清掉。`area()` 每帧都要问一次，写轻一点；返回屏幕上能放字的 `[上沿, 下沿]`，单位是 CSS 像素，从屏幕顶上往下数；哪个不给就用默认的（黑边以下、对话框以上）。屏幕、刘海、框高变了自己重算。
- **位置写法**：点名 `pool` ｜ 人物 `libai` ｜ 道具名 ｜ 两者之间 `a~b:0.3` ｜ 加偏移 `点+右,上,前`（米，以该点/人物朝向为准；默认贴地，写 `点+0,.02,.1,y` 则保持该点自己的高度，水面/桌面用）｜ 手 `libai/R` `me/L`，背 `libai/B`。
- 说话时引擎已自动配手势：表情 laugh/sad/surprise/drunk（serious 只变脸）、句首“不/好”、感叹号会触发相应动作，听的人偶尔点头。
- `node tools/act.cjs out.png <ch> <node> <玩家位置点> 1,2,3… "s.flags.x=true"` 播放一个节点并按秒截图。

动作集（动画由角色组制作；缺的会自动用相近动作顶上，剧情可以直接写）：
一次性：bow bow_deep reach(跪在边上俯身伸手捞，约2.4s，1.3s处够到) pickup(弯腰拾起1.6) give(双手递出1.4，.5处递到) take(接1.3) throw(抛1.3，.6出手) hug(拥抱2.6) pat(拍肩/摸头1.8) nod shake wave toast(举杯敬1.8) stumble startle cough wipe(抹泪2.4) scold(指着数落1.8) beckon(招手) draw(拔剑1.8) knock(叩门2) push(推门2) dust(拍灰) standup sitdown fall
循环：idle walk run sit talk talk2 talk3 drink write play recite cheer sad laugh kneel pointup(指天) wade(涉水) row(划船) clap think dance(胡旋) swordform(舞剑) crouch(蹲伏) climb(攀) carry(抱物站) carry_walk angry shiver(发抖) warm(烤火) fish(垂钓)；坐姿自动选 _sit 变体（talk_sit laugh_sit nod_sit toast_sit cough_sit …）

## 关卡 trials（books/tang/trials.js）
`id:{title, place, scene, variant, at, time, weather, desc, stars:['一星条件','二星','三星'], unit:'秒', low:true, ch:'ch1'}`；id 与 modes/<id>.js 同名。模式函数 `export default async (ctx, id, restore)` 返回 `{result:'win'|'lose', stars:0..3, score:Number, detail:[['用时','42秒'],…]}`。引擎负责记录最好成绩（meta.trials[id]={stars,best,n}）并调用 `ui.trialResult(rec)`：rec={id,title,stars,score,detail,isBest,first,prev,result,replay}，Promise 返回 true=再来一次（只在 replay 时有效）。主线中失败也必须能继续剧情。单开一关：`game.explore(def,{trial:id})`。

## 漫游与外传
`game.explore(def,{trial})`：def 是“章节形状”的对象 `{id,title,sub,no,scene,variant,spawn,time,weather,music,story,start,actors,hotspots,gazes,goals,sides,flags}`。在主线之外另开临时状态（state._x=true，不写主线存档）；`game.leaveExplore()` 回到主线，所得意象/史料/诗、`x_` 开头的 flag 并回去，@novel 段落以 `{t:'side',id,title,sub,log}` 进主线 log。story 结尾用 `@set x_<id>_done true` 标记完成。没有 story 就不写 start。
- `books/tang/places.js`：舆图地点。`id:{name, old:'古称', now:'今地', map:[x,y], blurb, unlock:'expr', scenes:[{id,label,scene,variant,time,weather,music,spawn,unlock,…其余章节字段}]}`
- `books/tang/encounters/<id>/index.js`（自动登记）：`{id, title, poet, year, place:'places id', unlock, blurb, def:{…explore 的 def}, cast:{}, codex:{}, poems:{}, cards:{}, items:{}, props:{}, trials:{}, modes:{}}`

### 外传包的补充约定（encounters）
- 包还可以带：`models:{…}`（文档用）、`card`（舆图上的小图）、`cinema:{x_id:{title,poem}}` + `films:{x_id:()=>import('./film.js')}`（自己的诗影，剧情里 `@cine x_id`）。
- `def.look:'v2'`：场景还是旧的外传（推敲、江雪、夜雨寄北），对话框和大像也用新的（`ui.fresh()`）。带 `def.v2` 的不用写。
- `def.setup(w, game)`：场景建好、人物进场之前调用一次，可 `w.point(名,x,z,朝向,y?)` 加点、`w.add(mesh)` 加布景、`w.onUpdate((t,dt)=>{})`、`w.lamp(…)`、`w.circle/box(…)`。`def.models:['liuzongyuan',…]` 预加载。
- `encounters/_kit.js`：`addPoints` `onFlags`（每次 @set 之后同步布景）`doorLeaves`（能推开的门）`birds`（惊鸟）`swingBar`（力道盘）`polyline` `sounds`（现合成的狗叫、滴水），并转出 modes/_fx.js 的全部小工具。
- `@leave` 结束外传回到主线（主线里写了无效）。`@ride 人 坐骑|none [鞍高]` 骑上去/下来；坐骑可以照常 `@goto`，人跟着走。
- `ui/cardart.js` 的 `addArt({卡id(b){…}})`：给自己的意象卡画图；不画就用默认画法。
- `game.auto=true` 是自动试玩标记（tools/play_pack.cjs 会设）：玩法模式里见到它就自己打完，方便测试。
- 检查：`node tools/check_pack.mjs [id]`（静态）；`tools/slot.sh node tools/play_pack.cjs <id> [--fast] [--pick 0,1]`（真跑一遍，出巡片，并核对主线存档没被动过）。

## 存档
旧存档（localStorage `eot_save` / `eot_meta`，v:1）必须继续可用，字段只加不改。

| 键 | 什么时候写 | 管什么 |
| --- | --- | --- |
| `eot_save` | 一段戏演完、走路每 25 秒、切到后台、换章、结局 | 主线。外传里的收获也并在这里 |
| `eot_mid` | 每句话之前；小游戏、斗诗、作诗、影片开始之前 | 这一段戏演到哪儿：开头的节点、走过的步数、一路的选择，加上与存档不同的那些字段 |
| `eot_side` | 外传里，时机同 `eot_save` | 外传里的那份临时状态。漫游和闯关不记 |

“续卷”的次序：有 `eot_side` 就回到外传里；有 `eot_mid` 就照存档进场，把这段戏前面的动作无声地快走一遍（`redo`），走到那一步换上当时的状态（`land`），从那一句接着说。两份记录都带着所接存档的指纹，`eot_mid` 还带着剧本的指纹；存档换过、剧本改过、读坏了，就当没有，从 `eot_save` 接。

- 小游戏玩到一半不记，回来从这个小游戏的开头玩。
- `@api` 的函数在 `g.fast` 时要立刻摆到最后的样子。做不到、非要真跑起来的，在函数上写 `live = 1`（例：`gorge_eras.js` 的 `fogboat`）。

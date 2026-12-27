# 工程契约

技术：Vite + 原生 ES modules + three@0.180（WebGL2）。无框架。UI 用 DOM/CSS。中文界面。目标：桌面 + 手机浏览器（iPhone Safari / Android Chrome），30fps+。
引擎 `src/engine/*` 与"书"无关；内容 `src/books/tang/*`（未来的书 = 新建 books/xxx/）。资源 `public/assets/*`，用相对路径 `assets/...` fetch（部署在子路径）。禁止 eval/new Function、外链资源、alert/confirm/prompt。localStorage 需 try/catch。

**并行纪律**：只改自己名下的文件。需要别人改动时写进最终报告。机器只有4核、无GPU：一次只开一个 headless 浏览器，用完必须 close；不要开超过2个并发进程。临时文件放 scratchpad。共享 dev server 在 http://localhost:5173（已关 HMR；若没起来：`cd /home/user/echoes-of-tang && npx vite --port 5173 &`）。截图工具：`node tools/shot.cjs "<url>" out.png [--w 1280 --h 720 --wait ms --eval "js"]`。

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
@if 表达式 / @elif / @else / @end
-> node_id                      跳转（不返回）
@call node_id                   调用后返回
@命令 参数...
```
同一组相邻 `?` 构成一次选择，执行完选项体后继续往下。文本插值 `{name}` 玩家名、`{word}`=flag.xiaoman_word。`[[词]]` 或 `[[词|codexId]]` = 可点开的史料词条。
表达式：`flag.x` `flag.x=='人'` `bond.libai>=30` `heart.hao>=3` `item.charcoal` `image.yinhe` `cine.c1_lushan` `count.images>=28` `result`（上一个 duel/mode 的结果）、`&& || ! ( )`、数字、单引号字符串。未定义为 false/0。
命令：
`@set flag [值=true]` `@bond libai 5` `@heart hao 1` `@item 名id [n]`（负数移除）`@image cardId`（获得意象）`@codex id` `@poem id`（诗入诗卷）
`@cine id` 播动画｜`@duel id` 结果 result='win'|'lose'｜`@mode id` 玩法模式 result 由模式决定｜`@fill blankId` 打开补白选卡，结果写 flag.<blankId>=cardId 并在场景里画出来
`@move actor point [run]`（等待走到；后缀 `&` 不等待）`@warp actor point` `@face actor actor2|point` `@pose actor 动作` `@show actor` `@hide actor` `@player point`
`@cam actor|point [near|mid|wide|low|over]` `@cam free` `@fade black|paper|clear [ms]` `@wait ms` `@time day|dusk|night|dawn` `@weather none|snow|rain|petal|ash|leaves` `@music id|none` `@sfx id` `@shake`
`@paint point 半径 [ms]` 在某处晕开颜色｜`@paintall [ms]`｜`@unpaint [ms]`
`@chapter ch2` 时间一跳，进入下一章｜`@nameentry`｜`@ending end_guren`
`@novel 文本` 写进玩家的小说（第一人称"我"，散文笔法，每段60-180字，可含{name}、按分支写不同段落）｜`@quote 李白: 话` 记入小说的对话｜`@illus id` 在此处插图（id=动画id或当前画面 `shot`）
动作集：idle walk run sit lie drink talk bow point recite write play(弹琴) sleep cheer sad
表情集：normal smile laugh sad surprise drunk serious

## 章节定义 chapters/chN.js（与 chN.story 同名配套）
```js
import story from './ch1.story?raw';
export default { id:'ch1', no:'第一章', title:'银河', sub:'开元十三年 · 秋 · 庐山', scene:'lushan', variant:null, spawn:'start', time:'day', weather:'none', music:'lushan', battery:61, story, start:'ch1_start',
 paint:'blank'|'full',            // 开场世界是否未着色
 actors:[{id:'libai',name:'李白',model:'libai_young',at:'pool',pose:'sit',if:'!flag.x',talk:'ch1_libai',wander:0}],  // if 不满足时不在场；同一 id 可多条，取第一条满足者
 hotspots:[{id:'bridge',at:'gully',r:3,label:'断桥',node:'ch1_bridge',if:'!flag.gully',auto:false,once:false}],
 gazes:[{image:'feiliu',at:'falls',y:12,if:'',range:70,node:'ch1_got_feiliu'}],  // 入神可捕捉的意象；node 可省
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

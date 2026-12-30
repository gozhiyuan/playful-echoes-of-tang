# 一段话怎么演出来

先列出还在“站着说”的段落，再一场一场看、一场一场改：

```bash
node tools/sparse.mjs 60                    # 话多动作少的段落，最闷的排前面
# 逐句截图：从某一段开始放，每句话拍一张，拼成一张图
ERA=743 HOUR=5 TIME=dusk BODY=m NODE_PATH=/opt/node22/lib/node_modules \
  node tools/node_look.cjs 出.jpg ch2 ch2_he_sit seat "c2_free" 24 100
  SKIP=1 FROM=19 node tools/node_look.cjs …     # 跳过小玩法接着演；从第 19 句拍起（一趟只有九十来秒，长段落分两趟看）；选项可以写序号（012）或写字（没有,看他的鞋）
#      章 段落 玩家站的点位 旗子(逗号隔开，可写 a=b) 最多几句 每次选第几项(一位一次)
node tools/act_check.mjs ch2                # 词里写了动作、台上没动的
```
- 端口用 `URL=http://localhost:5190`（默认）。人不在画面里，多半是 `ERA`、`HOUR` 或旗子没给对：看 `chN_v2.js` 里那个人的 `if:`。
- `TIME` 不写就是黎明。

## 原则
1. 词里说到的动作、东西、声音，画面里都得有。先动，后说。一拍不超过 6 秒。
2. 动作出自这个人、这件事，不是每句挥一下手。听的人也在场：点头、转头、停下手里的活。
3. 手里有活最好：酿酒的在滤酒，补衣裳的在补。话说到要紧处，手停了，这就是戏。
4. 安静的段落可以不动。一处停顿、一个转头，胜过三个手势。不必让数字好看。
5. 一段话超过六句，镜头至少换一次：两人 → 说话的人近 → 听的人 → 手里的东西。
6. 不改诗文，不改史料。旁白和画面对不上时，能补画面就补画面，补不了才改旁白。

## 常用写法（全表见 docs/CONTRACT.md）
```
@goto huji hz+-1.3,0,1.3 face=hezhizhang &   偏移是照那个点的朝向算的：左右,高,前后（前是正）
@act 人 动作 [秒] [at=看谁] [hold=.45] &      坐着的人用带 _sit 的动作；@rest 人 放下
@hand 人 人/H 2200 &                         手到自己嘴边；人/B 怀里；也可以是道具名、点位+偏移
@prop 名 at 人/R model=turtle                 东西在手里；@prop 名 to 点位+0,.42,.9 260 arc=.08 放到桌上
@prop 名 to 别人/R 300                        递过去；@prop 名 off 收起。每样东西用完要收
@look 人 me / @look 人 none    @emote 人 ！    @wait 500    @sfx tap
@cam 人 near|mid|hands    @cam 甲~乙 near|mid  @cam 点位 wide|near（场景里自己定的机位）
@pose 人 sit|idle|write…                      长久的姿势；走动以前先 idle，走回来再 sit
```
- `take`/`give` 这类一次性的动作要放完才接下一个，不然后一个会被冲掉（中间 `@wait 700`）。
- 送完东西的人让她走开，不然下一个镜头里挡在前头。
- 站着的人写字分三种，引擎自己挑：`@act 人 write 2 at=墙边的点` 举手往墙上写（人离墙半米）；左手里有本子就捧着写；都没有才跪下去写。站着吹笛用 `flute_stand`。
- `@goto 人 … &` 之后马上给同一个人 `@act`，走路会被打断，人停在半道。要么不加 `&`，要么先让别人动。
- 新道具写在 `src/books/tang/props.js`，并在 `chN_v2.js` 的 `items: [...]` 里登记；新点位要在 `points: [...]` 和对应的 `scrolls/*.js` 里都登记。

## 改完
`node tools/test/run.mjs 剧本`（几秒）；`node tools/test/shots.mjs ch2 --land --seeds=1 --secs=20 --hard`（半分钟，不许有“不许有”）；再跑一遍 `node_look`，自己看图。

## 大像的神情

- `李白|serious: …` 这样写；可用的看 `public/assets/art/face/<人>_*.webp`，没有的会退回 `normal`。
- **李白的 `normal` 是带笑的**（三个年纪都是），贺知章、卫八、裴迪也是。说正经话、难过的话、念悲的诗，一定要标 `|serious` 或 `|sad`（卫八没有 sad，贺知章没有 serious），不然就是笑着说伤心事。`libai_old` 的 `sad` 是掉泪，少用。
- `serious` 是收住笑、眉头略沉，身体不另做动作；要冷眼瞪人用 `@emote 人 冷眼`。

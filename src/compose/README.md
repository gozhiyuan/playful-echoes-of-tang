# 作诗

选几样亲眼见过的东西，说一件还放不下的事，一句一句写，换一两个字，题名，给诗人看。全部离线，不调用大模型。

## 接口

```js
import { compose } from './compose/index.js';
const r = await compose(root, { occasion: 'c6', images: state.images, poet: 'libai', word: flags.leave_word, game, onFx, restore, onDraft });
```

| 参数 | 说明 |
|---|---|
| `root` | 要铺满的容器（有定位、有尺寸） |
| `occasion` | 场合，见 `occasions.js` |
| `images` | 玩家见过的意象 id。本场合没有写过诗句的会略过；不足三样时补上这个场合 `always` 里写的 |
| `heart` | 可省。给了就跳过“哪一件还在心里” |
| `poet` | `libai` `dufu` `wangwei`，只影响评语的口气和偏好 |
| `game` | 可省。读玩家名字、`book.cards` 的意象名、`flags`（决定个别句子出不出现）、`audio` |
| `word` | 可省。玩家刻过的字，用在“一字／旧字”开头的句子里 |
| `onFx(fx, meta)` | 画面要跟着变。`fx`：`boat` light/lone/late/still/full，`speed` 0–2，`tone` 名字，`tint` 颜色，`sat` 饱和度，`mist` `moon` `wave` `lamp` 0–1，`birds` 只数。`meta.preview` 是悬停预览 |
| `onDraft(d)` `restore` | 草稿；把 `d` 或结果里的 `draft` 传回 `restore` 就能接着写 |

返回 `{ lines, title, heart, images, swaps, critique, sign, when, occasion, by: 'player', draft }`；玩家选“今晚不写”时返回 `null`。
`images` 是真正写进诗里的那几样。`by: 'player'` 用来和历史原诗分开存放、分开显示。

单独用评语：`critique(poem, 'dufu', 上一稿四句?, turn?)` → `{ say, notes, best, doubt, about }`。

样式全在 `compose.css`，选择器都在 `.cmp` 里，内部类名一律 `c-` 开头（游戏全局有 `.bar .act .opt .slip`，不加前缀会互相打架）。

试写：起开发服务器，打开 `/tools/compose_demo.html`，可加 `?occ=ch4可加 `?poet=dufupoet=dufu&images=caiyun,shezhi,dashu&word=等`。

## 给别的章节加内容

1. 照 `c6/` 建一个文件夹：`index.js`（意象、心意的问法、诗题、`always`、`words`、`env`）、`voice.js`（这时候他怎么说话）、`rel.js`（两样意象放在一起的一句话，键按字母序）、每种心意一个文件。
2. 在 `occasions.js` 里登记。
3. `node tools/compose_check.mjs 20 --occ ch4`（一次查一个场合），改到 0 错，再把印出来的二十首读一遍。读比查要紧。
4. 有新字就跑 `tools/fonts.py`。输出里“源字体缺”的字手写体没有，诗句里别用。

### 场合自己的字和口气

引擎里不写任何一处地方的话。界面字放在场合的 `words` 里，缺的用底子：`images`（两句）、`heart`（两句）、`skip`、`look`、`lead`（四句）。

`voice.js` 盖在 `critique.js` 的底子上，只在评诗的人就是本场合的 `poet` 时才用。同一个人，年纪、处境不同，写成不同的文件：李白有四个（二十五、四十三、五十九、六十二岁），杜甫有两个。

- `best`：夸最好的一句，按口气分 `q` 奇 `j` 谐 `h` 含蓄 `s` 实 `z` 直，`''` 兜底
- `weak` `fine` `out` `near` `twice`：可再推敲、没有可改、出韵、借邻韵、字用了两回
- `again` `same`：第二次给他看，改了、没改
- `end`：收尾，按心意分，每种至少六句
- `grab`：李白抢末句；`hand: true`：杜甫动笔，在那个字旁边写个小字；`brief: true`：王维多半只说两句
- 可用的记号：`{l}` 那一句，`{c}` 那个字，`{d}` 建议换的字，`{e}` 换完的整句，`{a}` `{b}` 改前改后的字，`{i}` 第几句

每一类话都按次序轮着说，说完一轮才重来，记在浏览器的 `eot_verse_turns` 里，不进存档。
玩家不一定经历过的事，别写进评语。

### 诗核的写法

一个诗核是一个四句的念头，不是四格随便填的空。

```
== qing1 轻 平 尤 | 顺水那一下，愁没赶上船
: 前两句都在往前跑，第三句停下来跟自己说话，末句把愁留在岸上。
起
轻舟一[放]不能收 #qingzhou *22 @day
 放 手一松，它就不归你管了。 | b=light s=1.6
 掷 像下注。够狠，可太使劲，反倒不轻。 | b=light s=2 w=.7
 ! 李白看到这句单说的话
 ? 这句的毛病
转
[若]问此身何所有 ^有
 : 这一句在四句里做了什么（转、合必写）
合
半江风[色]半江鸥 <有
```

- `== 编号 心意 平起|仄起 韵部 | 名字`
- `[字]` 可推敲；`#` 意象；`*` 具体程度与新鲜程度，各 1–3；`@` 时辰，后句不能比前句早；`&` 口气
- `^` 转句的标签，`<` 合句接得上哪几个标签；`>` 前文要先出现其中一个字；`?` 要有某段经历
- 候选后面：`b` 船 `s` 快慢 `t` 色调 `m` 雾 `d` 鸟 `n` 月 `w` 浪 `l` 灯

候选不够三句时，会把玩家见过、但没圈的意象拿来补，句下注一行小字“又想起……”。

## 评语是约略的

七个方面（意象表达 25、情思连贯 20、意象关系 15、推进结构 15、用字 10、音韵 10、新意 5）只是把诗核里写好的判断和几条声律规则加在一起，约略到“几成”，不是权威评判，界面上也这么写着。
声律按平水韵近体的主要位置查，拗的、借邻韵的照样能写，只标出来。诗人的偏好也只是倾向：李白爱奇想，杜甫看结构，王维喜欢少说。评语是演绎，不是他们说过的话。

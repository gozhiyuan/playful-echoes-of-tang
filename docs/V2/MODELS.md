# 人物模型怎么来的，怎么改

身子、衣褶、手指骨架来自用户提供的 Silk 3.2 包（`Echoes-Silk32-1.zip`、`-2.zip`，不进仓库，留在用户手里）。脸、头发、帽子、衣色、表情在这里照立绘重做，工具在 `tools/models3d/silk/`。

| 步骤 | 文件 | 做什么 |
|---|---|---|
| 1 | `faces.py 输出目录 [已有图目录]` | 照 `public/assets/art/face/<人>_normal.webp` 出正面脸的画图任务，神情写在 `MOOD` 里。交给 `tools/art/gen.py` 画 |
| 2 | `cast.py` | 菜谱：每个人用哪副身子、哪张脸、什么帽子发式胡子、衣色、胖瘦、小孩身高。改人先改这里 |
| 3 | `forge.py 名字… --lo` | 认出正面脸的五官，脸皮贴上去，头骨、鼻子、下巴照着推；头发帽子胡子重做；减面 |
| 4 | `mimic.py`（forge 里调） | 六个表情：Blink Smile Concern Speak Anger Wide，按五官位置现算；眼皮和口腔是另加的小片 |
| 5 | `install.py [名字…]` | 上面三步 + `reseat.mjs`（烘坐跪衣摆）+ `tidy.py`（坐标取整，压缩后小两成）+ 登记 `manifest.json` |

外面（Astra）做好的人直接收：先 `check_face.py`，再 `silk/touchup.py <输入目录> <输出目录>`（张嘴不破唇、去悬空硬发、补脏斑），再 `silk/adopt.py <目录> <名字…>`，它核对骨架、装好、出手机版、登记身高。3.5.1 的 15 个人就是这样进来的，见 `review/tang351/REVIEW.md`；这 15 个别再用 `install.py` 重出，会盖掉。

环境变量 `SILK_KIT` 指向解开的包（里面要有 `stage/Silk32/models/` 和 `face/raw/front_<人>.png`）。装好新名字的模型后要重开开发服务器，它启动时才读模型清单。

看图：`node tools/models3d/look/look.cjs 出.jpg '{"ids":["dufu"],"shots":["front","bust","walk","sit"],"use":[""]}'`。每个人至少看：正面、侧面、全身、背面、走、坐。

- 手机用的 31 根骨头身子也按同一套拿法拿东西（`fingers.js` ghosts 补看不见的指骨），只是手指不弯，手掌是摊着的。
- 群众里离镜头最近的几个会换成真人物（`src/engine/extras.js`，几个看 `tiers.js` 的 real：网页 5、高清 8、手机 2、低 0）；谁能演谁写在 CASTING。
- 一个人两个文件：`<id>.glb`（约 1.5 万面、61 根骨头）和 `<id>@lo.glb`（约 6 千面、31 根骨头，手机用）。
- `models.js` 和各章 `models:` 里的 `stand` 是“还没有自己模型时借谁的”，文件一到自动让位；`file` 会一直压着，除非真要共用别人的模型，别写 `file`。
- 小周只有一个样子：`xiaozhou_f`（短发、圆眼镜，照画像）。
- 网页包有 512 个文件的上限：一处出场的人并成一包，规则在 `src/engine/pack.js`。

## 看得出的毛病
- 上台阶时长袍偶尔夹到腿；躺下时衣摆偏硬，脚露在外头。
- 细杆子（钓竿、伞柄）上拇指尖差一厘米左右。
- 小孩是大人身子缩小的，不是真的孩子身形；今天的人衣服也是用唐装身子改的。两样都已向用户开口要新素材。

## 改完模型的质检（tools/models3d/qa）

机位、光、分辨率、随机种子都写死，改前改后才比得。需要 `npm run dev` 开着，Python 装 `opencv-python`、`numpy`。

```bash
mkdir -p out/qa_old && git show HEAD:public/assets/models/<人>.glb > out/qa_old/<人>.glb                       # 旧模型
node tools/models3d/qa/shoot.cjs out/qa before <人,人> --kit http://localhost:5173/out/qa_old/              # URL=网址 可换端口
node tools/models3d/qa/shoot.cjs out/qa after <人,人>
python tools/models3d/qa/qa.py out/qa after --before before                                                # 每人一张 sheet.jpg
```

- 每张成品图配一张分色图（一块材质一个平涂色）。脚本在分色图上找两样：**碎块**（一块材质从另一块里露出来，多半穿模）和**小洞**（看得见背景；胳膊和身子之间的空当也算，要用眼睛分）。
- 轮廓重合度只比改前改后，不拿来比插画：姿势和比例不同，越“像”越可能改歪。
- `--holdout` 是三个留着验收的角度（傍晚低角度走路、夜里俯拍喝酒、清早跪坐），平时改的时候不看。
- 一轮只看一张拼图，最多四轮。有别的角度变坏就撤掉，不靠挪机位、挡东西过关。

2026-12-30 全员 105 人过了一遍。修好：樵夫、石匠、江边的人、拾遗、小满（成年）五个人卷起的袖子，胳膊比袖管粗，肘下多一圈断袖。还在：短褐盘腿坐下，衣摆和裤子之间露一条地面（补过裆片，会从衣褶里透出来，撤了）；平阳的辫梢碰进胸口一点。

### 2026-12-30 又查出来的
- 玩的时候镜头在身后偏上，原来四个平视机位都看不到头顶。补了 `crown`（身后俯看）这个固定机位，一扫就有 14 个人漏：13 个裹头巾的头发从帽顶钻出来，学童的黄帽子顶上一个大洞。修法：帽顶让开头顶（`forge.py` 里 `hat in('wrap','ballcap')` 那段），不是把头削小。
- 七个黑头发的人后颈透出几片皮：是脸皮网格的后脑下沿离头发只有一毫米，往里收了。其余的人菜谱里已经改好，但没有重做（从俯看图上没看见毛病），下回重装时一起带上。
- 守街的小兵换成披甲的身子：裹巾、褐甲、腰里一根草绳打蝴蝶结（`straw.rope`，菜谱写 `rope=1`）。
- 胡商 `hu_shang`：尖顶毡帽 `hat='peak'`，用在西市，走近时由 `extras.js` 换上来。

### 2026-12-31 走路分三档
`anims_human.glb` 里 `w_<身形>_slow / fast` 八段，身形写在 manifest 每个人的 `walk`（adult、robe、worker、child，或 child+robe：人动按前一个，衣摆按后一个）。`gait.js` 的 `pace` 按地速在慢走、快走、跑之间过渡。换动作只要名字不变，不用改代码。

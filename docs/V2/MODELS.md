# 人物模型怎么来的，怎么改

身子、衣褶、手指骨架来自用户提供的 Silk 3.2 包（`Echoes-Silk32-1.zip`、`-2.zip`，不进仓库，留在用户手里）。脸、头发、帽子、衣色、表情在这里照立绘重做，工具在 `tools/models3d/silk/`。

| 步骤 | 文件 | 做什么 |
|---|---|---|
| 1 | `faces.py 输出目录 [已有图目录]` | 照 `public/assets/art/face/<人>_normal.webp` 出正面脸的画图任务，神情写在 `MOOD` 里。交给 `tools/art/gen.py` 画 |
| 2 | `cast.py` | 菜谱：每个人用哪副身子、哪张脸、什么帽子发式胡子、衣色、胖瘦、小孩身高。改人先改这里 |
| 3 | `forge.py 名字… --lo` | 认出正面脸的五官，脸皮贴上去，头骨、鼻子、下巴照着推；头发帽子胡子重做；减面 |
| 4 | `mimic.py`（forge 里调） | 六个表情：Blink Smile Concern Speak Anger Wide，按五官位置现算；眼皮和口腔是另加的小片 |
| 5 | `install.py [名字…]` | 上面三步 + `reseat.mjs`（烘坐跪衣摆）+ `tidy.py`（坐标取整，压缩后小两成）+ 登记 `manifest.json` |

环境变量 `SILK_KIT` 指向解开的包（里面要有 `stage/Silk32/models/` 和 `face/raw/front_<人>.png`）。装好新名字的模型后要重开开发服务器，它启动时才读模型清单。

看图：`node tools/models3d/look/look.cjs 出.jpg '{"ids":["dufu"],"shots":["front","bust","walk","sit"],"use":[""]}'`。每个人至少看：正面、侧面、全身、背面、走、坐。

- 手机用的 31 根骨头身子也按同一套拿法拿东西（`fingers.js` ghosts 补看不见的指骨），只是手指不弯，手掌是摊着的。
- 群众里离镜头最近的几个会换成真人物（`src/engine/extras.js`，几个看 `tiers.js` 的 real：网页 5、高清 8、手机 2、低 0）；谁能演谁写在 CASTING。
- 一个人两个文件：`<id>.glb`（约 1.5 万面、61 根骨头）和 `<id>@lo.glb`（约 6 千面、31 根骨头，手机用）。
- `models.js` 和各章 `models:` 里的 `stand` 是“还没有自己模型时借谁的”，文件一到自动让位；`file` 会一直压着，除非真要共用别人的模型，别写 `file`。
- 小周随主角男女换身子：`xiaozhou_m`、`xiaozhou_f`。
- 网页包有 512 个文件的上限：一处出场的人并成一包，规则在 `src/engine/pack.js`。

## 看得出的毛病
- 上台阶时长袍偶尔夹到腿；躺下时衣摆偏硬，脚露在外头。
- 细杆子（钓竿、伞柄）上拇指尖差一厘米左右。
- 小孩是大人身子缩小的，不是真的孩子身形；今天的人衣服也是用唐装身子改的。两样都已向用户开口要新素材。

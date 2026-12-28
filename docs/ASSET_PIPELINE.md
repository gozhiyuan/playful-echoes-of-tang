# 素材怎么换

原则：剧本、动作、交互、存档只认**名字**，不认面数、贴图布局、骨架细节。换一套模型不动一行玩法代码。

## 一、换人物

剧本里写的是模型名（`libai_old`、`boatman`……）。名字 → 文件的对照在 `src/books/tang/models.js`，默认就是同名文件 `public/assets/models/<名字>.glb`。

| 手里的模型 | 怎么放 |
| --- | --- |
| 用本游戏骨架做的 | 直接覆盖同名 `.glb`，什么都不用写 |
| Mixamo、VRM 或外包给的骨架 | 放进 `models/`，表里写 `libai_old: { file: 'libai_v3', rig: { map: 'mixamo', height: 1.72 } }` |
| 骨名自成一套 | `rig: { map: { hips: 'Bip01 Pelvis', spine: '…', … }, height: 1.72 }` |

外来骨架进游戏时，`src/engine/retarget.js` 会把 87 个动作按它的比例和静止姿势重烘一遍，T 字、A 字站姿都行，厘米、米都行，手上自动补道具挂点。检验：`node tools/models3d/retarget_test.mjs`。

本游戏骨架约定（自己做模型时照这个）：
- 米制，y 朝上，脸朝 +z，脚底在 y = 0；A 字站姿；每根骨头静止旋转为零。
- 骨名：`hips spine chest neck head`，`upperarm/forearm/hand_L|R`，`thigh/shin/foot_L|R`；可选 `skirt_F/B/L/R`（和 `skirt2_*`，衣摆）、`sleeve_*`、`hair hair2 beard lids`。
- 可选形态键 0 盘坐、1 跪坐：坐下时衣摆的样子。没有也能坐，只是衣摆硬些。
- 可选活脸贴图格（眉眼八格、嘴八格，见 `tools/characters/body.py`）。没有就不眨眼不动嘴，不报错；对话里的神情由立绘负责。

**上色**：游戏自己上色（墨线、罩染、水彩边），只取模型的底色贴图，不认金属度、法线贴图。想要某人线条更细，在表里写 `material: { line: .2, wash: .3, soft: .5 }`。

**不同画质的版本**：同名文件加后缀，`libai_old@hi.glb`（桌面高清）、`libai_old@lo.glb`（手机）。没有就用原样。高清版不要放进 `public/`，放在网页包之外，由桌面外壳提供（见 DESKTOP_ROADMAP）。这个口子用 `tools/v2_hipack.cjs` 验证过：外壳给出 `libai_old@hi.glb`，游戏里换成 32000 面、2048 贴图，网页包不变。

同一份立体数据换两个参数就能出三档，十来秒一个：`rig.py … --tris 6000 --tex 512`（@lo，约 370 KB）、默认 15000 面 1024 贴图（约 850 KB）、`--tris 32000 --tex 2048`（@hi，约 1.9 MB，放 `assets-hi/models/`）。

## 二、换场景和物件

- 场景脚本用 `w.prop('名字', 替身, { pos, yaw, scale })`：有 `models/prop_<名字>.glb` 就用它（底边中心为原点、朝 +z），没有就用代码搭的替身。做法见 `tools/models3d/prop.py`。
- 场景里走路用的高度、碰撞、点位写在场景脚本里，和看得见的网格分开。换掉一座城门的模型，路不会变。
- **做过一遍的例子**：拉纤路上崖头的石牛。原来是十几个球和柱子拼的（`modes/haul_3.js` 里的 `ox()`，现在还留着当替身）。画一张图 → `matte1.py` 抠底 → `image_to_3d.py` 成网格 → `prop.py prop_ox … --h 20 --tris 7000` → 放进 `public/assets/models/prop_ox.glb`（408 KB）。脚本里只补了朝向 `yaw`，挪了落脚点。删掉这个文件，替身就回来。
- 整块地形也能换：场景脚本里 `w.setTerrain` 只负责高度；要用外来网格当地面，加一个 `w.add(网格)`，高度函数照旧。

## 三、从插画做人物（本仓库现在用的办法）

全部在本机 CPU 上跑，不调用任何付费接口。

1. `python tools/art/cast3d.py turn > jobs.json`，再用 `tools/art/gen.py` 出转身图（A 字站姿，左正右背）。画师交的转身图同样能用。
2. `python tools/models3d/image_to_3d.py 人.npz 正.png 背.png`：图 → 立体（TRELLIS，MIT）。约五分钟一个，内存 10 GB。
3. `python tools/models3d/rig.py 名字 人.npz 正.png 背.png 旧模型.glb 新模型.glb --dbg 看.png`：去碎片、减到一万五千面、展贴图、烤色、把原画的细节覆回正背两面、找肩肘腕髋膝踝、借旧模型的蒙皮和坐姿衣摆、导出。
4. 看 `看.png` 里骨头落点；不准就在 fit.json 里改比例，再跑第 3 步。
5. 游戏里逐个动作看一遍：站、走、坐、喝、写、躺。

权重取法：TRELLIS-image-large 的 `ckpts/`，DINOv2 ViT-L/14 reg，放在 `TRELLIS_DIR` 下的 `w/`；代码 `repo/`（microsoft/TRELLIS，含 FlexiCubes 子模块）、`dinov2/`。

外包或买来的模型从第 1 节接入，不走这一节。

## 四、清点

每次发行前核对 `docs/V2/LICENSES.md`：每样素材的来路、授权、是不是生成的。商店（如 Steam）要求说明生成内容，那张表就是底稿。`models.js` 里可以给每个模型写 `src: '…'`。

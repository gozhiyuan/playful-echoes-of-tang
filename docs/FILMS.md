# 影阁：四种讲法
同一首诗，四部不同的片子，共用一套布景、人物、镜头语言和混音。每一处史实在画面左上角标：**史**（有记载）、**疑**（有争议）、**演**（本作虚构）。依据逐条列在 `docs/films/<id>.md`。

| 讲法 | 文件 | 现在有 |
|---|---|---|
| 诗境版 | `cinema/<id>.js` | 全部 |
| 故事版 | `films/<id>.js` 的 `story` | 见 `films/index.js` 的 `HAVE` |
| 深度讲解 | `films/<id>.js` 的 `doc` | 早发白帝城 |
| 我的故事 | `films/_journey.js` + 存档 | 序章、七章、尾声 |
| 我的电影 | 各章“我的故事”首尾相接 | 走到哪一章剪到哪一章 |

## 写一部
一部是一串 beat：`{ id, name, say:[中,英], shots:[…], tag, music, hold, pad, lead, more, quiet, poem }`。
- `shots` 里要么是布景（`{set, time, actors, cam}`，坐标用场景里的点名），要么是一块板（`map / years / words / versions / quote / verse`）。
- 时长由配音决定；没有配音时按字数估。`more: true` 的 beat 在“简短旁白”里跳过。
- `poem: true` 的那一拍会接入诗境版原片，声音、字幕自动对齐。
- 机位 `cam.on` 可以是点名、演员名、`{x,z}` 或 `'sail'`（跟船）。`pk/sk` 是竖屏、方形的后退倍数。

### 跟着选择走的几样写法
- `pick: [起, 止]`（中英句数不同才另写 `pickEn`）：一段录好的旁白只放第几句到第几句。改剧情时不用重新配音。
- `cap: [中, 英]`：没有录音的一拍，只上字。要给 `shots`。一句不超过 45 个字。
- `if: (F) => …`：没做过的事一句不提。`tools/test/unit/film.test.mjs` 拿一份真存档查这一条。
- `tools/render.cjs --save` 把存档放在网址的 `#` 后头，不发给服务器。

## 出声音
`python tools/audio/explain.py --beats src/books/tang/films/<id>.js [story|doc]` → `public/assets/audio/studio/<id>_<讲法>_<zh|en>.mp3/.json`。再跑一次 `tools/fonts.py`。
诗境版配乐分成两轨：`cine/<id>_m.mp3` 音乐，`cine/<id>_a.mp3` 环境声，人声另放，所以能分开调音量。

## 两条渲染路线
- **浏览器里导出**：`src/studio/encode.js`，WebCodecs 逐帧编码，不丢帧；大片写进浏览器私有文件，不占内存。全程本机，不上传。
- **离线渲染**：`node tools/render.cjs <id> out.mp4 --mode story --res 2160 --film 16`。

两条用同一份剪辑和同一个影片级开关：每帧在半个快门时间里错位画 N 遍再平均，得到运动模糊、柔影和干净边线。

## 换一本书
`src/studio/` 不认识唐朝。新书在 `index.js` 里给出 `films`，形状见 `src/books/tang/films/index.js`：`byId, stateOf, journeyOf, journey, movie, movieTitle, scores, cover`。没有 `films` 也能用，只是少了故事、讲解和“我的故事”。

## 打包

`public/assets/audio/studio/*.json`（旁白时间轴）打正式包时合成一个 `audio/narr.json`，开发时仍是一条一个。Claude 上的试玩版一个版本最多 512 个文件，现在 508 个；再加影片前，先把 `audio/cine/*.json` 或人物头像也照样合并。正式网站（Cloudflare）的上限是 20,000，不受影响。

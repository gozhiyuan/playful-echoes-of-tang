# 《梦回大唐》实机切片 · 给 Astra 6.3 的评审说明
# Echoes of Tang, gameplay clips: review brief for Astra 6.3

## What you are looking at / 这些是什么

- Real in-engine footage (three.js, browser). Not pre-rendered. 1280×720, 24 fps, plus a caption strip under the frame that is not part of the game.
- Frame-stepped on a machine without a GPU: motion timing is correct, but **do not judge frame rate or stutter**.
- Each clip starts at a debug entry point. After that every action is a real key press or click, driven by a script.
- Sound is the game's own mixer rendered offline. Nobody has listened to it yet, so **sound notes are especially welcome**.
- The small numbers in the caption strip are the build. File names start with the chapter.

实机画面，不是预渲染。逐帧算出来的，请不要评流畅度。声音还没有人用耳朵听过，欢迎挑。

## Clips / 片单

| File | Chapter | Look hardest at |
|---|---|---|
| ch0_序章_开场 | Prologue, present-day studio | first minute: does it hold you? hands on paper and phone |
| ch1_庐山_草堂夜 | 1 Mt Lu, 756 | seated poses, candle light, faces of 李白 (56) and 宗氏 |
| ch2_长安_金龟换酒 / 挂灯 / 月下起舞 | 2 Chang'an, 743 | crowd, cup and bowl contact, sleeves when dancing, peeling to the ruined year |
| ch3_辋川_茱萸 / 桥头送别 | 3 Wangchuan, 王维 | walking, bowing, prop hand-over, grass and tree style |
| ch4_嵩山_夜宴 | 4 Mt Song, 745, 李白 + 杜甫 | five people at one table, cross-legged sitting, table height |
| ch4b_天姥梦_飞过镜湖 | 4b Dream of Tianmu | flying pose, robe in the wind, water and moon |
| ch5_长安757_守灯摊 | 5 Chang'an, 757 | sleeping child, coin in hand |
| ch6_白帝城_同一只手 / 走动 / 拉船 | 6 Baidi, Three Gorges | walk cycle, slopes, hauling rope, hand contact |
| ch6b_卫八家的饭 | 6b 卫八 | kneeling at the table, steam, rice bowls |
| ch7_当涂_伯禽回来 / 月下长桌 | 7 Dangtu, 762 | hand on the back, old face, bedside sitting |
| ch8_尾声_带回来的东西 | Epilogue | book, scroll, page legibility |
| x_* | Eleven side stories, one short sample each | costume and period accuracy per poem. x_推敲, x_江雪 and x_夜雨寄北 still use older scenery than the rest |

## Known problems, no need to report / 已经知道的毛病

- Short-tunic characters show a gap at the waist when sitting.
- 贺知章: the back of the head is skin-coloured where the cap should cover it.
- 胡姬 does not look Sogdian yet.
- Some hands do not curl fully around thin objects.
- Capes are stiff; 平阳's braid tip clips her shoulder.
- Side view: the collar strip can float slightly off the neck.
- The dream tiger still looks like a toy.
- Portrait and 3D face differ in detail for several minor characters.

## What we want back / 想要的回话

1. Per clip, up to five problems, worst first: `file | time (s) | who or what | what is wrong | how to fix`.
2. Mark each one: **model** (mesh, texture, skinning, rig), **animation**, **staging or camera**, **light**, **writing**, **sound**, **history**.
3. History notes need a source: a tomb mural, an excavated object, or a text. Tang only, and for the year named in the clip.
4. For every *model* problem you can fix yourself, deliver:
   - GLB, Y-up, metres, feet at the origin, facing +Z, same skeleton and bone names as Silk 3.2.
   - at most 30,000 triangles per person, same 61 bones; one colour texture, 1024 at most, ink outline and light watercolour, no normal or metalness maps.
   - The `.blend` source beside it. We have no Blender sources in our repository.
   - Your own work or a licence that allows commercial redistribution, stated per file.
5. Say plainly which clips you could not open or did not watch to the end.

# 《梦回大唐》实机切片 · 给 Astra 6.3 的评审说明
# Echoes of Tang, gameplay clips: review brief for Astra 6.3

## What you are looking at / 这些是什么

- Real in-engine footage (three.js, browser). Not pre-rendered. 1280×720, 24 fps, plus a caption strip under the frame that is not part of the game.
- Frame-stepped on a machine without a GPU: motion timing is correct, but **do not judge frame rate or stutter**.
- Each clip starts at a debug entry point. After that every action is a real key press or click, driven by a script.
- Sound is the game's own mixer rendered offline. Nobody has listened to it yet, so **sound notes are especially welcome**.
- The small numbers in the caption strip are the build. Clips come from several builds of the same day; a few faces in the older ones have since been corrected.
- `CONTACT_SHEET.jpg` shows three frames of every clip.

实机画面，不是预渲染。逐帧算出来的，请不要评流畅度。声音还没有人用耳朵听过，欢迎挑。

## Clips / 片单

| File | Where and when | Look hardest at |
|---|---|---|
| ch0_Prologue_Opening.mp4 | Prologue, present-day restoration studio | Does the first minute hold you? Hands on paper and phone |
| ch1_Lushan_Hut_Night.mp4 | Ch 1, Mt Lu, winter 756 | Seated poses, candle light, faces of 李白 (56) and 宗氏 |
| ch2_Changan_Golden_Turtle.mp4 | Ch 2, Chang'an, 743 | Cup and bowl contact, 贺知章, tavern interior |
| ch2_Changan_Lantern_Pole.mp4 | Ch 2, Chang'an, 743 | Reaching up, the peel to the ruined later year |
| ch2_Changan_Moon_Dance.mp4 | Ch 2, Chang'an, 743 | Dance, sleeves, shadow direction |
| ch3_Wangchuan_Dogwood.mp4 | Ch 3, Wangchuan | Prop hand-over, 王维's mother, grass and trees |
| ch3_Wangchuan_Bridge_Farewell.mp4 | Ch 3, Wangchuan | Walking, bowing, willow |
| ch4_Songshan_Feast.mp4 | Ch 4, Mt Song, 745 | Shared table, cross-legged sitting, table height, 李白 and 杜甫 |
| ch4b_Tianmu_Dream_Flight.mp4 | Ch 4b, the dream of Tianmu | Flying pose, robe in the wind, water and moon |
| ch5_Changan757_Stall.mp4 | Ch 5, Chang'an, 757 | Sleeping child, coin in hand |
| ch6_Baidi_Walking.mp4 | Ch 6, Baidi, 759 | Walk cycle, slopes, camera, the peel to 725 |
| ch6_Gorges_Boat_Hauling.mp4 | Ch 6, the Three Gorges | Hauling gait, rope on shoulders, water, 黄牛岩 |
| ch6_Baidi_Same_Hand.mp4 | Ch 6, Baidi, 759 | Fire light, two hands meeting, old face |
| ch6b_Weiba_Supper.mp4 | Ch 6b, 卫八's house | Kneeling at the table, steam, rice bowls |
| ch7_Dangtu_Son_Returns.mp4 | Ch 7, Dangtu, 762 | Hand on the back, bedside sitting, old face |
| ch7_Dangtu_Moon_Table.mp4 | Ch 7, Dangtu, 762 (hidden scene) | Five people at one long table, eye lines |
| ch8_Epilogue_What_Came_Back.mp4 | Epilogue, present day | Book, scroll, legibility |
| side_Tuiqiao.mp4 | Side story, 贾岛, c. 811-823 | Older scenery. Horse, donkey, crowd |
| side_River_Snow.mp4 | Side story, 柳宗元, 807 | Older scenery. Straw cape, boat, snow |
| side_Night_Rain.mp4 | Side story, 李商隐, 847-858 | Older scenery. Desk, candle |
| side_Maple_Bridge.mp4 | Side story, 张继, c. 756 | Night light, boat |
| side_Tavern_Bet.mp4 | Side story, 王昌龄 高适 王之涣, 732 | Hands over the brazier, seated group |
| side_White_Snow_Horse.mp4 | Side story, 岑参, 754 | Horse gait, mounting, hoof prints |
| side_Yellow_Crane.mp4 | Side story, 李白 and 崔颢's poem | Sitting on steps, tower architecture |
| side_Yanmen.mp4 | Side story, 李贺 | Scroll in hand, gatekeeper |
| side_Pipa.mp4 | Side story, 白居易, 816 | Pipa hold, plectrum, left hand |
| side_Choubian_Tower.mp4 | Side story, 薛涛 and 李德裕 | Standing crowd indoors, official robes by rank |
| side_Peach_Blossom_Gate.mp4 | Side story, 崔护, 795 | Faces, walking, farmhouse |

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

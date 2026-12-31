# Tang35 (3.5) review for Astra

> 状态：3.5 没有换进游戏，等 Astra 返工。发给 Astra 的完整包里还有 110 张人物卡、全部对照图和两段视频；仓库里只留文字、数字和三张关键图。
>
> 我们自己这边要做的：换模型时同时更新 `@lo` 低模；1.7 米/秒时现有步子也偏快；蹲下、躺下时长袍露腿。交来的新模型先跑 `python3 -I tools/models3d/check_face.py *.glb`。

All 110 characters and the 5 gait files were checked against the portraits and the current production models, in the game's own renderer. Nothing in the game was replaced.

## Result

**Do not ship this batch yet. Most of it is one repair away.**

| | characters |
|---|---|
| OK once the shared faults below are fixed | 26 |
| Shared faults plus a few fixes of their own | 75 |
| Redo | 9 (child, bx_bing, cornseller, groom, qt_shu, qt_zhi, w8_dalang, xiaozhou_f, xiaozhou_m) |

- **The children are the best part.** They finally have children's faces and proportions, also in the real game scenes (`evidence/01_children_in_game.jpg`). They need mouths and stronger expressions, then we want them first.
- **The adults look cleaner**, but 98 of 98 cannot close their eyes and 91 can barely open their mouths.
- **The gait files cannot be used** at the speeds our characters walk.

## Shared faults, in the order to fix them

### 1. Adults cannot close their eyes (98 of 98)
With `Blink` at 1, the eyelid should cover the whole eye. It covers 0% on almost everyone; the best is `cenxun`, 21% on one eye. All production models and all 12 new children cover 100%. Blinking, sleeping, drunk and laughing faces are affected. See `evidence/02_eyes_and_mouth.jpg`; the green frames show the test fix described below.

**Cause:** the face and eye surface moved 1–4 mm forward, while the 90 eyelid vertices moved 3 mm back. The lids now close inside the head. The `Blink` offsets themselves did not change.

**Fix:** move the eyelid vertices forward in the base mesh, keep the `Blink` offsets. The amount differs per person (4.5–8 mm, usually 6); `issues.csv` lists it as `lid_forward_mm`. I tried 6 mm on Du Fu, middle-aged Li Bai and the pipa player: the eyes close and nothing shows while they are open.

### 2. Adults' mouths hardly open (91 of the 94 that can be compared)
With `Speak` at 1, the lips purse but teeth and mouth stay hidden. The cause is the same: lips, teeth and mouth interior moved about 4 mm back. On `libai_mid` parts of the lower lip break through the face.

**Fix:** move the lip, teeth and mouth-interior vertices forward by `mouth_forward_mm` (usually about 6), then look at each one while speaking.

### 3. Children have no mouth interior, and their expressions are too weak (12 of 12)
The mouth is only painted, so talking stretches the paint. Expression offsets are about a third of the old ones: smile 5 mm, talk 7 mm, anger 5 mm, wide eyes 3 mm, against 12–22 mm before. Laughing, sad, angry and surprised look almost the same.

See `evidence/03_children_expressions.jpg`.

**Fix:** add lips, teeth and mouth interior as on the adults, and make each expression 2–3 times stronger. When the eyes close, draw one clear lash line; now the brow or lid paint smears (`boqin`, `boqin_bear`) or the far eye fades (`kid_now`, `pupil`, `pingyang`, `xiaoman_child`, `ym_tong`).

### 4. The gait files take tiny steps
| file | natural speed measured | README says | steps per second at 1.0 m/s | at 1.7 m/s |
|---|---|---|---|---|
| gait-adult | 0.35–0.53 m/s | 0.42–0.63 | 2.9–4.4 | 4.9–7.4 |
| gait-tunic | 0.17–0.28 | 0.33–0.54 | 5.4–8.7 | 9.2–14.2 |
| gait-worker | 0.28 | 0.54 | 5.4 | 9.2 |
| gait-child | 0.16–0.19 | 0.31–0.37 | 7.9–9.4 | 13–15 |
| gait-toddler | 0.14 | 0.27 | 10.6 | 17 |

People take about 2 steps per second. Our walkers move at 1.0–1.7 m/s, so these clips make the feet flutter. See `video/walk_new_gait.mp4` next to `video/walk_production_gait.mp4` (both show the 3.5 models; 1.0 m/s first, then 1.7 m/s). Knee-length skirts and children's skirts also swing forward into a stiff tent (`pingyang`, side view), and the arms hang straight.

**Fix:** make two walks per group: a stroll at 0.9–1.0 m/s (about 1.05 m per two steps for adults) and a brisk walk at 1.6 m/s (about 1.6 m per two steps). Scale stride by leg length for children. Keep both feet planted without sliding. Bend the elbows slightly; robe wearers can keep the hands together in front.

### 5. Hair, ears and beards
Pictures: `evidence/05_paint_dragged_to_ear.jpg`, `06_beard_gap_and_ears.jpg`, `07_hairline_braids_headband.jpg`.
- **Ears** are plain discs without an inner fold, and on children a light disc is also painted on the cheek beside the ear.
- **Hair** ends in a hard step at the temples and a pointed notch at the nape. `shisheng`, `xt_boy`, `boqin` have a saw-tooth edge. Add a soft painted hairline that follows the scalp.
- **Beards** are too short on most old men, and in profile there is a gap between beard and chin.
- **Beard and cheek paint** is dragged toward the ear on `bx_cook`, `dufu_old`, `laolu`, `laoru`, `laowei`, `pp_shan`, `woodcutter`, `soldier_tang`, `xt_niu`. Mask it to the front of the face.
- **Turbans** have a crease or slit at the crown.

### 6. Everyone has the same slim body
Stout people in the portraits are thin here: `hezhizhang`, `hanyu`, `yuandanqiu`, `bx_wu`, `qt_zhi`, `qt_chl`, `envoy`, `cornseller`, `villager_f`. See `evidence/09_stout_people.jpg`. Two more body builds, one stout and one broad, would cover them. Sleeves also puff out at the shoulders.

### 7. File weight
The children use PNG textures and are much heavier than before: `kid_now` 1,055 KB (was 525), `pingyang` 964 KB (was 564). Please use JPEG. All 110 are under 30,000 triangles, and all checksums match.

## Every character
Click a name for its picture card: portrait, front, three-quarter, profile, eyes closed, speaking, walking. The last column lists only real clipping that I confirmed by eye and that is new compared with production. Everything else clips as it did before. The old faults worth fixing in the same pass: in long robes the shin shows through when crouching (49 characters) and the foot shows through when lying down (44). See `evidence/08_clipping.jpg`.

| id | verdict | own issues | intersections not in production |
|---|---|---|---|
| boqin | own fixes needed | buns are smooth spheres, portrait has tufted pigtails; saw-tooth temple hairline; brow paint smears when the eyes close; skin greyer, less rosy than the portrait | – |
| boqin_bear | own fixes needed | same as boqin (same head): sphere buns, saw-tooth temples, brow smear with eyes closed | a strip of trouser shows through the side of the tunic (standing) |
| child | redo | lost its topknot and became a copy of w8_douzi (shaved head with a tuft). The game uses this id for Shitou, the seedling seller, the flute player and other children, so it needs its own neutral child head with hair | – |
| fq_boy | own fixes needed | open-mouthed, worried look of the portrait is missing; no grey scalp stubble (bare pink skin); drinking pose covers the face | – |
| kid_now | own fixes needed | hair is a hard bowl helmet, portrait is a faded crew cut; far eye fades when closed; laugh still scowls; heaviest file (1,055 KB, 27,113 triangles) | – |
| monk_boy | own fixes needed | grey scalp stubble missing | – |
| pingyang | own fixes needed | flat light disc of the ear painted on the cheek, very visible in the game close-up; far eye fades when closed; 964 KB | braid tip sinks into the chest (crouching) |
| pupil | own fixes needed | long hair/ponytail lost; cap is wide and flat, portrait has a round baseball cap; far eye fades when closed | – |
| w8_douzi | own fixes needed | open mouth and surprised look missing; scalp stubble missing; blush weaker | – |
| wineboy | own fixes needed | buns are spheres, portrait has tufted pigtails with loose fringe | a strip of trouser shows through the side of the tunic (standing) |
| xiaoman_child | own fixes needed | skin greyer than the portrait; far eye fades when closed | a strip of trouser shows through the side of the tunic (standing); jacket hem cuts the hands (kneeling) |
| ym_tong | own fixes needed | tuft is a small ball on the crown, portrait has a loose tail at the back; far eye fades when closed | – |
| boatman | own fixes needed | has a moustache the portrait does not have; edge of the skull cap runs across the forehead; lower legs and feet all one orange-brown colour | – |
| boatman_young | own fixes needed | brows read as sly, portrait has a warm open smile | – |
| boqin_adult | ok after shared fixes | – | – |
| bx_bing | redo | moustache and iron helmet on a character whose portrait is a clean-shaven youth in a soft black cap | – |
| bx_cen | ok after shared fixes | – | – |
| bx_chen | own fixes needed | cap much smaller than the wide felt cap in the portrait | – |
| bx_cook | own fixes needed | the painted cheek contour closes into a loop on the cheek and moustache/beard paint is dragged toward the ear | – |
| bx_gen | own fixes needed | slight cheek loop: the painted cheek contour closes into a loop on the cheek and moustache/beard paint is dragged toward the ear | – |
| bx_pipa | own fixes needed | braid roots are open spiky ends beside the ears; bun and gold pins missing | – |
| bx_wu | own fixes needed | portrait is a heavy man; face and body are narrow | – |
| cenxun | own fixes needed | beard patchy, skin shows through in blocks | – |
| chaoheng | ok after shared fixes | – | – |
| cornseller | redo | reads as about 35; portrait is a heavy old woman with jowls, wrinkles and short permed hair with grey streaks. Eyelids are buried deepest here | – |
| cui | ok after shared fixes | – | – |
| cuihu | ok after shared fixes | worried brows milder than the portrait | – |
| cuihu_new | ok after shared fixes | worried brows milder than the portrait | – |
| driver | own fixes needed | face narrower than the portrait; stubble breaks into patches; hair is slicked back, portrait has a short side parting | – |
| dufu | ok after shared fixes | goatee slightly short | – |
| dufu_old | own fixes needed | beard too short and thin; the painted cheek contour closes into a loop on the cheek and moustache/beard paint is dragged toward the ear | – |
| envoy | own fixes needed | too narrow; portrait is stout | – |
| fq_master | own fixes needed | edge of the skull cap runs across the forehead; white moustache and white brows missing | – |
| fq_zhang | ok after shared fixes | – | – |
| granny | ok after shared fixes | – | – |
| groom | redo | wrong age: portrait and script are a small boy who leads the horse, model is an adult with a very small head. Needs the child body | – |
| hanyu | own fixes needed | portrait is stout with a full face; model is narrow | – |
| hauler_01 | own fixes needed | shares the face of boatman_young; needs its own face | – |
| hauler_02 | own fixes needed | face much darker than the neck; patchy, with a white smear along the jaw | – |
| hauler_03 | own fixes needed | skin too pale for a river hauler; tail of the head cloth is see-through | – |
| hezhizhang | own fixes needed | portrait is a fat, merry old man; model is thin; slight cheek loop | – |
| hh_cui | ok after shared fixes | – | – |
| hh_jiang | own fixes needed | the painted tear turned into a crescent on the cheek | – |
| hu_shang | own fixes needed | beard paint breaks into bands | – |
| huji | own fixes needed | braid roots are open spiky ends beside the ears; no bun or gold pins | – |
| jiadao | own fixes needed | beard thinner than the portrait; slight cheek loop | – |
| laogu | own fixes needed | long slick hair; portrait is a crew cut | – |
| laolu | own fixes needed | portrait has a warm smile and a full white beard; model is stern with a short beard, and still scowls in the laugh expression; the painted cheek contour closes into a loop on the cheek and moustache/beard paint is dragged toward the ear | – |
| laoru | own fixes needed | the painted cheek contour closes into a loop on the cheek and moustache/beard paint is dragged toward the ear; stern | – |
| laowei | own fixes needed | the painted cheek contour closes into a loop on the cheek and moustache/beard paint is dragged toward the ear; laugh expression still scowls | – |
| libai_coat | own fixes needed | milder than the portrait; loose strands at the temples missing | – |
| libai_mid | own fixes needed | milder than the portrait; loose strands missing; when the mouth opens the lower lip breaks into pieces | – |
| libai_old | own fixes needed | beard too short; brows read as menacing, portrait is kindly; paint smear along the jaw; in the game the beard floats off the chin and the hair tail is a flat plate | – |
| libai_young | ok after shared fixes | – | – |
| lishangyin | ok after shared fixes | – | – |
| liuzongyuan_suoli | own fixes needed | the shadow of the hat is painted on the face as a grey block with a hard edge | – |
| liyangbing | own fixes needed | beard too short; slight cheek loop; laugh expression still scowls | – |
| mason | own fixes needed | worried brows, portrait is stern; stone dust on face and clothes missing | – |
| monk | own fixes needed | edge of the skull cap runs across the forehead; white eyebrows missing; robe brown, portrait ochre | – |
| peidi | own fixes needed | portrait laughs with an open mouth; model only smiles with a closed mouth | – |
| player_f | own fixes needed | bun sits low at the nape, portrait has it high on the crown; stand-up collar and dark jumper missing | – |
| player_f_tang | own fixes needed | black headband of the portrait missing | – |
| player_m | own fixes needed | hair is a smooth helmet | – |
| player_m_tang | own fixes needed | wears a futou; portrait has a black headband | – |
| pp_bai | ok after shared fixes | – | – |
| pp_ke | ok after shared fixes | – | – |
| pp_pipa | ok after shared fixes | – | – |
| pp_shan | own fixes needed | beard too short; the painted cheek contour closes into a loop on the cheek and moustache/beard paint is dragged toward the ear | – |
| qt_bing | own fixes needed | headband torn: red jagged slivers in front with skin and hair showing below, broken at the back; in profile the beard/goatee is a separate shell with a visible gap to the chin; smear on the cheek | – |
| qt_chl | own fixes needed | portrait is stout, model narrow; beard patchy; in profile the beard/goatee is a separate shell with a visible gap to the chin | – |
| qt_gao | own fixes needed | goatee shorter than the portrait | – |
| qt_gaolao | own fixes needed | in profile the beard/goatee is a separate shell with a visible gap to the chin | – |
| qt_ji1 | ok after shared fixes | no own portrait; hair is brown, the others are black | – |
| qt_ji2 | ok after shared fixes | no own portrait | – |
| qt_ji3 | ok after shared fixes | no own portrait | – |
| qt_niangzi | ok after shared fixes | small mole on the cheek missing | – |
| qt_shu | redo | moustache, goatee, mole and futou tails of the portrait are all missing; square corner in the forehead hairline | – |
| qt_shuang | own fixes needed | ribbons are stiff flat bars | – |
| qt_yue | ok after shared fixes | no own portrait | – |
| qt_zhang | own fixes needed | the long goatee is much shorter; shoulder cloth missing | – |
| qt_zhi | redo | full long beard became short and patchy; portrait is a fat, openly laughing man; blush dragged to the ear | – |
| shisheng | own fixes needed | dark headband missing; saw-tooth temple hairline | – |
| shiyi | own fixes needed | freckles and open mouth missing | – |
| soldier_rebel | own fixes needed | small chin tuft and armour shoulder plates missing | – |
| soldier_tang | own fixes needed | wears a helmet, portrait has a soft black futou; has a chin beard the portrait does not have; skin much paler; moustache tip drawn as a line across the cheek; edge of the red band ragged | – |
| teagirl | own fixes needed | braid roots are open spiky ends floating beside the ears; bun and red band missing; smiles, portrait looks surprised with parted lips | – |
| tealady | own fixes needed | hair brown instead of black; bun comb missing | – |
| tourist_f | own fixes needed | uses the face of teagirl; ponytail is a flat pointed plate | – |
| tourist_m | own fixes needed | uses the face of boatman_young with menacing brows | – |
| villager_f | own fixes needed | portrait has a round, full face with a soft double chin; model is thin; red hair ribbon missing | – |
| villager_m | ok after shared fixes | stubble a little light | – |
| w8_ajiu | own fixes needed | a scaled-down adult: child height with adult proportions and a tiny head; soot smudge and worried brows missing | – |
| w8_dalang | redo | portrait is a boy, model is an adult; mud smeared toward the ear | – |
| wangwei | ok after shared fixes | chin beard slightly thin | – |
| weiba | own fixes needed | portrait broader with a much longer beard; horizontal paint lines along the jaw | – |
| weiba_young | own fixes needed | jaw narrower than the portrait | – |
| weizichun | own fixes needed | beard short with broken patches; in profile the beard/goatee is a separate shell with a visible gap to the chin; long ribbons where the portrait has a short tie | – |
| woodcutter | own fixes needed | white and brown paint smears from cheek to jaw; in profile the beard/goatee is a separate shell with a visible gap to the chin | – |
| xiaoman_adult | own fixes needed | portrait is rounder and fuller; red hair ribbon missing | – |
| xiaozhou_f | redo | does not match the portrait: bob with fringe, round glasses, scarf and orange coat are all missing (model has a topknot, a ponytail and an apron) | – |
| xiaozhou_m | redo | broken face texture: an orange-red patch of the jacket covers the lower face and the right half | – |
| xt_boy | own fixes needed | saw-tooth temple hairline | – |
| xt_li | own fixes needed | goatee much shorter than the portrait; in profile the beard/goatee is a separate shell with a visible gap to the chin | – |
| xt_niu | own fixes needed | beard patchy; moustache tip drawn as a dark line across the cheek | – |
| xt_xue | ok after shared fixes | small dark tear in the hair at the temple | – |
| ym_he | ok after shared fixes | loose strands missing | – |
| ym_men | ok after shared fixes | no own portrait (same person as villager_m) | – |
| ym_mu | own fixes needed | zigzag hairline under the scarf; bun missing | trouser leg shows through the back of the hem (walking) |
| yuandanqiu | own fixes needed | portrait broader with a fuller beard; stripes along the jaw; blush is a rectangle with a hard edge | – |
| zongshi | ok after shared fixes | – | – |

## What I tested
- **Face, all 110:** four angles against the portrait, five expressions, and geometric measurement of eyelids and mouth.
- **Body, all 110:** standing, walking, sitting and kneeling from several sides, plus 15 actions such as drinking, writing, bowing, crouching, sleeping and running. Both old and new were scanned for clipping, and I checked the flagged spots by eye.
- **Gait, all 110:** natural speed and steps per second at four speeds.
- **In the real game:** Pingyang and the wine feast with Du Fu, Li Bai, Cen Xun and Yuan Danqiu (chapter 4), the 2026 boy (chapter 4), Shitou (chapter 5), the seedling seller and old Li Bai (chapter 6), the school pupils (chapter 7), the pipa boat story, and a walking test with four people side by side. The models were swapped only in my test browser. `evidence/10_in_the_game.jpg` shows some of it. `groom` was not on stage in the scene I opened, so it was checked only in the studio.
- **Not tested:** hands touching props frame by frame, slopes and stairs with the new gait, phone frame rate, and long play sessions.

## Before the next delivery
1. Run `python3 -I tools/check_face.py *.glb`. It needs only numpy. I ran it on everything: all 106 production models pass, all 110 in this batch fail (adults on eyes or mouth, children because they have no mouth parts).
2. Measure walking speed from the planted foot, not from the hip or the clip name.
3. Send first: the 12 children, plus `dufu`, `libai_mid`, `pp_pipa`. Once those pass, apply the same repair to the rest.

# 给 Astra：第四次请求（剩下的 95 个人）

3.5.1 的 15 个人全部通过，已经装进游戏。对照见 `accepted_15_old_vs_new.jpg`（每组左旧右新：平常、闭眼、说话）。**这 15 个不用重做**，小毛病放在最后一节，有空再修。

现在请把同样的修法用到另外 95 个大人身上。3.5 的脸比游戏里现有的好（眉心没有黑影），只是眼皮和嘴退到脸里面去了。

## 每个人都要做
1. 眼皮前移，`Blink` 变形不动。毫米数见 `todo_95.csv` 的 `lid_forward_mm`。
2. 唇、牙、口腔前移，`Speak` 变形不动。毫米数见 `mouth_forward_mm`；空着的按同类人估，再用脚本核对。
3. 修掉 `own_issues` 和 `intersections_to_remove` 里写的问题。
4. 贴图用 JPEG。

## 分三批交，做完一批给一批
**第一批，16 个主要人物**：player_f, player_f_tang, player_m, player_m_tang, libai_young, libai_coat, libai_old, wangwei, hezhizhang, dufu_old, xiaoman_adult, peidi, zongshi, cenxun, yuandanqiu, granny
其中 hezhizhang、yuandanqiu 请顺便换成胖一些的身子。

**第二批，66 个**：boatman, boatman_young, boqin_adult, bx_cen, bx_chen, bx_cook, bx_gen, bx_pipa, chaoheng, cui, cuihu, cuihu_new, driver, fq_master, fq_zhang, hauler_01, hauler_02, hauler_03, hh_cui, hh_jiang, hu_shang, huji, jiadao, laogu, laolu, laoru, laowei, lishangyin, liuzongyuan_suoli, liyangbing, mason, monk, pp_bai, pp_ke, pp_shan, qt_bing, qt_gao, qt_gaolao, qt_ji1, qt_ji2, qt_ji3, qt_niangzi, qt_shuang, qt_yue, qt_zhang, shisheng, shiyi, soldier_rebel, soldier_tang, teagirl, tealady, tourist_f, tourist_m, villager_m, w8_ajiu, weiba, weiba_young, weizichun, woodcutter, xt_boy, xt_li, xt_niu, xt_xue, ym_he, ym_men, ym_mu

**第三批，13 个，要多花工夫**
- 脸重做：bx_bing, cornseller, groom, qt_shu, qt_zhi, w8_dalang, xiaozhou_f, xiaozhou_m
- 换胖身子：hanyu, bx_wu, qt_zhi, qt_chl, envoy, cornseller, villager_f

## 交之前自查
- `python3 -I check_face.py *.glb` 每个都是 OK。
- 牙的下沿是平滑的，不带锯齿（dufu、libai_mid、pp_pipa 这次有一点）。
- 文件名、61 根骨头、骨名、根缩放、六个表情和 `sit`/`kneel` 都不变。腿和脚的骨头位置不要动。
- 换胖身子时，手腕和脚踝的骨头位置也别动，不然现有动作会对不上。
- 每个不超过 3 万三角面。
- 每个人给一张图：正面、四十五度、侧面、闭眼、说话、笑。

手机用的低模不用做，我这边会从你的模型自动生成。

## 走路动作（可以和第二批同时做）
3.5 的五套步子没有采用，步幅太小。请重做：
| | 速度 | 两步的距离（成人） |
|---|---|---|
| 慢走 | 0.9–1.0 米/秒 | 约 1.05 米 |
| 快走 | 1.6 米/秒 | 约 1.6 米 |

- 成人、穿长袍的、干活的、孩子各一组，孩子的步幅按腿长缩。
- 脚落地后不滑，手肘微弯。穿长袍的可以把手拢在身前。
- 短衣和孩子的裙摆不要往前顶成一个硬尖。

## 已通过的 15 个，有空再修
- `kid_now`：笑的时候眉头还皱着。
- 12 个孩子：说话时嘴角外多出一小截黑线。
- dufu、libai_mid、pp_pipa：牙的下沿有点锯齿。
- pingyang：耳朵旁有一块色斑，蹲下时辫子穿进衣服。

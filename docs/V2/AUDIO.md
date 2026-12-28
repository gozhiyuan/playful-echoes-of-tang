# V2 声音

**没有任何人用耳朵听过这些声音。** 做的人（Claude）听不见，只能用听写回读、音高曲线、频谱图这些办法防错。哪条好听，等用户选。

## 一、配音

### 选声音
试音在 `out/v2/voice/`（不入库），`index.html` 可以逐条点着听。指标表见本文末尾。选定以后只改 `tools/audio/voices.json`，全部旁白可以一条命令重做。

### 管线 `tools/audio/tts.py`
```bash
PY=/home/user/venv/bin/python
$PY tools/audio/tts.py voices                              # 有哪些声音
$PY tools/audio/tts.py build 稿子.json --dry-run            # 条数、字数、要多久、付费接口要多少钱
$PY tools/audio/tts.py build 稿子.json                      # 合成 → public/assets/audio/v2/voice/<id>_<lang>.mp3 + .json
$PY tools/audio/tts.py studio c6_baidi --lang zh            # 用新声音重做 V1 的讲解，文件名和时间轴格式不变，直接替换
$PY tools/audio/tts.py beats src/…/_story.js                # 节拍式影片稿
$PY tools/audio/tts.py ref libai59 --seeds 1,2,3,4          # 造参考音候选；挑中后加 --pick 2
$PY tools/audio/tts.py sheet 稿子.json                      # 录音单，给真人录
$PY tools/audio/tts.py build 稿子.json --provider external --dir 录音目录
```
稿子：`{"id":"ch6_narr","lang":"zh","clips":[{"id":"open","voice":"narr","text":"屏幕上的字","say":"念法","style":"语气","gap":0.35}]}`
- `text` 是字幕，`say` 是喂给合成器的写法。**多音字在 `say` 里换同音字**：朝辞→招辞，一日还→一日环。
- `style` 是这一句的语气，例如“忽然笑了，很轻”。写了 `style` 时走“参考音 + 描述”；没写时走“参考音 + 原稿续说”，音色最稳。
- 一段话整段合成，不逐句拼。V1 句句一样就是逐句拼出来的。超过 24 秒才在句号处分开。

输出时间轴与 V1 相同：`{dur, clips:{id:{at,dur,s:[[起,止],…]}}}`，`s` 与 `text` 的句子一一对应（SenseVoice 逐字时刻 + 稿子对齐 + 落在最长的静音上）。

**一致性**：先造一条满意的参考音，存 `tools/audio/voices/<声音>_<语言>.flac`，以后每句都照它克隆，再用说话人嵌入（CAM++）查每条离参考音多远，跑偏的不用。
**挑选**：每段默认合成 2 遍（`--takes`），按“错字 + 音色偏离 + 语速离谱”取最好的一遍；仍不合格的会列在“听岔”里，要人去听。
**缓存**：键 = 引擎 + 参数 + 参考音内容 + 稿子 + 种子，放 `tools/audio/out/tts/`。改一句只重做一句；改响度、间隔不重做。

### 引擎
| id | 说明 | 许可 | 费用 |
|---|---|---|---|
| `voxcpm2` | 默认。2B，48 kHz，文字描述造声音，克隆 | Apache-2.0 | 0 |
| `qwen3` | Qwen3-TTS 1.7B CustomVoice，九个固定音色，语气可描述 | Apache-2.0 | 0 |
| `kokoro` | V1 用的，留作对照 | Apache-2.0 | 0 |
| `external` | 真人录音或别处做好的文件：`<稿子id>_<段id>.wav/mp3/flac`，缺哪条会列出来 | 看来源 | 看来源 |
| `inworld` | 付费。**写了，没有调用过**；端点、字段、价格凭记忆写在 `voices.json`，启用前对照官方文档 | 商用条款 | `--dry-run` 会估 |

付费引擎默认拒绝运行。要同时满足：命令行 `--allow-paid`，环境变量 `INWORLD_API_KEY`。密钥不写进任何文件。
加一个引擎：在 `tts.py` 里写一个 `Provider`，三个方法 `params / run / cost`，登记进 `PROV`。

本机大模型排队用 `flock $EOT_LOCK`（默认 scratchpad/v2/heavy.lock），每批约 7 分钟就放开锁，下一批接着做；中途被杀，重跑会续上。路径都能用环境变量换：`EOT_AI_PY` `EOT_VOXCPM2` `EOT_QWEN3` `EOT_SV`（听写模型）`EOT_TTS_CACHE`。

## 二、声景 `public/assets/audio/v2/`
清单在 `manifest.json`：每条有用途、是否循环、`loopStart/loopEnd`、建议音量 `vol`；`files` 是随机变体，别连着放同一个；拟音 id 不带前缀（`peel` `peel_back` `peel_tick` `haul` `rope` `swish` `dig` `gibbon` …），和引擎里 `audio.sfx()` 的叫法一致，文件名仍是 `sfx_<id>_<n>.mp3`；`engine` 是与旧 `public/assets/audio/manifest.json` 同形的 `{sfx,amb,ir,stems}`，可直接并进 `audio.man`；`mix` 是各处底噪配方。

- **怎么做的**：真实录音切成颗粒重新铺（ESC-50 里原作者标 CC0 的片段），铺在环形缓冲上，首尾天然相接；录不到的才建模。素材署名在 `tools/audio/cc0_sources.json`。
- **江水分三层**：`amb_river_near`（拍石）、`amb_river_mid`（中流低频）、`amb_rapids_far`（远滩）。长度 41 / 47 / 53 秒，互质，叠着放几个小时不重样。近层随离水距离淡，中层常开。
- **揭**：按住时按手速散放 `peel_tick`（0.06–0.18 秒），底下循环 `amb_peel_hold`；揭下来那一刻播 `peel`（0.8–1.3 秒）；合回去播 `peel_back`（0.6–0.9 秒，落回）。播放速率可以跟手速走 0.85–1.2。
- **猿**：纯建模。雌猿长鸣一声声往上推、越来越急、到顶滑下来；雄猿在对岸应；穿过林冠再进峡谷。`amb_gibbon` 已经带回声，**不要再过混响**。
- **擦礁**：`swish` 是擦过没撞上，`rock_scrape` 是撞上刮过去。**拉纤**：`haul` 一声两秒，一步一放；`rope` 只有绳子绷紧。
- **脉冲响应**：`ir_near`（江边）`ir_far`（对岸高处）`ir_fog`（雾里），给 ConvolverNode。两面崖壁相距 130 米来回弹。雾里喊话：人声低通 1.2k → `ir_fog` 湿 0.5。
- 重做：`env2.py --fetch` 取素材，另 `git clone https://github.com/sgossner/vcsl`；`env2.py sfx_peel` 只做一个；`env2.py` 全做。

## 三、配乐
李白主题：八分之六拍，四句，每句七个音，正好一句诗。头两个音 `5,→1`（往上一步，像抬脚上船）是他的记号。
```
朝辞白帝彩云间  5,|1·2 3·5|6··5·      千里江陵一日还  3|5·6 1'·6|5··2·
两岸猿声啼不住  5|1'·2' 3'··|2'1'6 1'·  轻舟已过万重山  5|6·5 3·2|5,··1·
```
| 曲 | 分层 | 用法 |
|---|---|---|
| `mus_nishui` 逆水，64 秒循环 | base drum qin xiao rope | 两秒一步，与 `amb_haul` 同拍。主题只起得了头，走一两个音就退回来，底下压着羽音，同样的音听着是苦的。拉住时淡入 rope，第二天加 qin，第三天加 xiao |
| `mus_shunshui` 顺水，约 100 秒，不循环 | qin zheng ruan lead drum pad solo | 主题唱全。`sections` 有每段起点和速度（56→112），一段比一段快，再一层层撤，`solo` 只剩一根弦。各层必须同一时刻起播。玩得慢，在 `loops` 列的段落上按小节回绕，交叉 0.12 秒 |
| `mus_qing` 探索，72 秒循环 | base now then | **now 是 759，then 是 725，同一副和声。揭的时候 now 与 then 等功率互换**，松手换回来。进雾只留 base |

乐器是真琴真笛的采样（VCSL，CC0）变形：古琴 = 羊肠弦小竖琴 + 走手音；筝 = 越南筝；阮 = 美式三弦琴；箫、笛 = 木竖笛；鼓 = 真大鼓、框鼓。不是真的古琴。


# 素材与许可总表

“本项目”自己做的内容按 [CC BY 4.0](../../LICENSE-CONTENT.md) 授权，代码按 [MIT](../../LICENSE)；三维人物不在内。

“进包”= 随游戏发到玩家手里。没有任何素材需要付费或联网授权；游戏运行时不调用模型或外部接口。

| 东西 | 来源 | 许可 | 进包 |
|---|---|---|---|
| 诗文原文 | 公版（核对见 SOURCES.md） | 公版 | 是 |
| 剧本、讲解、英译、玩家作诗的句库 | 本项目 | CC BY 4.0 | 是 |
| V2 插画、人物、特写 | 本机用 FLUX.2 klein 4B 生成，提示词在 `tools/art/` | 模型 Apache-2.0 | 图进，模型不进 |
| 手印、爪印等小印记 | `tools/art/marks.py` 程序画 | 本项目 | 是 |
| 放大、抠图、深度图 | Real-ESRGAN（BSD-3）、BiRefNet（MIT）、MiDaS（MIT） | 见左 | 模型不进 |
| V1 三维模型、贴图、立绘、配乐 | 本项目代码生成 | 本项目 | 是 |
| V2 三维人物（图转立体） | 转身图由 FLUX.2 klein 4B 生成 → TRELLIS-image-large 转立体 → `tools/models3d/rig.py` 绑骨 | TRELLIS 代码与权重 MIT；DINOv2、FlexiCubes Apache-2.0 | 成品 .glb 进，模型不进 |
| V2 三维人物（现用，Silk 3.2 改造） | 身子、衣料、手指骨架：用户提供的 Silk 3.2 包（用户用 AI 工具制作，专为本项目）；脸：本机 FLUX.2 klein 4B 照本项目立绘画正面，MediaPipe 认五官，`tools/models3d/silk/` 拼装 | 包由用户提供，包内没有写授权条款；用户已确认可以随游戏公开发布，能不能转授权还没定，见 `LICENSE-CONTENT.md`；FLUX.2 klein 4B、MediaPipe 均 Apache-2.0 | 成品 .glb 进，模型和原包不进 |
| V2 三维人物（12 个孩子、杜甫、中年李白、弹琵琶的人） | 在上一行的模型上由用户用 AI 工具（Astra）返工脸、发、表情，专为本项目 | 同上 | 成品 .glb 进 |
| V2 三维人物第三批（91 人）、第六次（34 人，有的是再修一遍）、八段走路、弹瑟的老虎 | 在我们的模型上由用户用 AI 工具（Astra）返工，专为本项目；口型和小修补由 `silk/touchup.py` 完成 | 同上 | 是 |
| 踩雪、马喷气、马应声三条音效 | 用户用 AI 工具（Astra，OpenAI Sound）合成，`tools/audio/astra_sfx.py` 剪切 | 按生成账户的服务条款；不是实地录音，不是 CC0 | 是 |
| V1 朗诵与旁白 | Kokoro-82M v1.1-zh | Apache-2.0 | 声音进，模型不进 |
| V2 配音（选定后） | VoxCPM2；声音由文字描述造出，不模仿任何真人 | Apache-2.0 | 声音进，模型不进 |
| V2 声景 | ESC-50 里原作者标 CC0 的单条录音，清单见 `tools/audio/cc0_sources.json` | CC0（逐条看过标注；整个数据集另有非商用条款，只取了 CC0 的那些） | 是 |
| V2 乐器采样 | Versilian Community Sample Library | CC0 | 是（混成曲子） |
| 字体 霞鹜文楷、Ma Shan Zheng、Zhi Mang Xing、EB Garamond、Noto Serif SC | 见 `public/assets/fonts/LICENSE-OFL.txt` | OFL 1.1 | 子集进包 |
| three.js、mp4-muxer、webm-muxer | npm | MIT | 是 |
| vite、esbuild | npm | MIT | 否 |

注意：生成图像能否主张著作权，各地说法不一；商用前请自行判断。

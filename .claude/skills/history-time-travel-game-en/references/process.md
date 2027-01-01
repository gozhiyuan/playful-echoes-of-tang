# How Echoes of Tang was made

This is a **record, not a prescription**: what visual formats and tools were used, in what order, and which steps went wrong. Learn from the order and the lessons. Choose your own format, tools and interface.

## 1. Picture: a 3D world, 2D paintings, and 2.5D in between

Neither pure 2D nor realistic 3D. **3D where you can walk; painting where expression and feeling matter.**

| Where | Used | Why |
|---|---|---|
| Walking, finding people, exploring, most hands-on scenes | **Real 3D** (three.js in the browser) | The user explicitly wanted free movement; time, weather and era are easy to change |
| Making 3D look painted | Hand-painted textures, ink lines drawn from depth, paper grain, unrealistic sky light | One set of materials governs everything, so coded and modelled objects sit together |
| Dialogue | **2D busts** with several expressions over the 3D scene | Subtle expression is far more reliable painted, and visible on a phone |
| Emotional close-ups | **2.5D**: a painting with a depth map and a slow push in | One picture gives a camera move, at much less cost than a 3D animation |
| Poem films | Some live 3D, some 2.5D pictures | Computed from time, so they play in the game and export frame by frame |
| Sideways set pieces such as boats | Several painted layers at different speeds, or 3D | Depends whether composition or space matters |
| Two eras | Two layers of one 3D place; tear the picture to show the other | Positions line up, so the change is visible |
| Interface, closing book, share images | HTML and canvas | Crisp text, real layout, PDF export |

**The wrong turn**: the second version began by turning everything into a 2.5D illustrated scroll. The sample was beautiful. The user asked "So is V2 a 2D game now? Can it move?" and that day it went back to 3D, keeping paintings for busts, close-ups and films. **Get the user's approval of the viewpoint and free movement before the sample.** Going back was possible only because the script said who goes where and does what, never how it is drawn.

Do not copy this mix. A story set in one studio can be mostly 2.5D; a city to explore suits 3D. Art and interface must belong to their own era; see `look.md`.

## 2. Tools

| For | Tool | Note |
|---|---|---|
| Code, script, scenes, tests, tooling | Claude Code | One main agent, with helpers during expansion |
| The game | Plain JavaScript, three.js, Vite | A static site, no backend |
| Script | Our own `.story` text format | Readable, editable without code, automatically checked |
| Scenes, animals, most props | Built in code | Small downloads; era, hour and weather adjustable |
| 3D characters | A base body, then face, hair, colour and expressions remade from the portrait and rigged; finally refined by Codex Astra 6.3 | See "Four rounds" below |
| Illustrations | FLUX.2 klein 4B run locally, then upscaled, cut out and given depth | One style file for all; each person follows one master portrait |
| Recitation and narration | VoxCPM2, locally | Only a person can judge it |
| Music and effects | Synthesised in code, plus CC0 samples | Sources logged one by one |
| Seeing the result | Playwright with a real browser, real keys, screenshots, recordings | The maker must look at the pictures |
| Review | The user's play, plus another model watching clips | Finds what you no longer see |
| Release | GitHub → automatic Cloudflare deployment | The site follows `main` |

## 3. The order

1. **A first version that reaches the end, from one sentence.** One request, about two and a half hours, prologue to four endings, very rough. Shared contracts first (script format, positions, actions), then scenes, story, sound and films in parallel.
2. **Let people play and take the criticism.** The worst two: "like an electronic textbook" and "people stand still; what they say isn't acted". Hence "fun first" and "show, then say".
3. **Rethink, do not patch.** A new core verb (peel to see another year), consequences, four endings and a personal novel went into the bible.
4. **Make only one sample.** The strongest place, done properly in picture, play, dialogue and consequence, and approved before expanding. The visual format was not questioned clearly enough here; it surfaced after expansion had begun, and the sample and several chapters were redone.
5. **Expand in parallel.** With rules in files, one chapter or one line each (`team.md` has the nine waves and 59 helpers). Assets began as stand-ins and were replaced when files arrived, so the script never waited.
6. **Replace assets.** Pictures, characters and sound in batches, each after the user chose from two or three samples.
7. **Test it as a product.** Thousands of random runs for dead ends, real keys from start to finish, a screenshot per line, performance at phone settings.
8. **Ask outsiders to watch clips.** Several per chapter; each comment answered as changed or not, and why.
9. **Check again after release.** Desktop was fine, but phone characters were grey because the host could not serve names with `@`. Local tests cannot find that. Play the live site at both sizes.

## 4. Characters took four rounds and the most effort

| Round | Method | Result |
|---|---|---|
| 1 | Low-poly people in code | Fast and enough to play the whole story; like clay figures, no expression |
| 2 | Turnaround drawings → TRELLIS into 3D → rigging | Like the paintings; fingers and faces failed up close |
| 3 | Existing bodies and cloth, with face, hair and expression remade from portraits | The whole cast in one batch; children looked like small adults |
| 4 | Refined by a dedicated modelling tool, then checked for skeleton, expression, walking and sitting | In use now |

- Round 1 was not wasted: script and scenes did not have to wait. **With names and skeleton unchanged, models can be replaced in bulk**, which saved all the staging.
- Close views rely on 2D busts. 3D people need only look good at middle distance; do not spend early time on faces.
- Make a light phone version of everyone.
- Give outsourced work acceptance criteria. Check each one on return, send back failures, and do not accept something merely because it is newer.

## 5. What it cost

Five and a half days, about 79 working hours, 59 helpers, about 19.6 million tokens written. The first version took only two and a half hours: **playable is quick; fun and beautiful take the time.** So spend a little on a sample before discussing the whole.

## 6. What we would do differently

- Settle viewpoint and movement on the first day, with a picture and a walkable grey-box for the user.
- Send two or three designers before any builders, and a critic who has not read the bible after every wave.
- Write the bible and sample first; do not rush to cover the whole story.
- Let the user hear voices earlier, before the whole script is recorded.
- Deploy an empty shell in the first week and open it on a real phone.
- Record asset licences the same day.

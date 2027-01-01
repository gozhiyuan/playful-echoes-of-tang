# Choosing technology, and what you can borrow from Echoes of Tang

This is a toolbox, not a requirement. Settle the concept, viewpoint and look first, then see whether anything here fits.

## How to judge

| The game | Usually suits |
|---|---|
| Exploring, walking, one place in several eras | 3D: your own with three.js, or the Echoes of Tang engine |
| One or two rooms, carried by faces, talk and evidence | 2D or 2.5D: canvas, PixiJS, or plain HTML and CSS |
| Platforming, stealth, management, grids | A ready 2D framework such as Phaser |
| Letters, case files, a lot of text | An ordinary web page with a small script format; quicker than a game engine |

Writing your own is not necessarily slow. In testing, a small game without any existing engine went from concept to playable in just over forty minutes. Borrowing saves you lighting, movement, saves and phone controls. The price is that its habits come along.

Whatever you choose, have these:

- Script separate from code: readable text that can be edited without touching the program and checked automatically.
- The script says who goes where and does what, never how it is drawn, so the visuals can change without a rewrite.
- Save, load and restart. Only add save fields, never change them, so old saves keep working.
- People, places and assets are known by name. A new file is picked up automatically and a stand-in covers a missing one.
- A way to drive the game from outside, for automated play.
- Open it on a real phone once in the first week.

## Borrowing from Echoes of Tang

Repository: https://github.com/gozhiyuan/playful-echoes-of-tang (code under MIT). Three ways, from least to most:

1. **Only study it**: the script format, automated play, films computed from time, turning choices into a book. Then write your own.
2. **Take parts**: saves, movement and pathfinding, camera, staged dialogue, play-testing tools.
3. **Take the whole engine and add your own book.** This is the fastest to get running, but the interface, type, vocabulary and mini-games all look Tang. **Replace the interface** before you call the game its own. You may leave it while testing the story, if you tell the user it is a stand-in.

For the third:

```bash
git clone https://github.com/gozhiyuan/playful-echoes-of-tang <new-game> && cd <new-game> && npm ci
node tools/new_book.mjs <id> --title "Title" --en "English Title" --craft job --relic object --era date --place place --host person --now modern-place
node tools/check_book.mjs <id>             # jumps, positions, sources, missing glyphs, remaining placeholders
EOT_BOOK=<id> npx vite --port 5180         # play; refresh after edits, restart after adding files
MODES="mode:win/lose" BASE="http://localhost:5180/#dbg" node tools/bot.cjs 3 ch0 end all 60   # random play; list every result a mode can give
node tools/play_book.cjs --out out/p1 --pick "words in a choice" --secs 170   # real keys, one screenshot per line; --phone for phones
EOT_BOOK=<id> npm run build
```

Read the repository's `CLAUDE.md` and `docs/NEW_BOOK.md` first. Script commands are in `docs/CONTRACT.md`, staging in `docs/V2/STAGING.md`, scenes in `docs/SCENES.md`, characters in `docs/ASSET_PIPELINE.md`. These documents and the tools' messages are in Chinese: the placeholder marker is “待写”, and the 45-character line limit is for Chinese (about 90 letters in English). Put the new game in its own repository. Do not edit the original, whose main branch deploys itself.

**What looks Tang and must be replaced**

| Existing | What to do |
|---|---|
| Rice-paper dialogue, brush-stroke choices, seal name tags, scroll menus | Redo them following `look.md`; they are in `src/ui/` and its stylesheets |
| Interface words | `words.js` covers some; the rest are in `src/ui` |
| Brush fonts | Replace them. Fonts contain only the characters in use, so rebuild the subset; `check_book` reports missing Chinese characters |
| Ink outlines, paper grain, blue-green light | Change them in post-processing and materials to suit the new style |
| Poetry duel and poem writing | They never appear unless the script calls them. If you need a contest, write one from this era's skills |
| Chinese buildings, ward walls, lantern towers | Build new ones; trees, rocks, water and hills are neutral |
| Characters and crowds | All in Tang dress; stand-ins for a sample only |
| The closing novel | Change its layout and cover, or make something else to take away |

Licence: keep its `LICENSE` and copyright line. Credit its art, music and text as `LICENSE-CONTENT.md` says. **Its 3D character models may not be used in other games.**

### Confronting a suspect with its script format

Record each clue as a flag; the confrontation choice appears only when the player has enough. No new mechanic is needed:

```
## ch1_well
@act me crouch 1.4
: There is a fresh rope mark on the well, slanting left.
@set clue_rope

## ch1_confront
Innkeeper: I was in the shop all night. I never went out.
? Ask about the rope mark {if flag.clue_rope && flag.clue_lefthand}
  Me: The rope slants left. You are the only left-handed man on this street.
  @set case_truth
? Believe him for now
  @set case_wrong
```

With `{if …}` the choice stays hidden until the condition is met. With `{need … "one thing missing"}` it shows as locked. The format is just as usable in an engine of your own.

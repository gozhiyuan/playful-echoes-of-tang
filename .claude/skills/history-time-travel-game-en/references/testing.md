# Testing, outside review and the release check

## Fast to slow

| When | Do | It catches |
|---|---|---|
| After every edit | A static check, a few seconds | Broken jumps, unreachable chapters and endings, entries without sources, placeholders, missing glyphs |
| After every chapter edit | Random automated play, many times | Dead ends, blocked paths |
| After finishing a chapter | Real keys from start to end, a screenshot per line, each one looked at | Whether it can be walked, whether it drags, what is hidden |
| After changing foundations | The whole test suite | Things that used to work; old saves |
| After building | Play the built files from a local server | Faults that appear only after release |

The first three are small tools. **Write them during the sample.** A few dozen lines each is enough, and you will use them every day. If you borrow the Echoes of Tang engine they already exist; see `engine.md`.

- Random play rushes through walking and skips mini-games. "It got through" does not mean a player can. Make it cycle through every result of each mini-game, or some branches will never run.
- **Read the routes it took**, not only whether it reached an ending. Only there will you see that the best ending can be had without its clue, or that talking to the wrong person first loses it.
- Play every ending and every mini-game result for real at least once. Report any you did not reach.
- Make sure you are testing the new version, not files the development server still holds.
- Split slow checks and run them together. Do not edit files while they are being tested.
- Add a few fixed tests for your own game: every ending reachable, old saves load, quotations exact.

## Phones

Set a budget before making content: draw calls, triangles and textures per place. When it stutters, give things up in this order: shadows, post-processing, distant people, resolution. An emulator only checks layout. Ask the user to try a real phone, and say so if nobody has.

## Outside review

You stop seeing your own work. At each milestone, give an outsider or another AI a review pack:

- Video clips at normal speed, played with real keys, with walking and waiting left in, and different choices in each chapter.
- One page: what changed, what you want opinions on, known problems.
- Check each comment against the picture and sort it: agreed and fixed, agreed for later, disagreed and why. Comments are advice, not orders, and are often mistaken.
- After fixing, record the same passage again and put the two side by side.

## Before release

- Start from a clean browser with no save and reach an ending.
- Try saving, continuing, restarting and exporting what the player takes away.
- No blank screen when offline or on a slow connection.
- Every history entry has a mark and a source.
- The licence list is complete, with nothing unconfirmed among the assets others may reuse.
- Before making the repository public, scan its whole history for keys, email addresses, locations in photos, private links and conversations not meant to be seen.
- Put what was not checked in the release notes.

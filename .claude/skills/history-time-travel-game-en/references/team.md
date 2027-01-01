# Working with several agents

## What Echoes of Tang actually did

59 helpers in nine waves, about 19.6 million tokens written. **This was not planned in advance. After each time the user played, the next wave was sent at the biggest problem.**

| Wave | Agents | Who did what | Why then |
|---|---|---|---|
| 1 First version | 15 | Story 3, scenes 3, poem films 2, and one each for portraits, character models, sound, interface, poetry duel, novel export, mini-games | The director fixed the interfaces first, then everyone started together; playable end to end in two and a half hours |
| 2 After the criticism | 8 | Staging 2, character rebuild, street life, challenges, films, map quests, side stories | The user said "like a textbook" and "people just stand there" |
| 3 Catching up | 5 | Lead character models, three films redone, source texts checked, film scripts 2 | Outsiders had reviewed the films |
| 4 Second sample | 3 | Poem writing, voice auditions, sample script; the director built the picture and engine | One piece, done properly, before anything else |
| 5 Expansion | 4 | One to three chapters each | The sample had passed |
| 6 Back to 3D | 3 | One or two chapters each | The wrong visual format had been chosen; it should have been settled before the sample |
| 7 Making it fun | 10 | Automated tests, hands-on world, movement and camera, poem writing, script by halves, two side stories, hidden content, **1 read-only critic** | It worked, but was not fun enough |
| 8 Acting it out | 8 | Hands and sitting, animals, close-up review, restaging chapters 5 | Things were said but not shown |
| 9 Finishing | 3 | Audio notes, handing objects over, skip and chapter-end animation | Worked through review notes one by one |

What we learned:

- **Only the director had thought about the design when 15 builders were sent out.** That is why the first version felt like a textbook. In a new game, move effort forward: several designers first, then builders.
- **The read-only critic is the best value.** They change no code; they only play and find fault, ideally without having seen the bible. We sent one only once. Use one at the end of every wave.
- **One person should unify how everyone speaks.** Scripts written in parallel always drift apart.
- Do not expand until the visual format, the interface and free movement are settled. Waves 5 and 6 did the same work twice for that reason.

## How to staff a new game

A suggestion; adjust it to the subject and budget.

**Sample (10–15 minutes): the director plus 6–8 helpers, usually no more than 3 at a time**

1. Two or three designers in parallel, unable to see each other. Give them the same request and different starting points (a person, a craft, a surprising fact). Each returns one concept card. The director chooses and writes down why.
2. One historian and one art and interface designer in parallel. The first returns sourced notes; the second returns three visual directions and a clickable interface mock-up.
3. The director assembles the bible and shows the user. Once approved, one builder (or the director) makes the sample; a separate writer is optional.
4. One critic, who gets the game but not the bible. Ask for three places they wanted to skip, three they did not understand, and whom they remember.
5. The director fixes it, plays it through and hands it to the user.

**Full game: three waves of 4–8**

1. Content: one chapter each, covering script, scene and positions together. Shared foundations belong to one person only.
2. Quality: one each for staging, mechanics, sound, phones and automated play, plus a critic.
3. Finishing: work through the notes one by one, with about three people.

Without subagents, take the roles in turn in the same order. Put other work between writing the bible and criticising, so you can come back with a player's eyes.

To estimate cost: including what the director wrote, Echoes of Tang averaged about 330,000 tokens written per helper. Sample helpers do less. Tokens read are extra and far more than those written.

## The brief

Helpers cannot see the earlier conversation, so every brief must be complete:

1. The goal, and what counts as done.
2. Required reading: the bible, the interface contract, documents for their part.
3. **What is fixed, and what they decide.** Say so explicitly where you want their judgement, or you will get the safest option back.
4. Which files they may change. If they truly must touch others, it goes in the report.
5. Where to work: their own `git worktree`, branch and port.
6. Machine limits: browsers at once, time per command, disk left.
7. Which checks to run and which screenshots to look at before handing in.
8. The report: what was done, how it was checked with the raw result, doubts, what is unfinished, assets needed.

## What the director does

- Write the shared rules and contracts before briefing anyone: script format, names of people and places, save fields, interface parts. When a rule changes, tell everyone.
- Merge in small steps, with the main line playable after each.
- Do not take reports on trust. Open the changed part and look.
- Keep one progress file: done, checked, missing, next. If the session ends, the next one can continue from it.
- Pause after each wave. What is the biggest problem now? Send the next wave only at that.

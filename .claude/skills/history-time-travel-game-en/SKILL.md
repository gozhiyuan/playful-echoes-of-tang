---
name: history-time-travel-game-en
description: 'Take one line of an idea to a released game in which a modern person travels into a historical era. Gives the essence and full workflow proven on Echoes of Tang: concept, research, playable sample, how many agents per wave, who designs, builds and criticises, testing, release. It does not prescribe engine, art, interface or mechanics; the agent chooses those to suit the subject. Any era or country (Renaissance Florence, ancient Rome, Edo, Victorian London, Song China), any modern hero, anyone they meet: a detective solving a case, a doctor saving lives, a visit to one''s own great-grandmother. Use it whenever the user wants a history time-travel game, says "something like Echoes of Tang" or "a modern cop goes back to ancient Rome", or wants to plan, staff, build, test or ship one, even if they name only a period or city and never mention a skill. English edition; use history-time-travel-game when the user writes in Chinese.'
---

# History time-travel games: the essence and the workflow

This skill teaches **how to make this kind of game**. It is not a kit for reskinning Echoes of Tang. Keep the process and the essence below. The engine, art, interface, mechanics and technology are yours to choose.

## The essence: keep these whatever else changes

1. **A modern person brings their own skill to the past.** Their job decides what they notice and what the player does again and again.
2. **The player gets to know people; it is not a tour.** A few people worth caring about: famous, ordinary or invented.
3. **There is one thing the player does by hand.** One verb, from start to finish, with a different meaning each time.
4. **What the player did comes back.** A chapter or several decades later, they see the result for themselves.
5. **What history recorded cannot be changed. The player owns only what it left out.**
6. **True and invented are told apart**, gracefully: recorded, disputed, imagined.
7. **Endings come from choices made all along the way**, not from the last question.
8. **The player leaves with something only they have.** In Echoes of Tang it is a novel written from their choices. Elsewhere it could be a case file, a bundle of letters, a map or a tune.
9. **The look and sound grow out of that era.**

## What you decide

Think each of these through for this subject, choose, and put a one-line reason in the game bible. **What Echoes of Tang chose is only one example.** If you choose the same thing, be able to say why this subject needs it too.

| Decide | Consider |
|---|---|
| Genre | Drama, detection, management, stealth, letters, seafaring: follow the hero's job |
| Viewpoint, and whether the player walks around | Does it happen in one room or across a city? Is it comfortable on a phone? |
| Technology | The web is the easiest to share. 3D, 2D, 2.5D or illustrated text can all work |
| Engine | Write your own, use a framework, or borrow parts of Echoes of Tang. `references/engine.md` helps you judge |
| Core verb and mini-games | Look in the crafts of that era and that trade |
| **Interface** | New for every subject: dialogue box, choices, menus, map, type, buttons. See `references/look.md` |
| Art style, music, voices or none | Look at the era's own pictures and instruments |
| What the player takes away | What would this trade leave behind? |
| How many agents, and who does what | See the next section |

**Every example, table and number in this skill is only a reference.** Examples show how to think; they are not a menu. Counts of chapters, endings, minutes and agents are starting suggestions, to be changed when the subject needs it. When in doubt, go by the essence and by what passing looks like, not by the examples.

If the user specified something, follow it. Otherwise decide, say what you decided, and keep going; do not hand the user a form. Ask only about what would overturn the whole project, such as whose story it is.

## Who does the work: how many agents, doing what

You are the **director**: you set the direction, write the rules, brief, merge, play the game yourself and talk to the user. Scale the other roles to the project. If subagents are not available, play each role yourself in the same order, and tell the user that the ideas were not independent and the critic was not an outsider.

| Stage | Suggested | Who does what |
|---|---|---|
| Concept | 2–3 designers who cannot see each other | One different idea each; the director picks one and may borrow from the others |
| Research and look | 1 historian, 1 art and interface designer | Sourced notes; three directions for picture and interface |
| Sample | 1 builder, plus 1 writer at most | A few hands getting a small piece right |
| Criticism | 1 read-only player and editor | Has not seen the bible; says what drags and what confuses |
| Expansion | 4–8 | One chapter each, or one line each: mechanics, art, sound, tests |
| Polish | 3–5 | Staging, phones, sound, automated play, review notes |

Before you start, tell the user how many agents you plan to use, because each one costs money. Do not launch a large group without their agreement. `references/team.md` has the nine waves Echoes of Tang really used and how to write a brief.

## Nine steps

Pass each step before going on, because every later step magnifies earlier faults.

| Step | Do | It passes when | Read |
|---|---|---|---|
| 1 Concept | Choose among several ideas: hero, core verb, emotional question | You tell a stranger one sentence and they ask "and then?" | `references/concept.md`, `references/characters.md` |
| 2 Research | People, timeline, disputes, sources | Every entry is marked recorded, disputed or imagined and names its source; what you could not check says so | `references/history-writing.md` |
| 3 Bible | Rules, voices, chapters, ending conditions, and every decision above | `assets/BIBLE.template.md` is filled in and nothing contradicts | Same |
| 4 Look | Two or three directions for picture and interface, plus a grey-box to walk or click through | With all text covered you can still tell the era; the user approves | `references/look.md` |
| 5 Sample | One place, two or three people, one mechanic, one real consequence, 10–15 minutes | You played it through and looked at every screenshot; the user wants more | `references/staging.md`, `references/testing.md` |
| 6 Expand | The remaining chapters, in parallel | Each chapter passes step 5 | `references/team.md` |
| 7 Assets | Swap in art, characters and sound in batches | Each person is recognisable every time; every licence is logged | `references/assets.md` |
| 8 Polish | Random automated play, real key presses, screenshots, outside review, fixes | No dead ends, nothing said but not shown, smooth on phones | `references/testing.md` |
| 9 Release | Licence, presentation, deployment, public beta | You opened the live address and played it at desktop and phone size | `references/ship.md` |

- If the user wants only a plan and no code, stop after steps 1–3. Deliver one Markdown file, with step 4 described in words (if they want to see it, make a clickable interface mock-up) and a page on how many agents you would use and for what. Give each rejected idea two sentences and the reason. Until the user has approved the idea, fill in the concept, rules, people, core verb, chapters, endings, interface and staffing; keep the storyboard to what makes sense of it, and leave flag names, positions and the glossary for later.
- If the user did not say how big, make the sample first. If the sample is not fun, the full game will not be.
- If you are picking up unfinished work, read the bible, the progress file and the test results, then continue. Do not start over.
- To see how this went in practice, mistakes included, read `references/process.md`.

## Rules that always apply

Each of these was paid for with rework:

- **Fun first, then teaching.** Players called the first version "an electronic textbook", because they only stood and listened. Start with a small, concrete trouble and hide the learning inside it.
- **Show it, then say it.** Any action, object or sound that is mentioned must be there. "He hands you a cup of wine" means a cup really reaches your hand.
- **Never invent a source or a quotation.** Quote exactly. If you cannot find it, mark it unchecked and say where you looked. One error here costs the whole game its credibility.
- **Consequences must be visible.** A tree has grown, or someone mentions what you did. That beats "Affection +5".
- **Label fiction gracefully.** "Imagined for this story" or "the records are silent", not "we made this up".
- **It is not finished until you have played it.** Passing checks only shows that nothing is broken. Look at the screenshots and press the keys.
- **Always have a playable version.** After every merge the game still runs from start to finish.
- **Report honestly.** Say so if nobody has listened to the audio or tried it on a real phone.

## Working with the user

- Give them something to see or play at every stage. Do not save it all for the end.
- Show two or three directions for art, interface and sound before producing in bulk.
- Ask before using paid services, launching many agents, making a repository public, releasing, or changing a licence. "Keep polishing" is not permission to release.
- When the user cannot name what is wrong ("the people feel stiff"), look at that moment yourself, turn it into something fixable, and show before and after.

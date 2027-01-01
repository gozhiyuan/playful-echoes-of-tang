# Research and script

## Research

1. Make three lists: people, events, objects. For each entry write the claim, the source, how reliable it is and how you plan to use it.
2. Prefer original texts, museum records, scholarly editions, and university or museum pages. Use an encyclopedia only to find leads. For Western subjects try university text collections, the Internet Archive, Project Gutenberg and museum collection pages; for Chinese ones, Wikisource, the Chinese Text Project and museum sites. A session's network often cannot open them. GitHub has public text collections to compare against, but they are not critical editions; say so.
   Record how far you checked: **read** (you saw the original text), **summary** (only a search result or a retelling), **unchecked**. Details, numbers and quotations may be marked recorded only if you have read them.
3. If you cannot find or open something, write "unchecked". Never fill in a page number from memory.
   If source sites are blocked, write the sample from search summaries, and say of each entry "cited via X; original not seen". Give the user a list of what is unchecked with the titles to look up. It must be filled in before release. Large facts that several independent secondary sources agree on (this person, this year, this place) may be marked recorded, if the entry says the sources are secondary.
4. Compare quoted poems, letters and diaries word by word against two independent sources. If versions differ, choose one and note the other. Name the translator of foreign texts. Translations have copyright; if you translated it yourself, say so.
5. Living people, descendants of recent figures, religious and ethnic conflict, colonialism and war: avoid flippancy, give the different positions, and tell the user when you are unsure.

"Unchecked" and "disputed" are different. Unchecked means we have not looked yet: it lives in the internal table, and a sample shown to the user says "not yet verified". Disputed is for matters where scholars really differ, or only one source exists. Before release nothing may remain unchecked: verify it, mark it imagined, or cut it.

Every history entry carries one of three marks:

| Mark | Meaning | Must have |
|---|---|---|
| Recorded | Reliably documented | A source |
| Disputed | Contested, or a single witness | A source, and which version this game follows |
| Imagined | Our fiction | One sentence on what was imagined |

For every chapter the player sees, an appendix answers "which parts are true?"

## The bible

Fill in `assets/BIBLE.template.md` as one file in the new game's repository. Write the script only after it, because a change to the rules or the voices changes every chapter.

For each main character decide at least: what they want, what they fear, how long their sentences are and their pet phrases, what their hands are always doing, how they change with age, and three sample lines. It is settled only when you can tell who is speaking with the names covered.

## The script

Keep it in readable text, separate from the code.

- One line at a time, about 90 letters at most. Cut literary phrasing, triplets and quotable maxims.
- Within thirty seconds there is a trouble. Do not open with background.
- In every scene someone wants something and someone will not give it.
- If the leads are invented, research is still needed: the era's trades, rules, prices and daily life are recorded, the people are imagined.
- Dialogue does not recite sources. Famous people do not introduce their own biography; they care only about today's problem.
- At least one funny moment per chapter. At the saddest point write only objects, not feelings.
- Goals are plain and say where to go, whom to find and what to do: "Look down the well for him and see how deep it is", not "Seek the truth".
- Before a mini-game begins, say in one sentence how to win.
- At most three choices, each sayable and each reasonable, none obviously right. Record every consequence, and bring at least one back in a later chapter.
- If what the player takes away is text, write it alongside the script, with one version per branch.
- Say that invented poems, letters and pictures are new work for this game, and never mix them with originals.

After each chapter run the automated check, then read it from the top. Delete the first and last sentence of each passage and see whether it is better. It usually is.

## Language

- Finish in one main language, then translate. Writing two at once flattens both.
- Translate the drama, not the words. Rewrite jokes, forms of address and insults.
- Check the line breaks on a narrow screen.
- Keep one list of player names, spellings of historical names and translated names.

## Cultural care

Do not mistake your own culture's view for the common sense of that time. Show religion, slavery, colonialism, gender and class as they were, without prettifying them or using them as exotic scenery. Give ordinary people names, work and plans of their own. Where unsure, look for local sources, and tell the user that nobody with expertise has reviewed it. Other periods of the same country need research too: clothes, houses, objects and forms of address do not carry over.

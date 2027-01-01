# Licence, repository, release

## Licence

Ask what the user wants before choosing. It can change until publication; what has been given out cannot be taken back.

| They want | Code | Script, art, music |
|---|---|---|
| Free use, keeping the copyright notice | MIT | CC BY 4.0 (visible credit) |
| Changes must stay open | AGPL-3.0 | CC BY-SA 4.0 |
| No commercial use | No open-source licence fits; reserve all rights | CC BY-NC 4.0 |

MIT is among the most permissive. It requires the notice in copies, not the author's name on the product. Visible credit comes from the CC BY part. This is not legal advice; for commercial contracts see a lawyer.

If you borrowed code or assets, keep the notices and credits their licence asks for. For Echoes of Tang see `engine.md`; **its 3D character models are not included in the licence**.

## Repository

- The README opens with a playable link, two or three real screenshots, a one-sentence introduction and whether it is a beta. Then how it was made, how to run it, how to contribute and the licence. Count numbers from records; do not estimate.
- `CONTRIBUTING.md`, a bug form (chapter, device, browser, screenshot) and a history correction form (source required).
- Begin with a `-beta` tag and a pre-release. Many sessions cannot push tags or change visibility. Tell the user where to click on the website instead of finding a way around.
- Scan the history before going public (see `testing.md`).

## Deployment

If it can be a static site, do without a backend: cheaper, and less to break. Any host works, and automatic deployment from the main branch is the least effort.

Get clear agreement before releasing, publishing or connecting a domain. Afterwards open the address and play from the beginning before you say it is live. Play at desktop and phone size: phones used a separate light model. When Echoes of Tang first went live, those file names contained `@`, the host bounced the address back and forth, and everyone became a grey blob on phones while desktop was perfect and local tests saw nothing. Requesting every built file from the live site would have found it.

## Promotion

Prepare four lengths: one sentence, one paragraph, one page, and a making-of for technical readers. Describe one specific moment ("the piece of wood you put under it is still there decades later") rather than listing features. Do not write what was not tested or imply what does not exist.

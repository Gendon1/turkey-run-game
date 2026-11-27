# turkey-run-game

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Gendon1/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Gendon1/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Gobble Getaway** — a turkey escape game. Thanksgiving is coming, the oven is already warm, and one turkey has decided not to be dinner. Outrun the farmer across the farmyard, through the barn and into the kitchen, jump fences and hay bales, slide under swinging carving knives and low beams, grab corn on the way, and reach the safety of the woods 1500 metres down the track. Stumble, and the farmer closes in — three stumbles and he has his bird.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network: everything the game loads lives under `game/`.

## How it plays

- **SPACE / ↑ / click** — jump. Hold for a slightly higher jump; a jump pressed just before landing still counts.
- **↓ / S** — slide under carving knives and low beams.
- **P** — pause. **M** — mute the synthesized sounds.
- Three lives, shown as hearts. Each hit lets the farmer gain ground; a clean stretch of six hazards lets the turkey pull away again.
- Score comes from distance, corn (+50), golden feathers (+150) and clean hazard clears. The best score is kept in the browser.
- Three stages — the Farmyard, the Barn, the Kitchen — each with its own scenery and dangers, and the pace quickens as the run goes on.
- Win by reaching 1500 m: the woods. Lose by running out of lives or letting the farmer catch up. Both end screens show the run's stats and restart on SPACE or a click.

## What's in the repo

- `game/` — the game itself: `index.html` plus one ES module per job under `game/src/` (tuning, random, sound, input, turkey, farmer, level, world, render, screenshots, boot). All art is drawn on canvas and all sound is synthesized with Web Audio, so the game needs no asset files at all.
- `screenshots/` — three renders of the game taken in a browser: the title screen, a run in play, and the caught end screen.
- `main.ts` — the hand-in program: it copies `game/` and `screenshots/` to the output folder and writes `dossier.json` with the vendored make.fun library. Run it with `MAKEFUN_OUTPUT_DIR=out node main.ts`.
- `serve.ts` — the little static server used for local play and screenshots.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## Screenshots

The shots are staged, not faked: opening the game with `?shot=start&seed=1`, `?shot=play&seed=1` or `?shot=end&seed=1` plays the real rules forward with an autopilot and paints the frame the game itself produces, so every screenshot is a genuine render of the game's own code. A fixed `?seed=N` replays the same farm every time.

---

<sub>Entered on [make.fun](https://make.fun/?ref=qbk7h1vw&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>

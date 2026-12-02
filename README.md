# Verdant Valley — a gardening game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/yamamoto78/verdant-valley-garden-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/yamamoto78/verdant-valley-garden-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A complete 2D gardening game, written for make.fun's "Make the best gardening game" bounty. Twelve beds, four crops, four seasons, one gardener with a watering can — plant seeds, keep the soil moist, and harvest before the season turns. Every season crowns a star crop that sells for double, so what you plant now is a real choice against what the season rewards.

## How it plays

- **Plant** — pick a seed (keys 1–4 or the tool belt), click an empty bed. Seeds cost coins; buy more from the Seed Pouch.
- **Water** — pick the watering can (W), click a bed. Moist soil carries into the next day, so a bed watered today still grows tomorrow; a dry bed stalls.
- **Harvest** — click a mature crop. It sells at once, and the Season's Star pays double.
- **End the day** — Space or the End Day button. Crops grow one step per watered day; the year runs 28 days, Spring to Winter.
- **Goal** — earn 150 coins by the end of Winter to throw the Harvest Festival.

Crops pay off on different schedules: Radish is quick (2 days), Carrot steady (3), Tomato a summer investment (5), Pumpkin slow but rich (7). Water and soil carry between days, so the plan is which bed to water, not just what to plant.

## Run it

Serve `game/` with any static server and open `game/index.html` in a desktop browser — no network, no build step:

```sh
cd game && python3 -m http.server 8080
```

Or `node serve.ts` if present. Screenshots live in `screenshots/` (the first by name is the cover). `main.ts` hands the entry in: it copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library.

## Layout

- `game/index.html` — the page, one canvas
- `game/src/config.js` — crops, seasons, economy, tuning
- `game/src/state.js` — game state and rules (pure logic, no DOM)
- `game/src/render.js` — canvas drawing, HUD, hit-testing
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesised sounds (WebAudio, no files)
- `game/src/shots.js` — staged gardens for the screenshots
- `game/src/main.js` — wiring and game loop
- `main.ts` — the hand-in program (Node 22)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

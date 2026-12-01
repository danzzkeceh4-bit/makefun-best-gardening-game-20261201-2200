# 🌻 Kebun Senja

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/danzzkeceh4-bit/makefun-best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/danzzkeceh4-bit/makefun-best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A cozy 2D top-down gardening game, built for the [make.fun bounty](https://make.fun/bounty/best-gardening-game-20261201-2200) **"Make the best gardening game"** (pool $100).

Tend a small garden at dusk: hoe the beds, plant seeds, water with your can, watch crops grow through four seasons, harvest when ripe, and sell the yield at the market stall to buy more seeds.

## How to play

| Key | Action |
|-----|--------|
| `1`–`4` | Tools: Hoe · Seed · Watering can · Harvest |
| `Q` / `E` | Cycle seed type |
| `N` | Sleep — end the day, crops grow overnight |
| `J` | Sell all harvested crops at the market stall |
| `P` | Pause · `M` | Mute |

- Crops only grow while the soil is moist — water them, or wait for rain.
- Four seasons × 7 days: **Semi, Panas, Gugur, Dingin**. In **Dingin** only carrots and sunflowers grow; in **Panas** the soil dries twice as fast.
- Crops: **Tomat** (12 coins), **Wortel** (8), **Labu** (20), **Bunga Matahari** (15).

## Run it

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

Or open `game/index.html` directly from a static server. The game runs fully offline — vanilla JS + canvas 2D, no libraries, no network requests, all art drawn procedurally.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.

## Screenshots

| File | Scene |
|------|-------|
| `screenshots/1-start.jpg` | Freshly hoed beds, seed panel, Semi Day 1 |
| `screenshots/2-tumbuh.jpg` | Crops at stages 0–3, watering can in hand |
| `screenshots/3-panen.jpg` | Ripe harvest, full inventory, Panas season |
| `screenshots/4-musim.jpg` | Gugur season, market stall, stocked seeds |

## License

MIT — see [LICENSE](LICENSE).

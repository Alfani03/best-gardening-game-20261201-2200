[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Alfani03/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Alfani03/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Sunpetal Acres

A tiny original gardening game for the [best-gardening-game-20261201-2200 bounty](https://make.fun/bounty/best-gardening-game-20261201-2200) on make.fun.

Plant five original crops in 32 garden beds, water them every day, clear
pests and weeds with the trowel, and harvest when ripe. Crops pay off on
different schedules — fast Sunpetals fund slow Star Squashes — and the
season's favourite crop sells for +50%. Water and soil moisture carry
between days; winter growth runs at half speed. One year lasts 28 days
across Spring, Summer, Autumn and Winter, shown on the season calendar.

## Play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and
open http://localhost:8080). Click a seed card to buy seeds (keys 1–5),
click a bed to plant, water (Z), harvest (X) or clear (C). Space ends the
day. All art, sounds and music are original and generated in code — no
files are loaded over the network.

## Layout

- `game/index.html` — the page
- `game/src/config.js` — crops, seasons and tuning
- `game/src/world.js` — garden rules: planting, watering, growth, days
- `game/src/render.js` — canvas painting: beds, plants, inventory, calendar
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesised sounds and music
- `game/src/shots.js` — deterministic screenshot scenes
- `game/src/main.js` — boot and game loop
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes `dossier.json`)

## License

MIT — see [LICENSE](LICENSE).

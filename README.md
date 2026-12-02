# Sunpatch Garden
[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Alfani03/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Alfani03/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

An original gardening game for the [make.fun bounty](https://make.fun/bounty/best-gardening-game-20261201-2200): Mira tends her hillside garden through a full year of 28 days and four seasons.

Plant five original crops (Sproutbean, Sunpetal, Ember Carrot, Dewberry, Moonmelon) in 24 beds, water them with the watering can — crops only grow on damp soil, and water carries between days — clear weeds and aphids with the hoe to earn compost, feed growing crops, and harvest ripe ones for coins. Each season pays one crop +50%, rain waters every bed for free, dry spells parch the soil, and the year ends after Day 28 with a gardener rating. Earn 150 coins to reach the goal.

## How to play

- **1-5** select tools: Plant, Watering Can, Hoe, Compost, Harvest (or click them)
- Click a bed to use the selected tool; click a seed in the shop to buy/select it
- **Space** ends the day — watered crops grow overnight
- **H** help, **M** sound, **R** restart

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or build the hand-in output:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots in `screenshots/` are real renders of this game's own code in a desktop browser (`?shot=start|cover|harvest|end`). All art and sounds are original and drawn/synthesised in code — no assets, no network.

## License

MIT — see `LICENSE`.

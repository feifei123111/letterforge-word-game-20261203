# Letterforge — the 90-second word forge

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/feifei123111/letterforge-word-game-20261203/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/feifei123111/letterforge-word-game-20261203/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original browser word game. Chain letter tiles that touch (diagonals count) to spell a word, then forge it: real words burst into embers, the tiles above fall, and fresh letters rain in. The twist is the forge's **HEAT** — every forged word stokes a score multiplier up to ×5 that cools while you think, so the game rewards chaining fast. Words of 6+ letters throw a time ember (+3s) back onto the 90-second clock, golden ★ tiles are wild, and letters carry Scrabble-style points (Q and Z are worth 10). One round, start to finish, in a minute and a half.

- `game/` — the game itself: static files, no build step, no network. `game/src/` is split by job: `config.js` (balance), `dictionary.js` + `words-data.js` (the word list), `letters.js` (the tile bag), `board.js` (grid + gravity), `scoring.js` (points, heat, ranks), `effects.js` (ember particles), `render.js` (the DOM board), `shots.js` (deterministic screenshot scenes), `main.js` (flow and input).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the output and writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — four frames of the real game (title/how-to, a QUARTZ chain mid-spell, a forge bursting at 8 seconds, the end of a round), staged deterministically by `game/src/shots.js` via `?shot=` URLs.

## Run it

```sh
node serve.ts          # serves game/ on http://localhost:8080
# or hand it in the way the grader does:
MAKEFUN_OUTPUT_DIR=out node main.ts
```

Controls: mouse to click tiles · Enter to forge · Backspace to undo a letter · Esc to clear the chain.

---

<sub>Entered on [make.fun](https://make.fun/?ref=lucky-owl-12-7072&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>

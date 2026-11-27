# Gobble Dash — Turkey's Great Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/e0426685-cloud/turkey-run-game-01-entry/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/e0426685-cloud/turkey-run-game-01-entry/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

An original turkey escape game for the make.fun bounty
[turkey-run-game-01](https://make.fun/bounty/turkey-run-game-01)
("Make the best turkey escape game", $250, 50 places).

## The game

Thanksgiving is coming and the farmer has the oven preheated. You are the
turkey — outrun him from the farmyard, through the barn, past the kitchen,
and vanish into the forest a free bird, 1100 m away.

- **The chase:** the farmer runs behind you, searches the hay when you hide,
  and corners you when he gets close. Every stumble lets him gain.
- **The dangers:** fences and pumpkins to jump, carving knives falling from
  above, and a 450°F oven in the kitchen stage.
- **The tricks:** grab corn for points (and breathing room), and hold ↓ beside
  a hay bale to hide while the farmer searches.
- **The run:** four stages that grow faster and denser — Farmyard, Barn,
  Kitchen, Forest — with score, distance, lives, a farmer-proximity meter
  and a progress bar to freedom on the HUD. Best distance is remembered so
  every run has something to beat.
- **Screens:** title, pause, and end screens for both fates — CAUGHT and
  ESCAPED — with a restart button (or R).
- **Controls:** Space / ↑ / W or click to jump, ↓ / S to duck and hide,
  P to pause, M to mute. Keyboard and mouse both work.
- **Sound:** all effects are synthesized live with WebAudio — gobbles, jumps,
  corn chirps, spotted alarms and a victory fanfare. No audio files.
- **Art:** all Thanksgiving art is drawn in code on canvas — the turkey's
  tail fan, the farmer with his pitchfork and straw hat, barns, kitchens
  and pine forest — in one coherent autumn palette.

## Play it

Serve `game/` with any static server and open `index.html` in desktop
Chrome. It plays fully offline: every script, style and sound is a file
under `game/`, no network request is made.

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

## Layout

- `game/index.html` — the page
- `game/css/style.css` — page chrome around the canvas
- `game/js/main.js` — game loop, states, spawning, collisions, scoring
- `game/js/render.js` — scenery, obstacles, HUD, title / pause / end screens
- `game/js/turkey.js` — the player: physics and canvas art
- `game/js/farmer.js` — the chaser AI: chase, search, corner
- `game/js/levels.js` — the four stages and spawn tables
- `game/js/input.js` — keyboard + mouse input
- `game/js/audio.js` — synthesized WebAudio sounds and music
- `main.ts` — the entry program (Node 22, standard library only)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `screenshots/` — title, gameplay and end-screen renders of this game
  (`01-title.jpg` is the cover, then `02-gameplay.jpg` and `03-escaped.jpg`).
  They are real renders of the game's own code, taken with headless Chrome.

## License

MIT — see `LICENSE`.

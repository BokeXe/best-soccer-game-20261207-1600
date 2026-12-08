# Aurora Fjord Cup

[![competition](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/BokeXe/best-soccer-game-20261207-1600/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/BokeXe/best-soccer-game-20261207-1600/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

A 7v7 soccer game under the northern lights: **Fjordvik Coral** vs **Aurora Teal**
in a fjord-side stadium with aurora skies, snowy peaks, floodlights and a packed crowd.

## Play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static server).
No network, no build step, no external assets — sound is synthesised with WebAudio.

- **WASD / arrows** move, **Shift** sprint (stamina drains and recovers)
- **Z / J** lead pass to the most open team-mate, **X / K** through ball into space
- **Hold Space / L** to charge a shot — power, rise and curl; aim with movement keys
- **C / I** tackle and trigger the team press, **Q / Tab** switch player
- **Mouse click** passes to a point, **T** tactics & stamina panel, **P** pause, **M** mute, **R** restart
- Menu: three difficulties (Rookie / Pro / Legend) and 2 / 4 / 6 minute matches,
  full-time stats, goal celebrations with confetti and a reacting crowd.

## Layout

- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the output and writes `dossier.json`
- `game/src/` — one job per file: config, input, players, ball physics, team AI,
  keeper, stamina, commentary, crowd, audio, match clock, pitch/player rendering,
  HUD scoreboard and the main loop
- `screenshots/` — four real renders of the game (cover, goal, tactics, full-time)

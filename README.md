# Gobble Run — The Great Turkey Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/vnz347/turkey-escape/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/vnz347/turkey-escape/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

An original 2D canvas turkey escape game for the
[make.fun turkey-run-game-01 bounty](https://make.fun/bounty/turkey-run-game-01).

Thanksgiving is coming, and so is the farmer. Run, Gobble, run: jump hay bales
and fences, slide under beams and through haystacks to hide, dodge falling
carving knives, leap over hot ovens and rolling pins — from the farmyard,
through the barn, and out the kitchen window to freedom at 1500 m.

## Play

Serve `game/` with any static server (`node serve.ts`, then open
http://localhost:8080) and play in a desktop browser. No network needed.

- **Space / W / ↑** — jump
- **S / ↓** — slide (also hides you in haystacks)
- **Shift** — dash (pushes the farmer back)
- **P** — pause, **M** — mute, **R** — restart
- Mouse: click buttons and menus

Corn is +10, golden feathers +50, hearts restore a life. Three stumbles and
the farmer catches you. Reach the kitchen window to escape.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.

## License

MIT — see [LICENSE](LICENSE).

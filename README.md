# The Clockmaker's Vault

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/itserwe/clockmakers-vault/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/itserwe/clockmakers-vault/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

A complete point-and-click escape room in the browser: you wake locked in a
clockmaker's workshop at night, and the vault door carries three locks — a
brass padlock, a four-digit keypad, and a gear-driven symbol dial. Every
answer is hidden in plain sight in the one moonlit room: a key in the desk
drawer, a torn note under the rug, a crank behind a leaning book, a cuckoo
with a gear, and three symbols carved on a painting's frame.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static file server). It plays fully offline — every file it loads is in
this repository, and all art and sound are generated in code.

- **Click** — search furniture, open close-ups, turn dials, press keypad keys
- **Inventory bar** — click an item to select it, then click where it belongs;
  click the torn note to read it again
- **Esc** — step back from a close-up · **H** — hint · **M** — mute
- Digits, Enter and Backspace work on the keypad close-up

The timer runs from the moment you wake; hints and searches are counted,
and escaping earns a grade from Lucky wanderer to Master clockmaker.
A cat sleeps through all of it.

## Layout

- `game/src/room.js` — the workshop: window, bookshelf, grandfather clock,
  painting, workbench, rug, cat, and the three-lock vault door
- `game/src/puzzles.js` — puzzle chain, items, hotspots, contextual hints
- `game/src/overlays.js` — keypad, gear dials, clock face, painting, note,
  and the dawn escape screen
- `game/src/hud.js` — title, lock progress, timer, message line, inventory
- `game/src/audio.js` — procedural WebAudio clicks, chimes and creaks
- `game/src/main.js` — input, actions, game loop, `?shot=1..4` scenes
- `main.ts` — copies `game/` + `screenshots/` to the output and writes `dossier.json`
- `vendor/makefun-game.ts` — the make.fun dossier library, unchanged from the kit

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed; see `LICENSE`.

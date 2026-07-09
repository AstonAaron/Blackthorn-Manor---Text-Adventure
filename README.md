# Blackthorn Manor — Text Adventure

A vanilla React + Vite project for the text adventure game, with a terminal-style
command box, a health bar, and a per-room image slot.

Your Goal is to collect the Tresure and Ruby. look carefully!

## Setup

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).


## Commands
```
  go (direction)
  take item
  drop item
  attack (or fight)
  flee (or run)
  use item
  code " _____ "
  inventory
  status
  look
  help
  quit
```

## Build for production

```bash
npm run build
npm run preview
```

## Project structure

```
index.html            entry HTML page
src/main.jsx           mounts the React app
src/App.jsx            top-level component
src/AdventureGame.jsx   the game itself (rooms, combat, puzzles, UI)
```

## Notes

- Requires Node.js 18+ (Vite 5 requirement).
- Uses `lucide-react` for icons — installed automatically via `npm install`.
- All game logic lives in `AdventureGame.jsx` — rooms, items, enemies, and
  puzzle flags are defined in `makeWorld()` near the top of the file.

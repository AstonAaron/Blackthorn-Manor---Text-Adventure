# Blackthorn Manor — Text Adventure

A vanilla React + Vite project for the text adventure game, with a terminal-style
command box, a health bar, and a per-room image slot.

## Setup

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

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
- Location images are stored in memory only (React state), so they reset on
  page refresh. If you want them to persist, you'd need to add your own
  storage (e.g. write them to `localStorage` yourself, or a backend).
- All game logic lives in `AdventureGame.jsx` — rooms, items, enemies, and
  puzzle flags are defined in `makeWorld()` near the top of the file.

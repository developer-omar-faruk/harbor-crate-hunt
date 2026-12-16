# Harbor Crate Hunt

A browser bidding game by MD. Omar Faruk. Inspect mystery harbor crates with a flashlight, outbid rival bidders, reveal the loot, then collect it or sell it for profit.

## How to play
Open `index.html` in any browser — no build step, no dependencies.

## Game flow
1. **Main Menu** — coins, level/XP, Play
2. **Betting Rooms** — entry-fee rooms with rising challenge: Dockside (100, Classic Auction), Fish Market (500, Timed Rush), Cargo Yard (2,000, Blind Crate), Captain's Vault (10,000, High Roller, locked by level)
3. **Crate Inspect** — flashlight reveals items faintly through the crate; find 3 clues before the timer ends
4. **Live Betting** — 4 rival bidders, countdown timer, raise or pass
5. **Crate Reveal** — items by rarity, fakes flagged, profit/loss
6. **Collect or Sell** — keep items in your collection or sell them immediately
7. **Collection** — your kept treasures, sell any time
8. **Repair & Shop** — repair timing mini-game and upgrades (Better Flashlight, Extra Clue, Rival Radar)
9. **Results** — net profit, XP/level progress, next challenge

Coins, level, collection and upgrades save in `localStorage`. English UI, landscape 16:9, works on mobile and desktop.

## Status
Playable prototype. Design notes and research: `docs/RESOURCES.md`.

## Live

Play: https://harbor-crate-hunt.vercel.app

Roadmap: docs/ROADMAP.md — research first, then build phase by phase. GitHub pushes auto-deploy to Vercel.

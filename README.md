# Harbor Crate Hunt

A browser bidding game by MD. Omar Faruk. Inspect mystery harbor crates with a flashlight, outbid rival bidders, reveal the loot, then collect it or sell it for profit.

## How to play
Open `index.html` in any browser — no build step, no dependencies. Works on mobile (landscape) and desktop.

## Game flow
1. **Home** — logo, PLAY, daily crate, quest, special order, profile (click your avatar)
2. **Profile** — name, character or emoji avatar, stats, badges
3. **Betting Rooms** — entry-fee rooms: Dockside (100, Classic Auction), Fish Market (500, Timed Rush), Cargo Yard (2,000, Blind Crate), Captain's Vault (10,000, High Roller, level-locked)
4. **Pick a Crate** — 3 crates with outside hints
5. **Inspect** — flashlight makes items glow faintly through the wood; find clues (weight / sound / shine / smell) before the timer ends
6. **Live Betting** — rival personalities (Mia rusher, Rex bluffer, Old Tom miser, Zara specialist, Captain Rook sniper), bid steps, custom bid, ALL IN, PASS, going once / twice / SOLD countdown that resets on every bid
7. **Reveal** — item by item, rarity, fakes stamped, per-item COLLECT or SELL NOW
8. **Results** — profit/loss, XP, level-ups, one-click Next Crate
9. **Collection** — 60 items, rarity filters, empty slots, category set bonuses, sell any time
10. **Repair & Shop** — timing repair mini-game with before/after value; upgrades: Better Flashlight, Extra Clue, Rival Radar, Appraisal Eye

Coins, level, collection, upgrades, profile, daily streak and badges save in `localStorage`. English UI, landscape 16:9, synthesized WebAudio sound effects with mute. No background music track yet (a free-licensed track will be added after license check).

## Files
- `index.html` — screens and markup
- `styles.css` — chunky game UI, translucent classy cards, sticker elements
- `game.js` — all game logic
- `assets.js` — generated background/character images, WebP base64-embedded (text-pushable)
- `docs/ROADMAP.md` — research and build roadmap
- `docs/RESOURCES.md` — design resources and decisions

## Live
Play: https://harbor-crate-hunt.vercel.app

GitHub pushes auto-deploy to Vercel.

# Harbor Crate Hunt — Research + পুরো Plan / Roadmap

তারিখ: ১৭ ডিসেম্বর ২০২৬
নিয়ম (Omar Faruk-এর নির্দেশ): আগে research, তারপর এই plan, তারপর ধাপে ধাপে গেম তৈরি — একসাথে পুরোটা নয়। প্রতিটা ধাপ শেষে Omar Faruk দেখে approve করবেন, তারপর পরের ধাপ।

বর্তমান অবস্থা: ৭টা UI concept ছবি তৈরি, ৯ screen-এর playable prototype তৈরি ও live (https://harbor-crate-hunt.vercel.app), GitHub repo তৈরি (https://github.com/developer-omar-faruk/harbor-crate-hunt)। এই plan অনুযায়ী prototype-টাকে ধাপে ধাপে আসল গেমে রূপ দেওয়া হবে।

---

## অংশ ১ — Research থেকে যা শিখলাম

### ১.১ Bid Boss (আমাদের মূল reference)
Source: https://www.crazygames.com/game/bid-boss , https://webgamespy.com/game/ZtHJJ7KfHHFzYfdCm/bid-boss , https://gamestats.appbrain.com/games/bid-boss

Measured (দেখা সংখ্যা):
- প্রকাশ ২৪ অক্টোবর ২০২৬, update ১৬ ডিসেম্বর ২০২৬। Rating 8.6/10, প্রায় 30,377 votes (১৬ ডিসেম্বরের crawl)।
- WebGameSpy: popularity index 99.9/100, শেষ ৭ দিনে গড়ে প্রতিদিন প্রায় 1,490 votes।
- AppBrain (third-party tracker, তারিখ অস্পষ্ট): প্রায় 2.2M plays, Top Games #8 — আনুমানিক ধরে নিতে হবে।
- HTML5, landscape, desktop/mobile/tablet। Flashlight mouse/touch দিয়ে, bid button বা Space/Enter, custom bid টাইপ করে দেওয়া যায়।
- ৬টা location (neighborhood garage থেকে Geneva vault), 60-item collection, upgrade: X-ray scanner ও inspection drone।

খেলার loop (listing থেকে verified): অন্ধকার storage unit-এ flashlight ঘুরিয়ে জিনিস আন্দাজ → rival-দের বিরুদ্ধে bid → জিতলে ভেতরে junk, treasure, jackpot বা fake বের হয় → আয় দিয়ে ভালো inspection tool, নতুন location, collection বাড়ে।

যা public source-এ পাওয়া যায়নি (সত্যি কথা): rival কয়জন, starting money কত, bid increment কত, item-এর দাম, upgrade-এর দাম, session কত লম্বা, daily reward আছে কিনা, sell করার exact screen কেমন। বেশিরভাগ guide-ই listing-এর লেখা ঘুরিয়ে লিখেছে, হাতে খেলে যাচাই করা নয়। তাই এই সংখ্যাগুলো আমরা নিজেদের design দিয়ে ঠিক করব, copy করার কিছু নেই।

শেখা কথা (inference):
- জেতার formula সহজ: **অর্ধেক তথ্য → দাম আন্দাজ → rival-এর চাপ → ঝুঁকির reveal → collection/progression → আবার।**
- নামটা ছোট আর কাজ বোঝায় ("Bid Boss")। আমাদের নাম "Harbor Crate Hunt" আলাদা ও thematic, কিন্তু thumbnail দেখেই auction + crate + treasure বুঝতে হবে — cover-এ সেটা জোর দিয়ে দেখাতে হবে।
- দুর্বল জায়গা যেখানে আমরা জিততে পারি: rival-দের personality public ভাবে দেখা যায় না, sell/repair-এর সিদ্ধান্ত স্পষ্ট নয়, location গুলোর mechanical পার্থক্য জানা যায় না। আমাদের গেমে rival character, collect-or-sell সিদ্ধান্ত আর repair — এই তিনটাই সামনে থাকবে।

### ১.২ Related গেমগুলো
Sources: https://www.crazygames.com/game/container-auction , https://www.crazygames.com/game/locker-lot , https://www.crazygames.com/game/card-box-auction , https://www.crazygames.com/game/flip-empire , https://www.crazygames.com/game/real-or-fake-pawn-shop , Bid Wars guide সমূহ।

- **Container Auction** (CrazyGames, 9.0, 2,916 votes): ৩টা container inspect করে ১টা বেছে নেওয়া, তারপর bid, খুলে sell + worn জিনিস restore। শেখা: bid-এর আগে **পছন্দ করার সুযোগ** দিলে player নিজেকে দায়ী মনে করে, মজা বাড়ে। Restore ধাপ এই genre-এই প্রমাণিত।
- **Bid Wars / Bid Wars 2** (mobile): visible জিনিসের দাম যোগ করে নিজের ceiling ঠিক করা, hidden box/safe-ই gamble; rival-রা প্রথমে দ্রুত bid করে, দাম বাড়লে hesitation; pawn shop-এ sell, haggle, city unlock, collection set। খারাপ দিক: energy gate (অপেক্ষা করতে হয়) — review-তে সবচেয়ে বড় অভিযোগ। **আমরা energy gate রাখব না।**
- **Storage Wars ধরনের গেম**: limited-time inspection, লুকানো bonus খোঁজা, profit অনুযায়ী rank (শুধু জেতা নয়), rival-কে বেশি দামে কিনতে দেওয়াও একটা কৌশল।
- **Locker Loot / Card Box Auction / Flip Empire** (CrazyGames pre-release, vote খুব কম — feature list প্রতিশ্রুতি মাত্র, প্রমাণিত demand নয়): going once/twice countdown, প্রতিটা bid-এ countdown reset, ১-lot guided tutorial, reveal একটা একটা বা সব একসাথে, হাতে scrub/polish করে restore, before/after reveal।
- **Real or Fake: Pawn Shop** (9.1, 1,006 votes): loupe ধরে clue বের করা, flaw দেখিয়ে দাম কমানো। শেখা: inspection শুধু দেখা নয়, **কাজ** (hold করে clue বের করা) হলে skill বাড়ে।
- **Cleaning/restoration গেম** (Desert to Forest 9.1, Moon Cleaner 9.2, Overgrown Yard 9.1): চোখের সামনে before/after বদল, % counter, 70/85/100% star, tool upgrade হলে কাজের জায়গা বড় হয়। শেখা: repair-এ % restored আর before/after দেখালে satisfying লাগে, player ফিরে আসে।

### ১.৩ Auction tension-এর নিয়ম যা কাজ করে
- **Going once / going twice / sold countdown, প্রতিটা bid-এ reset** — শেষ মুহূর্তে চুরি করে জেতা (sniping) হয় না, tension থাকে। আমাদের গেমে এটাই মূল countdown হবে।
- Bid button শতাংশ/ধাপ অনুযায়ী (+50/+100/+250 ধরনের), সাথে custom bid expert-দের জন্য।
- **Winner's curse সতর্কতা**: সবাই দাম আন্দাজ করলে জেতে সেই যে সবচেয়ে বেশি over-estimate করেছে — profit শূন্যের কাছে গেলে গেম "rigged" মনে হয়। সমাধান: hidden jackpot variance, fake, repair দিয়ে দাম বাড়ানো, collection/special order-এর আলাদা মূল্য, আর rival-দের cap/personality ভুল। Player-এর edge আসবে **inspection skill + repair + sell timing** থেকে, শুধু bid থেকে নয়।
- Entry fee: fee loot-এর তুলনায় ছোট হতে হবে, বেশি room-এ loot ceiling ও rival aggression/fake rate একসাথে বাড়তে হবে, হারলেও কিছু ফেরত (XP, scrap, clue bonus) — নাহলে fee + হার = দ্বিগুণ শাস্তি, player চলে যাবে।

### ১.৪ CrazyGames-এর নিয়ম (publish-এর লক্ষ্য)
Source: https://docs.crazygames.com/resources/basic-launch-metrics/ , https://docs.crazygames.com/requirements/technical/ , https://docs.crazygames.com/requirements/game-covers/ , https://docs.crazygames.com/requirements/ads

- **Basic Launch**: ৭–২১ দিন, কমপক্ষে ৫০০ plays। মাপা হয়: average playtime (সফল গেমে প্রায়ই **10+ মিনিট**), Day-1 retention (শক্ত গেমে **10–15%**), conversion (top গেমে **80%+**, মানে page-এ এসে অন্তত ১ মিনিট খেলা), আর ২৩ নভেম্বর ২০২৬ থেকে cover **CTR** (category-র top 20% ভালো)।
- Build: initial download ≤50 MB, mobile homepage-এর জন্য ≤20 MB; load ১০ সেকেন্ডের নিচে ভালো। আমাদের লক্ষ্য: পুরো গেম **20 MB-এর অনেক নিচে**।
- Cover ৩টা বাধ্যতামূলক: landscape 1920×1080, portrait 800×1200, square 800×800; title ছাড়া অন্য লেখা নয়। Preview video ১৫–২০ সেকেন্ড, দুই orientation, sound ছাড়া।
- Ads শুধু Full Launch-এ, SDK দিয়ে; midgame সর্বোচ্চ ৩ মিনিটে ১টা, gameplay-এর মাঝখানে নয়। Basic Launch-এ ads বন্ধ থাকে — গেম ads ছাড়াই পুরো চলতে হবে।
- English বাধ্যতামূলক, landscape desktop-এ চলতে হবে, touch + mouse, ছোট screen-এ (800×450) লেখা পড়া যেতে হবে, নিজস্ব fullscreen button নয়।
- AI disclosure নিয়ে public docs-এ স্পষ্ট নিয়ম পাওয়া যায়নি; submission form-এ প্রশ্ন থাকলে সত্যভাবে উত্তর দিতে হবে। Publish-এর আগে আবার check।

মানে দাঁড়ায়: একটা auction session নয় — **পরপর ৬–৮টা crate-এর chain** লাগবে ১০ মিনিটের জন্য, crate-এর মাঝখানে লম্বা menu নয়, "Next Crate" এক click-এ। প্রথম crate-টাই tutorial, খেলতে খেলতে শেখা। পরদিন ফেরার কারণ: coins, collection-এর খালি slot, নতুন room unlock, daily crate।

---

## অংশ ২ — আমাদের গেমের পুরো design

### ২.১ Core loop (এক round)
1. **Room বাছা** — entry fee দিয়ে betting room-এ ঢোকা।
2. **Crate বাছা** — ৩টা crate-এর মধ্যে ১টা বাছা (বাইরে থেকে hint: size, seal, marking)।
3. **Inspect** — flashlight ঘোরালে crate-এর দেয়াল semi-transparent হয়ে ভেতরের অল্প কিছু জিনিস হালকা ঝাপসা দেখা যাবে, পুরো স্পষ্ট নয়। ৩টা clue বের করা (ওজন, শব্দ, চকচকে ভাব ইত্যাদি)। Timer শেষ হলে betting শুরু।
4. **Live Betting** — ৪ rival-এর বিরুদ্ধে bid। Going once / twice / sold countdown, প্রতিটা bid-এ reset।
5. **Reveal** — জিতলে crate খুলবে, item একটা একটা করে rarity সহ বের হবে, fake ধরা পড়বে, profit/loss হিসাব।
6. **Collect or Sell** — প্রতিটা item: collection-এ রাখা, সাথে সাথে sell, বা repair করে পরে sell।
7. **Results** — net profit, XP, পরের challenge-এর teaser, এক click-এ Next Crate।

এক round লক্ষ্য: inspect ২০–৩০ সেকেন্ড + betting ৪৫–৭৫ সেকেন্ড + reveal/choice ২০–৩০ সেকেন্ড ≈ **দেড়–২ মিনিট**। পরপর খেললে ৬–৮ round-এ ১০ মিনিট session।

### ২.২ Screen / phase তালিকা (প্রতিটার আলাদা UI, concept ছবি তৈরি আছে)
1. Home / Main Menu — logo, PLAY, Betting Rooms, Collection, Repair & Shop, How to Play, coins, level/XP, profile avatar (click করলে profile খুলবে)
2. Profile — avatar/emoji বাছা, নাম, level, stats (crate জেতা, মোট profit, সেরা item), collection progress
3. Betting Rooms — room card: entry fee, betting type, level, rival strength, সম্ভাব্য reward, locked অবস্থা
4. Crate Choose — ৩টা crate, বাইরের hint
5. Inspect — flashlight, faint item, ৩ clue, timer
6. Live Betting — current bid, rival card, bid button, countdown, pass
7. Reveal — item card, rarity, fake stamp, profit/loss
8. Collect or Sell — প্রতিটা item-এর সিদ্ধান্ত
9. Collection — shelf/grid, rarity filter, খালি slot, sell button, total value
10. Repair & Shop — repair mini-game + upgrades
11. Results — হিসাব, XP bar, next challenge, Play Again / Change Room / Home
12. How to Play — ছোট, ছবি দিয়ে, skippable; আসল শেখা প্রথম guided crate-এ

### ২.৩ Betting system design
**Rooms (entry fee + challenge একসাথে বাড়বে):**

| Room | Entry | Type | Unlock | Rival | Fake ঝুঁকি | Typical haul |
|---|---|---|---|---|---|---|
| Dockside | 100 | Classic Auction | শুরু থেকে | দুর্বল, ৩ জন | কম | 300–900 |
| Fish Market | 500 | Timed Rush (countdown দ্রুত) | Level 2 | মাঝারি, ৪ জন | মাঝারি | 1,200–3,500 |
| Cargo Yard | 2,000 | Blind Crate (clue কম) | Level 4 | শক্ত, ৪ জন | বেশি | 4,000–12,000 |
| Captain's Vault | 10,000 | High Roller (বড় bid ধাপ) | Level 7 | সবচেয়ে শক্ত, ৫ জন | সবচেয়ে বেশি | 20,000–60,000 |

আরও type পরে যোগ হতে পারে: Sealed Bid (গোপন এক bid), Dutch (দাম নামতে থাকে) — special event হিসেবে, মূল loop নয়।

**Countdown নিয়ম:** শেষ bid-এর পর ৩ ধাপ — "Going once…" (২ সেকেন্ড) → "Going twice…" (২ সেকেন্ড) → "SOLD!"। এর মধ্যে কেউ bid করলে countdown আবার শুরু। Timed Rush room-এ ধাপগুলো ছোট। শেষ মুহূর্তের bid-এ ছোট extension, যাতে sniping অন্যায্য না লাগে।

**Bid button:** room অনুযায়ী ধাপ (+50/+100/+250 Dockside-এ, বড় room-এ বড় ধাপ), ALL IN, PASS, আর custom bid (টাইপ করে)। নিজের bid নিজে বাড়ানো যাবে না। হারলে bid-এর টাকা কাটবে না — শুধু জিতলে winning bid + entry fee কাটবে।

**Rival AI personality (দেখে শেখা যায়, কিন্তু পুরো predictable নয়):**
- **Mia — Early Rusher**: শুরুতে দ্রুত bid বাড়ায়, মাঝপথে থামে। তাকে overpay করতে দেওয়া যায়।
- **Captain Rex — Bluffer**: মাঝে মাঝে বড় bid দিয়ে ভয় দেখায়, কিন্তু তার আসল cap মাঝারি।
- **Old Tom — Miser**: ধীরে, ছোট ধাপে bid করে, hard cap-এ থেমে যায়।
- **Zara — Specialist**: নির্দিষ্ট category (যেমন jewel/antique) থাকলে দ্বিগুণ পর্যন্ত যায়, অন্য crate-এ আগ্রহ কম — তার আগ্রহ দেখেই clue পাওয়া যায়।
- **Captain Rook — Late Sniper** (বড় room-এ): শেষ দিকে এসে bid করে।
প্রতিটা rival-এর hidden max bid = crate-এর আসল মূল্যের একটা অংশ × personality factor × random ভুল। বড় room-এ factor বাড়ে, ভুল কমে।

### ২.৪ Economy (শুরুর সংখ্যা, playtest-এ tune হবে)
- Starting coins: **5,000** (প্রথম room-এ অনেকবার খেলা যায়, শেখার জায়গা থাকে)।
- Item value rarity অনুযায়ী: Common 50–300, Rare 300–900, Epic 900–2,500, Legendary 2,500–8,000 (বড় room-এ multiplier)।
- Crate-এ item: ৩–৫টা, তার মধ্যে ০–১টা fake (fake-এর value প্রায় শূন্য, কিন্তু clue দিয়ে আন্দাজ করা যায়), মাঝে মাঝে junk (ছোট salvage value, পুরো loss নয়)।
- Repair: খরচ item value-র প্রায় ১০–১৫%, সফল হলে value +৩০–৫০% (condition অনুযায়ী), diminishing return — পুরো restore সবসময় লাভজনক নয়, সিদ্ধান্ত নিতে হবে।
- Upgrades: Better Flashlight (বড়/স্পষ্ট আলো) 800 → 2,000 → 5,000; Extra Clue 1,200; Rival Radar (rival-এর max bid-এর hint) 2,500; Appraisal Eye (fake ঝুঁকি কমে) 3,000।
- **Anti-soft-lock**: coins ২০০-এর নিচে গেলে daily rescue coins / free Dockside crate — কখনো খেলার পথ বন্ধ হবে না। Energy gate নেই।
- সংখ্যা readable রাখা হবে (শত/হাজার), million-এ ফোলানো নয় — bid সিদ্ধান্ত বোঝা সহজ থাকে।

### ২.৫ Items, rarity, fake
- মোট item লক্ষ্য **60টা** (collection goal), category: nautical (ship wheel, compass, telescope), treasure (trophy, crown, jewel), vintage (guitar, radio, camera), cargo (tools, machine parts), quirky (old map, bottle ship)।
- Rarity: Common / Rare / Epic / Legendary — রঙ, glow, reveal animation আলাদা।
- Fake: দেখতে দামি, reveal-এ "FAKE" stamp; inspect clue-তে হালকা ইঙ্গিত (ওজন কম, শব্দ ফাঁপা)। Fake rate room অনুযায়ী বাড়ে, কিন্তু telegraphed — অন্যায্য মনে হবে না।
- Duplicate item: sell value ঠিকই পাওয়া যাবে, collection-এ count বাড়বে।
- Collection set: category পুরো করলে bonus coins + badge।

### ২.৬ Profile, progression, retention
- Profile: avatar ছবি বা emoji বাছা, নাম বদলানো, level, stats, badge। Home থেকে click করে খুলবে।
- Level/XP: crate খেলা, profit, collection — সব থেকে XP। Level বাড়লে room unlock।
- Retention hook: **Daily Crate** (প্রতিদিন একটা free বিশেষ crate), daily quest (যেমন "আজ ৩টা crate জেতো"), collection-এর খালি slot, পরের room-এর teaser, special order (কোনো collector নির্দিষ্ট item চায়, বেশি দামে কেনে — collect করার কারণ), streak bonus।
- Save: localStorage-এ coins/level/collection/upgrades/profile — পরে CrazyGames Data module-এ একই আকারে যাবে (≤1 MB JSON)।

### ২.৭ Art / UI construction plan (Omar Faruk-এর নিয়ম)
- **Buttons ও item cards: HTML/CSS** — chunky, গোল, gradient, shadow, press animation। ছবিতে button বেক করা নয়।
- **Background: image asset** — প্রতিটা screen-এর harbor background (home, rooms, inspect warehouse, betting stage, collection shelf, workshop)।
- **Character/profile: image asset** — rival character ছবি (Mia, Rex, Tom, Zara, Rook), player avatar set।
- **Item ছবি: image asset** — 60 item-এর ছবি, transparent background, card-এর ভেতরে বসবে।
- Crate ছবি: বন্ধ crate, খোলা crate, rarity glow code-এ।
- Style: রঙিন cartoon harbor, deep blue রাতের বন্দর, warm gold/orange accent, string light, decoration Bid Boss-এর চেয়ে সুন্দর। Concept ছবি ৭টাই style reference।
- Font: chunky rounded game font, bundled locally (নেট ছাড়া চলবে)।
- English UI, landscape 16:9, mobile + desktop, ছোট screen-এও (800×450) বড় button ও সংখ্যা।
- Emoji: UI-তে নয়; শুধু profile avatar বাছার option হিসেবে থাকতে পারে (Omar Faruk-এর সিদ্ধান্ত)।

### ২.৮ Sound plan
- Music: free licensed track শুধু (license check করে জানানো হবে), menu-তে হালকা, betting-এ tension বাড়ে এমন। Default volume কম, mute button, page hide হলে pause।
- SFX: bid click, rival bid, gavel (going once/twice/sold), crate open, coin, rarity reveal, fake stamp। ছোট file, WebAudio বা ছোট mp3।

### ২.৯ Tech structure
- Plain HTML/CSS/JavaScript, কোনো build step নয়, কোনো server নয়, real multiplayer নয় (rival-রা AI)।
- Repo layout (GitHub): `index.html`, `css/`, `js/` (data, state, screens, betting, inspect, collection আলাদা file), `assets/img/` (background, character, item), `assets/audio/`, `docs/` (এই roadmap ও resources)।
- Save: localStorage, version সহ (পরে বদলালে পুরনো save ভাঙবে না)।
- Size লক্ষ্য: পুরো গেম 20 MB-এর অনেক নিচে, প্রথম screen আগে load, বাকি asset পরে।
- Test: প্রতিটা ধাপে code check + নিজে খেলে flow test + Omar Faruk-এর playtest।

---

## অংশ ৩ — ধাপে ধাপে roadmap (কোন ধাপের পর কোন ধাপ)

প্রতিটা ধাপ শেষে: GitHub-এ push + Vercel live update + Omar Faruk playtest করে approve। Approve না হলে পরের ধাপ নয়, ওই ধাপই ঠিক করা হবে।

### ধাপ ১ — ভিত্তি + Home screen (ছোট, চোখে দেখা যায়)
- Goal: গেমের কাঠামো আর প্রথম impression ঠিক করা।
- বানানো হবে: repo file structure (css/js/assets আলাদা), background image asset দিয়ে Home screen concept ছবির মতো, HTML/CSS button (PLAY, Betting Rooms, Collection, Repair & Shop, How to Play), coins/level bar, profile avatar (click করলে profile panel খুলবে, avatar/emoji বাছা যাবে), save system-এর ভিত্তি।
- Test: code check, mobile/desktop দুই আকারে layout, save reload-এ থাকে কিনা।
- Omar Faruk দেখবেন: live link-এ নতুন Home screen — decoration ও button style পছন্দ কিনা।

### ধাপ ২ — Betting Rooms + Crate বাছা + Inspect
- Goal: round-এর প্রথম অর্ধেক আসল রূপে।
- বানানো হবে: ৪টা room card (entry fee কাটবে, locked room), ৩ crate থেকে বাছা, flashlight inspect (faint semi-transparent item, ৩ clue, timer), warehouse background image।
- Test: entry fee হিসাব, timer, clue ঠিকমতো আসে কিনা, touch-এ flashlight।
- Omar Faruk দেখবেন: inspect-এর অনুভূতি — জিনিস বেশি স্পষ্ট নাকি বেশি ঝাপসা।

### ধাপ ৩ — Live Betting (গেমের প্রাণ)
- Goal: rival AI + countdown tension ঠিক করা।
- বানানো হবে: ৪ rival character ছবি ও personality, bid button ধাপ, custom bid, ALL IN, PASS, going once/twice/sold countdown (bid-এ reset), bid log, gavel sound।
- Test: rival pacing, জেতা/হারা resolve, coins হিসাব, হারলে টাকা না কাটা।
- Omar Faruk দেখবেন: betting challenging ও interesting লাগছে কিনা, countdown-এর গতি।

### ধাপ ৪ — Reveal + Collect or Sell + Results
- Goal: round পুরো করা, profit-এর মজা।
- বানানো হবে: crate খোলা animation, item একটা একটা reveal, rarity glow, fake stamp, প্রতিটা item collect/sell সিদ্ধান্ত, results হিসাব + XP + Next Crate।
- Test: পুরো round শুরু থেকে শেষ, profit হিসাব মিলছে কিনা।
- Omar Faruk দেখবেন: পুরো এক round খেলে মজা লাগছে কিনা — এটাই সবচেয়ে বড় পরীক্ষা।

### ধাপ ৫ — Collection + Repair & Shop + Upgrades
- Goal: round-এর বাইরের payoff layer।
- বানানো হবে: collection shelf (filter, খালি slot, sell), repair mini-game (% restored, before/after), upgrades (flashlight, extra clue, rival radar, appraisal eye)।
- Test: repair economy, upgrade সত্যিই কাজ করে কিনা।
- Omar Faruk দেখবেন: collect করা আর repair করার কারণ যথেষ্ট কিনা।

### ধাপ ৬ — Item ও content বাড়ানো
- Goal: 60 item, category set, special order, daily crate/quest।
- বানানো হবে: item ছবি asset (ধাপে ধাপে, প্রথমে ৩০টা, পরে ৬০টা), set bonus, daily reward, streak, achievement badge।
- Test: item balance, duplicate handling, daily reset।
- Omar Faruk দেখবেন: item গুলো সুন্দর কিনা, collection ভরতে ইচ্ছা করে কিনা।

### ধাপ ৭ — Sound, polish, balance
- Goal: গেমটা "শেষ" মনে হওয়া।
- বানানো হবে: licensed music + SFX, animation polish, economy tuning (playtest data দিয়ে), tutorial guided first crate, loading সাজানো, ছোট screen readability।
- Test: পুরো session ১০ মিনিট খেলা, performance দুর্বল device-এ, size 20 MB-এর নিচে।
- Omar Faruk দেখবেন: পুরো গেম একটানা খেলে session কেমন লাগে।

### ধাপ ৮ — CrazyGames-এর জন্য তৈরি (যখন Omar Faruk বলবেন)
- Goal: submission-ready pack।
- বানানো হবে: ৩টা cover (1920×1080, 800×1200, 800×800), preview video ১৫–২০ সেকেন্ড (আসল gameplay থেকে), description/tags SEO, AI disclosure যাচাই, SDK integration পরিকল্পনা (Basic Launch-এ লাগে না)।
- Test: cover ছোট আকারে পড়া যায় কিনা, load time, orientation landscape।
- Omar Faruk সিদ্ধান্ত দেবেন: submit করা হবে কিনা, কবে। তার আগে নয়।

---

## অংশ ৪ — Risk ও Omar Faruk-এর সিদ্ধান্ত (একটা একটা করে পরে)
1. **Bid Boss-এর সাথে মিল**: core loop কাছাকাছি, তাই আমাদের আলাদা জিনিস (harbor theme, entry-fee rooms, collect-or-sell, repair, rival personality) প্রথম মিনিটেই দেখাতে হবে। Cover/description-এও।
2. **Economy balance**: সংখ্যাগুলো শুরুর অনুমান — playtest ছাড়া ঠিক হবে না। ধাপ ৪-এর পর থেকে tune।
3. **Item ছবি ৬০টা**: সময় লাগবে; ৩০টা দিয়ে শুরু করে বাড়ানোই plan।
4. **Profile avatar**: ছবি avatar, নাকি emoji option-ও থাকবে — Omar Faruk ঠিক করবেন।
5. **নাম**: exact "Harbor Crate Hunt" পাওয়া যায়নি, কাছাকাছি নাম আছে (Harbor Hunt, Harbor Crates, Harbor)। Publish-এর আগে আবার check।
6. **CrazyGames submit**: কবে, আদৌ করা হবে কিনা — Omar Faruk-এর সিদ্ধান্ত, ধাপ ৮-এর আগে নয়।
7. **Music license**: কোন free track ব্যবহার হবে, license check করে জানিয়ে তারপর বসানো হবে।

## Sources (মূল)
- Bid Boss: https://www.crazygames.com/game/bid-boss · https://webgamespy.com/game/ZtHJJ7KfHHFzYfdCm/bid-boss · https://gamestats.appbrain.com/games/bid-boss
- Related: https://www.crazygames.com/game/container-auction · https://www.crazygames.com/game/locker-lot · https://www.crazygames.com/game/card-box-auction · https://www.crazygames.com/game/flip-empire · https://www.crazygames.com/game/real-or-fake-pawn-shop
- CrazyGames docs: https://docs.crazygames.com/resources/basic-launch-metrics/ · https://docs.crazygames.com/requirements/technical/ · https://docs.crazygames.com/requirements/game-covers/ · https://docs.crazygames.com/requirements/ads · https://docs.crazygames.com/faq/
- আগের research: workspace/research_notes/game-02-trending-browser-games-20261216-1821/report.md

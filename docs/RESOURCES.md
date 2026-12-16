# Harbor Crate Hunt — সব Resource একসাথে

এই গেমের সব কাজ এখন থেকে **Harbor Crate Hunt** side chat-এ হবে। (Omar Faruk, 2026-12-17)

## গেমটা কী
Harbor Crate Hunt ছিল Game 02 research-এর **প্রথম recommendation** — একটা bidding / crate gamble গেম, সম্পূর্ণ original version।

Core loop:
1. বন্দরের অন্ধকার crate flashlight দিয়ে inspect করা, clue দেখে ভেতরে কী আছে আন্দাজ করা
2. চারজন rival-এর বিরুদ্ধে bid করা
3. Crate খুললে reveal — junk, treasure, বা fake বের হতে পারে
4. জেতা জিনিস repair করে resell করা, profit করা
5. Profit দিয়ে upgrade, নতুন location, collection বাড়ানো

আলাদা twist: শুধু bid নয় — repair করে resell (ছোট timing mini-game), আর fake চেনার জন্য "ওজন শোনা" sound clue। Art: রঙিন cartoon port, নিজের character।

## Research প্রমাণ (কেন এই গেম)
- ভিত্তি pattern: **Bid Boss** (CrazyGames) — research-এ সবচেয়ে শক্ত recent performer।
- CrazyGames পেজে (১৬ ডিসেম্বর ২০২৬ রাতে পড়া): **8.6/10, 29,959 votes**, প্রকাশ ২৪ অক্টোবর ২০২৬।
- WebGameSpy: popularity index **99.9/100**, শেষ ৭ দিনে গড়ে **প্রতিদিন 1,628.7 votes** (১৩ ডিসেম্বর পর্যন্ত)।
- কেন চলছে: gamble + reveal মুহূর্ত, সহজ control (mobile perfect), collection/upgrades retention দেয়, প্রতিবার নতুন random unit — "আরেকটা crate" loop, session আনুমানিক ৫–১৫ মিনিট।
- Facebook/Instagram-এ নির্দিষ্ট recent browser game-এর শক্ত viral metric পাওয়া যায়নি; CrazyGames Hot/New list আর votes-ই সবচেয়ে নির্ভরযোগ্য signal ছিল।
- CrazyGames Basic Launch পরীক্ষা: ৭–২১ দিন, কমপক্ষে ৫০০ plays; সফল গেমে গড় playtime প্রায়ই 10+ মিনিট, Day-1 retention 10–15%, conversion 80%+, load <10 সেকেন্ড, build <20MB, thumbnail CTR-ও মাপা হয়।

## MVP plan
- ৩০ item, ৩ location, ৪ rival AI personality
- Flashlight inspect, bid, reveal animation, repair mini-game
- Collection book, save (localStorage)
- Difficulty: মাঝারি, আনুমানিক ৩–৫ সপ্তাহ (2D, একজন dev)
- Build: HTML/CSS/JavaScript, server বা real multiplayer ছাড়াই বানানো যায়। Separate crate/item images, rival poses, flashlight effect code-এ, buttons/cards HTML+CSS।

## তৈরি resource
- **Prototype (playable):** `harbor-crate-hunt-prototype.zip` — unzip করে `index.html` খুললেই চলবে। আছে: flashlight clue-finding (তিনটা clue), চারজন rival-এর বিরুদ্ধে bidding, crate reveal/profit, saved coins।
- **UI concept (প্রথম):** `workspace/game-02/ui-concepts/media-generation-create-a-polished-16-9-browser-0-e1b8f8ab-89dd-410e-b3a3-714b9b57ef44.webp`
- **UI concept (৪ screen):** `workspace/game-02/ui-concepts/media-generation-using-the-first-image-only-as-0-d922cc6b-fc7c-4e5b-a1f7-c612e28c4cda.webp` — menu, crate inspect, crate revealed, repair and sell।
- **পুরো research report:** `workspace/research_notes/game-02-trending-browser-games-20261216-1821/report.md` (Harbor অংশ: Bid Boss section) আর Space "Game 02 Top Games Research"।

## অবস্থা
- Prototype তৈরি, full game এখনো শুরু হয়নি।
- Find Mimi the Cat আলাদা গেম হিসেবে বানানো হয়েছে; Harbor Crate Hunt তার থেকে আলাদা, এই chat-এই এর সব কাজ হবে।

## Omar Faruk-এর design direction (2026-12-17)
- প্রতিটা phase/functionality-এর জন্য আলাদা specific UI থাকবে।
- Betting হবে টাকা (in-game coins) দিয়ে।
- Betting-এ পাওয়া জিনিসপত্র collect করে রাখা যাবে, আবার সাথে সাথে sell-ও করা যাবে — player নিজে বেছে নেবে।
- Betting challenge ধীরে ধীরে বাড়বে: বিভিন্ন betting level আর বিভিন্ন type-এর betting থাকবে।
- বিভিন্ন entry-level betting room থাকবে — entry-তে নির্দিষ্ট টাকা লাগবে, তারপর betting করা যাবে।
- গেমটা একটু বেশি challenging হবে (reference game-এর মতো — বাক্যটা অসম্পূর্ণ ছিল, নিশ্চিত করা বাকি)।
- Reference নিশ্চিত (2026-12-17): Bid Boss-এর মতো অনেকটা হবে, কিন্তু আমাদের গেমে আলাদা আরও অনেক functionality থাকবে, decoration আরও সুন্দর হবে।
- Crate inspect: বক্সের ভেতরে light মারলে transparent-ভাবে অল্প কিছু জিনিস হালকা দেখা যাবে — পুরোপুরি নয়, আন্দাজ করতে হবে।
- Omar Faruk অনেকগুলা UI তৈরি করে দেখাতে বলেছেন (2026-12-17)।
- নাম check (2026-12-17): exact "Harbor Crate Hunt" নামে কোনো গেম/app পাওয়া যায়নি (web search: exact phrase, CrazyGames/Poki/itch/Google Play/Steam/trademark)। কাছাকাছি নাম আছে: "Harbor Hunt" (কয়েকটা ছোট puzzle/hidden-object browser game), "Harbor Crates" (itch.io block puzzle, 2026-12-10), "Harbor" (Steam survival game, 2027)। অর্থাৎ exact নামটা unique মনে হচ্ছে, কিন্তু শব্দগুলো generic — trademark guarantee নয়; publish-এর আগে আবার check করতে হবে।
- UI concept ছবি (2026-12-17): files/harbor-ui-concepts/ — Betting Rooms, Inspect, Live Betting, Reveal Collect/Sell, Home/Main Menu, Collection, Repair & Shop। Results screen-এর ছবি generate হয়নি (tool block); playable UI prototype-এ Results screen আছে: files/harbor-crate-hunt-ui.zip (9 screen)।

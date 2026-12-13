# Bohno's Wantlist (bohnoswantlist.com)

Paul's personal wantlist website. It started as a fragrance price tracker and is becoming a site for everything Paul wants. This file is the handoff for Claude Code. Read it fully before doing anything.

Note: this project is public on GitHub and GitHub Pages serves this file too. Never put passwords, keys, tokens, emails or account details in it.

## How Paul wants to work (follow every time)
- One step at a time. Give only the info for the current step, then wait. Tell him clearly when a task is done.
- Ask for his approval before big changes, and end replies with a question when something needs his approval.
- He is very visual. Show a working version he can look at rather than only describing it.
- Be very specific. Say a thing's name plus what kind of thing it is, and spell out every item when giving a count.
- Never use em dashes. No colons or semicolons in copy written for the site.
- Design rule from Paul. No decorative or random shapes, ever. Clean lines, clear ideas.
- Only checked links. Never guess a URL. US sites only.
- Paul is fine with the live site being tested on and breaking for a bit (nobody really uses it yet).

## Where it lives
- Live site https://bohnoswantlist.com on GitHub Pages (custom domain, Enforce HTTPS on). The old https://bohnomusic.github.io/fragrances/ forwards to it.
- GitHub project bohnomusic/fragrances. Push to main. Pages deploys in about 1 minute. Paul may need Cmd+Shift+R after that. Add ?v=<time> to the address to skip the cache.
- Commit as bohnomusic <bohnomusic@users.noreply.github.com>.
- Domain is at Porkbun (renews 2027-12-12). DNS has A records 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153 on the root and a CNAME from www to bohnomusic.github.io. The same Porkbun account holds bohnodesign.com. Never touch bohnodesign.com.
- Test locally with `python3 -m http.server` in this folder, then open http://localhost:8000/?owner=on to see owner mode.

## Files
- index.html is the whole site (plain JavaScript, one file, no build step).
- CNAME, .nojekyll, assets/paul.jpg.
- extension/ is the Chrome extension (see Checklists, step 4). Paul's copy lives on his Mac and is loaded unpacked, so after changing it send him a new zip and have him click the reload arrow on chrome://extensions.
- data/prices.json (81 fragrances, Lira added Dec 13 2026), data/sites.json (25 discount sites with icons), data/retailers.json (14 retail sites with icons), data/owned.json (49 owned bottles from Paul's Fragrantica "Perfumes I Have" shelf).

## What is live now (Dec 12 2026)
- Header "Bohno's Wantlist".
- Sidebar Overview, Fragrances, Tech (includes music gear), Books, Clothes, Home Things, Bookmarks (Bookmarks shows only in owner mode).
- Fragrances has a pull-down with Wantlist, Best deals, Details, Discount vs retail, Discount sites, Retail sites, Bought for me, Already own.
- Sidebar click behavior (Option C). Clicking a category name opens its landing page AND opens its pull-down. The small arrow (.garr) only opens or closes the pull-down (.gsub).
- Sidebar labels "Fragrances at a glance" and "Biggest fragrance saving".
- Overview (#/overview) is the start page. Order is Top picks, Recently added, one row per category, Your stats (owner only).
- Top picks are exactly 8, picked with a star. Starring a 9th opens "Top picks are full" with the 8 current picks and a Replace button on each. Paul drags the 8 into his own order.
- Edit mode works like Fragrantica's cog wheel. Owner-only cog on each section turns Bohno blue. Items get a star, a red ×, and can be dragged (pointer events, press and hold on iPhone, cards set draggable=false). Top picks edit mode has the star only, no ×.
- The × asks "Are you sure you want to remove X from your wantlist?" with No and Yes, remove. No timed undo (Paul said no).
- data/items.json holds non-fragrance items (id, cat, name, price, site, link, img, added where lower is newer). Imported Dec 12 2026 from GiftHero. 47 books (Paul asked Claude to cut 153 down to the best 1 or 2 per topic), 2 Tech (Retroid Pocket 5, Orbitkey tech pouch on the US orbitkey.com), 3 Home Things (LTT screwdriver, sling puck game, TOTO Washlet C5). Images hotlink GiftHero's Cloudinary. Links have affiliate tags stripped. Clothes is empty.
- Category pages #/tech #/books #/clothes #/home show an All items section with an owner cog (star, ×, drag, same order as the Overview row). Cards open the store link.
- #/fragrances is the Fragrances home. Stat tiles (Wantlist, In stock, Best deals, Biggest saving), Most wanted (5 plus See all, cog), Best deals (5 plus See all, cog for stars), More fragrance pages link tiles. 
- The Fragrances Wantlist page has an owner cog next to its search box. Edit mode resets search, budget and filters, sets Sort to Most wanted, shows a star on each card (stock pill hidden) and lets Paul drag cards. The drag order saves to OV.order.fragrances, and applyOrder() rewrites each fragrance's want rank from it (original ranks kept in WANT0), so #1 to #80, the detail pages, the Overview Fragrances row and Most wanted on the Fragrances home all follow Paul's order.
- Section headers read Title, count, See all, then the cog at the far right (Paul's request).
- Overview rows show 5 items plus a narrower See all tile (no sideways scrolling). On phones 4 items in 2 columns and a full-width See all bar. Edit mode shows every item in a wrapping grid. Recently added shows 5.
- #/bookmarks (owner only) loads a private Firestore doc bookmarks/list (field json, an array of {id, cat, name, url, site, img, price, src chrome or tiktok, note, at unix seconds}) with Paul's Google token. Newest first, category chips, cog edit mode with × (Yes/No confirm) and a category menu on each card. Bookmark categories are tech, books, clothes, home, edc, guns, misc (EDC and Guns exist only in Bookmarks, Misc is also a real category). When empty it shows an Import bookmarks file button that merges a JSON file by id.
- Dec 12 2026 import. 253 bookmarks (126 from Chrome folders Products, Keyboard Stuff and Shopping list, 127 from Paul's public TikTok collection Products/things at https://www.tiktok.com/@bohnocreates/collection/Products/things-7178593005124455214). Paul reviewed them on a Claude review page first. All fragrances left off (Paul adds those himself). TikToks that are a concept rather than one product stay as bookmarks linking to the video. Next to do is a pass over the TikToks to find the actual product in each one. Amazon blocks the built-in browser, so Amazon bookmarks have no photo or price yet. The import files are in Paul's Claude Things/Bohno's Wantlist/Imports folder.
- The built-in browser in Claude cannot do Paul's Google sign-in (passkey popup), so anything that writes private data needs Paul in his own Chrome.
- Giftster (Paul's Christmas 2026 list shared with Courtnee's family) stays OFF the site, except fragrances. Never try to see what has been bought there (no spoilers). The list owner's view does not show purchases anyway.
- Stars, order and removals save in localStorage key pfw-ov AND, when Paul is signed in, to Firestore doc site/ov (one field json with the whole object, plus at). Everyone reads site/ov on load, so visitors see Paul's real top picks.
- Google sign-in (Firebase Auth, Google provider, compat SDK 10.14.1 from gstatic, loaded only in owner mode). Owner-only sign-in button. On desktop a small pill in the top right of the main area (#authD, gray dot when signed out, green when signed in, orange when a save failed). On phones an icon button next to the hamburger (#authM). Either opens a small popover (#authPop) with Sign in with Google (popup) or Sign out. Paul asked for this instead of a full-width bar. bohnoswantlist.com is an authorized domain. Web app config is in index.html (public by design).
- Firestore rules add isPaul() (signed in with Paul's Google account, email verified). site/{doc} and items/{id} are public read, Paul-only write. bookmarks/{id} is Paul-only read and write.

- Dec 12 2026 later. Every non-fragrance card (category pages and Bookmarks) opens #/i/<id>, an item page like the fragrance detail page with the lowest price and store rows split into Deals (TikTok Shop, Amazon, eBay, Depop and similar) and Retail. Bookmarks can carry links [{site,url,price}]. Bookmarks has a search box and an Import or update from file button (an object file {remove:[ids], items:[...]} removes and replaces by id, a plain array only adds new ids). TikTok bookmarks were cut to the 27 with a real product (TikTok Shop links first).
- The sign-in pill sits in the page flow at the top right (no longer floating), so it never covers page buttons. The Biggest fragrance saving card and Prices checked line are pinned at the bottom of the sidebar (.spin). The menu above it (.sscroll) scrolls on its own and fades at the bottom when more is below (Paul wants the best deal always visible).
- Owner "I own this" button on the fragrance detail page (where visitors see I bought this). It adds the fragrance to OV.mine (saved in site/ov), takes it off the wantlist for everyone, and puts it at #1 on Already own. Already own keeps Paul's Fragrantica "Perfumes I Have" order (most loved first, same as data/owned.json order), shows ranks, and has an owner cog to drag the order (OV.order.owned, keys o-<fid>). Items Paul added show a × to move them back to the wantlist.

- Dec 13 2026. Bookmarks to New adds (Paul's request). Each bookmark card has a Move to New adds button, the bookmark's item page #/i/<id> has a big Move to New adds button, and on desktop a bookmark card can be dragged onto the New adds link in the sidebar (it gets a dashed blue outline while dragging). bmToNA() writes newadds/n-<id> with from bookmarks, bmCat, note and links kept, then removes it from bookmarks/list. Bookmark categories that are real categories (Tech, Books, Clothes, Home Things) carry over. EDC, Guns and Misc bookmarks go to Misc (Paul's call, no need for lots of categories). A small toast confirms the move.
- Dec 13 2026 later. Rank numbers are mustard everywhere (rank circles, wantlist #, Already own #, Best deals page numbers). Save badges are solid green with dark text. Fragrances home has no stat tiles and shows 10 Most wanted and 10 Best deals (orow.ten, See all tile spans both rows). More fragrance pages tiles have a big full-height icon panel on the left in blue, green, mustard or orange, and the icon lifts on hover.
- Dec 13 2026. Fragrances home. Most wanted and Best deals cards show a mustard number in a cut out tab in the top left corner (RKTAB svg, curved joins, the card corner stays visible behind it in #121215 with its rounded outline and a thin cut edge line, .oc .rk, card gets .hasrk, also used by Top picks, Paul picked this Dec 13 2026). Best deals ranks by biggest saving (the Best deals page shows the top 20) and shows retail crossed out plus a green Save $X · Y% off pill (card opts.deal). More fragrance pages tiles have blue icons and sit 3 per row on wide screens, 2 per row on phones (6 tiles, rows always even).
- Dec 13 2026. Fragrance and owned bottle pages remember where they were opened from (FROM, set in route for every non-detail page). The back link goes to that page and names it (← Fragrances, ← Overview, ← Best deals and so on, Wantlist when opened directly). Prev and Next follow the top 10 deals when opened from a Best deals list (FROMLIST, set by a click listener), otherwise the Most wanted order.
- Dec 13 2026. Cheapies section on the Fragrances home under Best deals (fh-cheap). 10 cheapest in-stock discount fragrances with rank tabs, See all tile says Cheapest first and opens #/wantlist?sort=low (route reads sort from the address). Prev and Next from Cheapies follow that list (FROMLIST cheap). Rank tab outlines fade at their ends (rkgo and rkge gradients) so lines never stack into bright spots.
- Dec 13 2026. Dropdown search (Paul's pick, nothing on the page moves). Overview has Search everything (wantlist fragrances, every category item, and Already own for the owner). Fragrances home has Search the wantlist (wantlist only, never owned). Up to 8 matches with picture, name, tag and house or store, and price. Arrow keys, Enter and Esc work. qsMake() in index.html.

## Saving credits (Paul's rule Dec 13 2026, same accuracy)
- Reuse saved scripts in tools/ instead of rewriting them. tools/parfumo.js (notes lookup, paste into one page.evaluate in a parfumo.com tab), tools/merge_notes.py (merges result lines into data/prices.json and data/owned.json). After the next price check, save that in-page Shopify matcher as tools/shopify-check.js the same way.
- Browser. Open a tab with about:blank then page.goto, never tabs.create(url) or tabs.get, because those print the whole page outline (thousands of tokens). One tab per site, reused. Scripts return only short result lines.
- Search. WebSearch standard mode first, and only fetch pages that are needed for a price or a check.
- Screenshots. Look at only the one or two that show the change, not every size.
- Replies to Paul stay short.

## Owner mode
- https://bohnoswantlist.com/?owner=on sets localStorage pfw-owner. ?owner=off clears it. It is ON in Paul's laptop Chrome and on his iPhone.
- Owner mode hides unrevealed Bought marks and the I bought this box (surprise mode), and shows the cogs, Your stats and Bookmarks. Visitors get body.visitor, which hides those.
- Only ever share https://bohnoswantlist.com without ?owner=on.

## Bought feature (Firebase)
- Firebase project paul-fragrance-wantlist (free Spark plan, Firestore Standard, nam5 US), owned by Paul's bohnomusic Google account.
- The site uses the Firestore REST API, no SDK and no API key. bought/{id} holds {at server time, name optional, max 40 chars} and is public read. undo/{id} holds {k secret, used} and is never readable. Mark is a batch that creates bought and sets undo. Undo needs the same key, within 24 hours, from the same device (key in localStorage pfw-undo-<id>). Rules were tested (double mark and wrong key are blocked). Item ids are lowercase letters, numbers and hyphens, so new ids like tech-xyz already work.
- Reveal after 30 days. Visitors see marked items greyed with a green BOUGHT pill at the bottom of the wantlist, removed from deals, details, chart and counts. After 30 days they move to Bought for me with the giver's name.
- Honor system. Paul won't peek in Firebase.

## Checklists (keep these current, Claude follows them every time)

### Build progress, Chrome extension prep (Dec 12 2026)
- [x] 1. Custom categories. index.html reads Firestore doc site/cats (field json, an array of {key, name, one, desc, bm}). bm true means Bookmarks only (EDC, Guns). Misc is a real public category since Dec 13 2026 (Paul's call). fixMisc() in index.html and extension/popup.js always keeps Misc, as a main category, last among the main ones, even if the stored site/cats still marks it Bookmarks only. New categories go in before Misc. Defaults live in CATDEF in index.html and are used until site/cats exists. The sidebar links, category pages (section.page.catp), Overview rows, Your stats and Bookmarks chips are all built from it. saveCats() writes it (Paul signed in). Live Dec 12 2026.
- [x] 2. Items in Firestore. index.html lists the items collection (one doc per item, field json with the whole item plus cat and at). If it is empty it uses data/items.json, and when Paul is signed in it copies those 52 items in automatically (seedItems, commit endpoint). Items can carry links [{site,url,price}] for Deals and Retail rows. Pushed Dec 12 2026.
- [x] 3. New adds page #/newadds (owner only, sidebar link with Only you tag). Firestore collection newadds, one doc per add (field json {cat, catName, name, price, site, url, img, at}, plus cat and at). Rule match /newadds/{id} allow read, write if isPaul(). Cards open the store link, cog edit mode gives × with a Yes or No confirm. No Publish now button.
- [x] 4. The Chrome extension, folder extension/ in this repo (Manifest V3, loaded unpacked). Popup has the wordmark left and Paul's photo right, a preview card (photo, store, editable name and price), a Save to dropdown (Fragrances first, then every non-Bookmarks category from site/cats, then Bookmarks, then + New category). A Fragrances pick is a new add with cat fragrances, and checking it means following Adding a fragrance (it goes into data/prices.json, not the items collection) and a big blue Add button. It remembers the last pick.
   - Grabbing. JSON-LD Product, then Amazon selectors (#productTitle, #landingImage data-old-hires, .a-price .a-offscreen), then og and product:price tags, then the page title. Links are cleaned (Amazon becomes /dp/ASIN, utm, ref, tag and similar removed). Store names come from a small map (Amazon, eBay, TikTok Shop and others), then og:site_name, then the domain.
   - Signing in. connect.js runs on bohnoswantlist.com and copies Paul's Firebase refresh token from the site's IndexedDB (firebaseLocalStorageDb) into chrome.storage.local. The popup trades it for an ID token at securetoken.googleapis.com with the public web API key and calls the Firestore REST API. So Paul only has to open the site once while signed in. If the token stops working the popup shows Connect once with an Open Bohno's Wantlist button.
   - Saving. A category writes newadds/n-<id>. + New category adds {key, name, desc} to site/cats (before the Bookmarks-only ones) and then writes the new add. Bookmarks reads bookmarks/list, appends {id c-<id>, cat misc, src chrome}, and writes it back.
   - Tested Dec 12 2026 in Chromium with fake Firestore responses (Keychron JSON-LD page, Amazon style page, new category, Bookmarks).
- [x] 6. Add item button on New adds (Dec 12 2026, Paul asked for it). One form, Save to (Fragrances, every category, Bookmarks), Link, Name, Price. It writes a new add the same way the extension does (img empty, Claude fills it in the check). Bookmarks picks go straight into bookmarks/list. This replaces the parked Add a fragrance box. With Fragrances picked and a name typed, a Find on Fragrantica button opens a Google search limited to fragrantica.com/perfume pages (the built-in browser and WebFetch cannot open Fragrantica search, so its own search address is unchecked). Paul then adds the right bottle from that page with the extension. Extension 1.0.2 sees fragrantica.com/perfume pages, picks Fragrances, sets the store to Fragrantica, leaves the price empty and trims the name (Lira Xerjoff perfume - a fragrance for women 2011 becomes Lira Xerjoff).
- [x] 5. Firebase rule published and extension 1.0.1 loaded unpacked from Documents/Claude Things/Bohno's Wantlist/extension (Dec 12 2026). Paul's first test adds were a fragrance (Lira by Xerjoff from Aura Fragrance) and a robot vacuum in Home Things.
   - How Claude reads and publishes New adds. newadds is Paul-only, and the built-in browser cannot sign in as Paul. Use Claude in Chrome (Paul's real Chrome, already signed in on bohnoswantlist.com) and run page JavaScript there. The compat SDK makes window.firebase global, so firebase.auth().currentUser.getIdToken() gives a token for Firestore REST calls (read newadds, write items, delete newadds). Ask Paul before the first write each session.

### Fragrance detail page, notes and info (approved Dec 12 2026, build AFTER the Chrome extension, Paul's call)
- Fragrantica link on every fragrance. https://www.fragrantica.com/perfume/x/x-FID.html opens the right page for any FID, but store the real canonical address (read it from the page) as fragUrl.
- Notes pyramid built in our own design, using Parfumo (https://www.parfumo.com/) for BOTH the notes and their pictures (Paul's pick Dec 12 2026, the pictures are small with no background so they look clean on our dark cards). Parfumo note names can differ from Fragrantica (Timur shows as Nepalese sichuan pepper), so never mix notes from one site with pictures from the other.
- Parfumo note pictures are transparent PNGs at media.parfumo.com/notes_png/... with a hashed name, so read each address from the perfume page (img inside the pyramid, alt is the note name). Drop the ?width part and add ?width=96&aspect_ratio=1:1 for a sharp 48 pixel display.
- Parfumo perfume pages look like https://www.parfumo.com/Perfumes/Creed/wild-vetiver. Find each by searching Parfumo, then confirm the house, name and concentration match before using it. Store it as parfumoUrl. Parfumo opens fine in the built-in browser (no verify check).
- Description. Fragrantica's description text is their writing and Parfumo's is only a one line label, so the site copies neither. Claude writes each one in its own words from the notes and accords, about 4 sentences covering the opening, the heart, the dry down and when to wear it. No em dashes, colons or semicolons. Paul approved this sample for Wild Vetiver on Dec 12 2026. "Bright and green from the first spray. Bergamot and two kinds of pepper give it a cool, tingly start, then a soft rose with geranium and blackcurrant bud takes over. Vetiver sits underneath with cedar and amberwood, so it dries down clean and a little earthy instead of heavy. An easy daytime scent for spring and summer, polished enough for the office."
- Samples live on Bijou Zafran (#1) and Carlisle (7 listings, to see a long page). Dec 13 2026 Paul asked for a slightly smaller Notes card (note pictures 40 pixels, tighter spacing). The detail page wraps the hero in .dleft, and placeInfo() always puts the About and Notes cards under the bottle card on desktop (Paul's pick Dec 13 2026, the right side is only for stores and prices). On phones they always sit under the discount list. In the right column under Discount sites, an About this scent card (our description, accord chips, Fragrantica and Parfumo buttons) and a Notes card (Top, Heart, Base rows, centered note pictures with names). renderInfo(r) in index.html. Fragrances without fragUrl link to https://www.fragrantica.com/perfume/x/x-FID.html, which opens the right page. Cards hide parts with no data. Accords come from Parfumo (same source as the notes).
- Parfumo search page is https://www.parfumo.com/s_perfumes_x.php?in=1&order=&filter=QUERY (checked Dec 12 2026). Parfumo shows a cookie consent box, the page can still be read behind it.
- Notes fill status. 80 of 81 wantlist fragrances and 34 of 49 owned bottles have notes, accords and our about text (third round Dec 13 2026 at 4 to 5 AM, 19 slow lookups, no block). Still missing. Wantlist, The Blazing Mr Sam (Parfumo search for Blazing Mr Sam finds nothing, try Penhaligon's brand page or another name). Owned, Patchouli of the Underworld, Boss Bottled Beyond, Stronger With You Intensely, The Most Wanted Parfum, Coach for Men EDP, Gentlemen Only, Dylan Blue, Liquid Brun, Slow Explosions, Blueberry Musk, Obsidian, Sorrento, Ripple, Ghaf, Explorer. Lookup script lives only in the session, the method is fetch inside a parfumo.com tab, read .pyramid_block (nb_t, nb_m, nb_b) note imgs and .s-circle-container .text-xs accords, about 4 seconds between requests. Sauvage Parfum is Dior/sauvage-parfum (2019), Albert Einstein Quantum is atralia/quantum, Karus Gold Absolu is Khadlaj/gold-absolu.
- Parfumo blocks fast requests (it returned an Access page with 404 after about 90 quick lookups). Go slow, one lookup every few seconds, and stop if Access shows up. Even at about one lookup every 3 seconds it blocked after about 24 lookups, so do about 20 per sitting. Do not get around it. Dec 13 2026 at about 1 AM Parfumo showed a Cloudflare security verification page (403) before loading at all. Not clicked. Wait a day and retry.
- A Parfumo page with no pyramid gives one flat list, stored as notes.all and shown as one Notes row.
- Reading Fragrantica. The built-in browser gets a Cloudflare "Verify you are human" check that Claude must not click. WebFetch reads Fragrantica pages (canonical address, accords).
- New fields planned for data/prices.json: fragUrl, parfumoUrl, notes {top, mid, base} each a list of {n name, img}, accords (names, strongest first), about (our description).

### Adding a fragrance (order of operations)
1. Find its Fragrantica FID and canonical address (fragUrl).
2. Find its Parfumo page (parfumoUrl), pull the notes pyramid with each note picture address, read accords, and write the about text.
3. Bottle picture https://fimgs.net/mdimg/perfume-thumbs/dark-375x500.FID.webp.
4. Discount prices with strict matching (brand, size within 8 percent, no clones, samples or used, testers only with cap), then stock.
5. Retail price and link.
6. Check every link opens. US sites only.
7. Test locally, overlap check, push, check the live site.

### Running a fragrance check ("Run a full check" or "Run a full price check")
1. Prices and stock only, on our discount and retail sites, for every fragrance and item, plus the new adds (Paul's rule Dec 13 2026). Do NOT recheck fragUrl, Parfumo notes, accords or the about text. Those are filled once when a fragrance is added.
2. Only fill fragUrl, notes, accords or about where a fragrance is still missing them.
3. Update checked dates, test locally, push, check live.

### How the Dec 13 2026 price check was run (repeat this way)
- Built-in browser, one store at a time. Open the store's home page, then run fetch inside the page (same site, so no blocking) against Shopify /search/suggest.json?q=NAME&resources[type]=product and /products/HANDLE.js for title matches. Matching happens in the page, only the best match per fragrance per store comes back (keeps the data small). Variant ids are sent in base 36 because long number strings get hidden by the browser tool.
- Strict match. Brand word in the title or vendor, size within 8 percent of the wantlist size, no samples, decants, travel, sets or body products, no flankers (Elixir, Intense, Absolu, Extreme, Supercharged and similar unless in our name), concentration must agree (EDT, EDP, Parfum, Extrait), plain testers dropped (testers only with cap), knockoff brands like Bujairami dropped.
- Stores that answered (15). FragranceLord, Arvella Fragrance, Fragrance Nevaeh, Olfactory Factory LLC, AuraFragrance, Fragrance Flex, ZGO Perfumery, Beauty House, Aromatrail, Perfumania, ForeverLux, Fragrance Market, Parfums Raffy, Scents Angel, Beauty Encounter.
- Stores that could not be checked this way (kept their last prices). Venba Fragrance (blocks the search with 403, do not get around it), eDiscountPerfumes, Gift Express, The Perfume Spot, BeautyLiv (not Shopify search), plus FragranceNet, FragranceX, MaxAroma, Jomashop, Perfume.com.
- A listing at a checked store that the search did not find again is kept as Not confirmed (or stays Sold out if it already was).
- Owned bottles have their own pages at #/o/<fid> (renderOwnedDetail, Dec 13 2026). Same layout as a wantlist fragrance but no retail box and no gift box, back link goes to Already own, the big number is the lowest in-stock price to buy again. Already own cards open these pages and show Buy again from $X. Bottles Paul moved over with I own this still open #/f/<id>.
- Owned bottles get price checks too. data/owned.json entries carry buy {size, checked, listings} (the most common full bottle size across stores, prefer 100 ml).

### Before every push
- Local test with python3 -m http.server and Playwright, no page errors.
- Overlap check on every page at 1440, 1100 and 390 widths, cog edit mode on and off. Nothing may overlap.
- Screenshots to Paul for anything he will see.
- Update this file, then the project doc and the Mac notes copy.

## Decided, not built yet (build in this order)
1. DONE Dec 12 2026. Google sign-in for Paul only, with Firestore saving (see What is live now).
2. Chrome extension (built from scratch, ours). NEXT TO BUILD. Spec agreed Dec 12 2026 from Paul's GiftHero extension screenshots. Popup from the toolbar icon. Header with the Bohno's Wantlist logo on the left and Paul's photo on the right. A "Save to" label, then one dropdown listing Tech, Books, Clothes, Home Things, Bookmarks and every custom category, plus "+ New category" (type a name, it is created). Above the dropdown a small preview card of what was grabbed (photo, name, price, store), editable name and price. One big Add button in Bohno blue. Our dark design system, clean lines, no decorative shapes. It reads name, photo, price and link from the page Paul is on (JSON-LD Product, og:title, og:image, og:price tags, then page title as fallback), signs in with Paul's Google account (chrome.identity or a Firebase popup) and writes straight to Firestore, into a PRIVATE "New adds" section (owner only, Paul-only read and write in Firestore, like Bookmarks). Decided Dec 12 2026 night. New adds show photo, name, price, store and the chosen category, but visitors never see them. There is NO Publish now button (Paul's call). Every new add MUST be checked by Claude first, and Claude publishes it (moves it into the public items collection in its category with Deals and Retail links) and removes it from New adds. Items picked for Bookmarks can go straight to Bookmarks since Bookmarks is already private. Paul loads it unpacked in Chrome. Before building, the site needs custom categories (a Firestore list of {key, name} that the sidebar, Overview rows, category pages and Bookmarks chips all read) and non-fragrance items stored in Firestore (items collection) instead of only data/items.json.
   - Paul's rule Dec 13 2026. Checking new adds needs no extra OK. Sort each one into its category, find pricing, publish it, clear it from New adds. If an item has been much cheaper before (sales history), say so in its note with the lower price and the usual price. Dec 13 check published the Shark AV2501S vacuum (items/h-shark-av2501s) and added Lira to the wantlist.
   - Afterwards Paul says in chat "Check my new adds" (Claude goes through New adds, looks for cheaper stores, adds Deals and Retail links, fixes photos, then publishes each item to its category and clears it from New adds) or "Run a full price check" (every fragrance and item, plus the new adds).
3. iPhone Share Sheet shortcut named "Add to Wantlist" (Apple Shortcuts app, Show in Share Sheet on). Sends the shared link to a Bookmarks inbox tagged "needs details" and shows "Added to Bookmarks". Paul installs it once from an iCloud link. TikTok hides the iPhone Share Sheet behind More in its own share panel, fallback is Copy link then run the shortcut. Test in TikTok and Safari. The shortcut carries a key that can only add to the inbox. Sorting the inbox happens in a chat with Claude.
4. One time imports. GiftHero DONE Dec 12 2026. Still to do (then he leaves GiftHero, no public GiftHero API was found), his TikTok saved collection (test whether it can be read) and his bookmarks.
5. Real category pages and item detail pages for non-fragrance items. No condition labels or sub-categories. Each item opens to the sites to buy it, split into two groups, Deals and Retail. Fragrances stay as they are (trusted discounters first). Clothes are almost always discount sites (Depop is just another link).
6. Price checking for every category wherever cheaper ways exist (for example https://www.thriftbooks.com/ for books, used is fine for older novels, not for design books).
- Bookmarks is for things Paul might want someday. Owner only. One button moves an item from Bookmarks into a real category.

## Parked ideas (Paul said not now, Dec 12 2026)
- Check buttons (everything, one category, one item) with a queue. Paul will just ask Claude in chat to add or check things. Revisit only if a better way to run checks without his Mac shows up (a GitHub Actions price robot that rechecks known links was discussed, not built).

## Still open (ask Paul)
- Does the I bought this button and 30 day surprise reveal apply to non-fragrance items?
- Which sub-pages do Tech, Books, Clothes and Home Things get?

## Fragrance data notes
- prices.json fields: id, want, onlist, fragrance, house, size, site, price, retail, bottle, status, stock (ok, warn = not confirmed, bad), checked, link, note, fid, img (https://fimgs.net/mdimg/perfume-thumbs/dark-375x500.FID.webp), options, retailSite, retailLink.
- Haltane and Ingenious Ginger were removed because Paul owns them.
- Stock checking uses Shopify /search/suggest.json and /products/HANDLE.js per variant, and JSON-LD on other sites. Strict matching (brand, size within 8%, no clones, samples or used, testers only with cap). FragranceNet rate-limits fast requests (429). MaxAroma blocks scripts (403).
- Fragrance to-dos. A slow pass on Jomashop, FragranceX, Perfume.com and FragranceNet for fragrances short of listings. Retail links for fragrances sold out at discounters. Refresh data/owned.json after Paul updates Fragrantica (https://www.fragrantica.com/@bohno#wardrobe, shelf id wardrobe-shelf-have).

## Design
Dark. Bohno colors blue #5DB1D1, orange #F0531C, mustard #F2B33D, green #5BBF7E. Archivo Expanded caps headlines, Poppins body, mono labels. Skeuomorphic glass cards. Hover is outline only.

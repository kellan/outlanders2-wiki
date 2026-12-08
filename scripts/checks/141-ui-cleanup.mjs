// PR 141: UI cleanup after a review for generated-looking UI. Reader pages use the game's words, not file language:
// no internal names (KitchenFire, BeerEmpty, StrogMix), no "counted from the map file" or "in file order" notes,
// no research notes or provenance labels; no eyebrow labels, status dot, stat tiles or nav glyphs; plain blue links.
import assert from 'node:assert/strict';import fs from 'node:fs';
const root=new URL('../../dist/',import.meta.url),dist=p=>fs.readFileSync(new URL(p,root),'utf8');
const text=p=>dist(p).replace(/<script[\s\S]*?<\/script>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
// Production steps and recipes: step states and containers read as words, and reused containers are not named.
const orchard=text('production-chains/orchard/index.html');assert.ok(orchard.includes('Growing Sapling')&&!orchard.includes('GrowingSapling'),'step state spaced');
assert.ok(!text('production-chains/open-kitchen/index.html').includes('KitchenFire'),'open kitchen step state');
const winery=text('buildings/winery/index.html');assert.ok(winery.includes('(containers come back for reuse)')&&!/WineGlassEmpty|BeerEmpty/.test(winery),'reused containers');
assert.ok(text('buildings/trappers-hut/index.html').includes('Hunter Trap (full) brought back'),'brought-back container');
// Chain page: the cycle ratio in plain words; no file-order or field-guide provenance notes.
const chain=text('production-chains/bakery/index.html');assert.ok(chain.includes('Over a full cycle')&&chain.includes('5 Flour + 4 Stick into 40 Bread'),'full cycle');
assert.ok(chain.includes('Show the 7 steps')&&!/in file order|\(field guide\)|From the production steps|work rounds/.test(chain),'chain notes');
// Building page: no provenance labels, version badge, eyebrow or duplicate infobox title.
const bakery=dist('buildings/bakery/index.html');for(const s of ['fg-source','verify-badge','infobox-title','infobox-image','class="eyebrow"','Checked against','(field guide)'])assert.ok(!bakery.includes(s),'bakery: '+s);
assert.ok(bakery.includes('Outlands Field Guide')&&bakery.includes('Sources &amp; research notes for this page')||bakery.includes('Sources & research notes for this page'),'field guide card and research link stay');
// Level page: one facts line, the Starting conditions summary, no raw object table or map-file note.
const mirror=dist('levels/the-mirror/index.html'),mt=text('levels/the-mirror/index.html');
assert.ok(/<p class="level-facts">3 main objectives, 1 optional · 85-day limit<\/p>/.test(mirror),'level facts line');
for(const s of ['fact-grid','Starting objects','Counted from the map file','Not recorded','placeholder-icon','UseSocialSpot'])assert.ok(!mirror.includes(s),'level: '+s);
assert.ok(/Have villagers visit the Ritual of Hidden Light 150 times\./.test(mt),'social spot objective in words');
const elders=text('levels/single-c-eldersvillage/index.html');assert.ok(elders.includes('Expedition Crate (Dried Meat)')&&!elders.includes('DriedMeat'),'crate variant');
assert.ok(text('levels/sold-out/index.html').includes('Seed Bag ×8'),'tool names spaced');
// Home, About and the page chrome.
const home=dist('index.html');assert.ok(text('index.html').includes('Game version 32 · 393 levels and challenges')&&!home.includes('definitions'),'home stats');
for(const s of ['side-label','top-status','status-dot','side-note','nav-icon','class="eyebrow">REFERENCE'])assert.ok(!home.includes(s),'chrome: '+s);
const about=text('about/index.html');assert.ok(!/Traceable by design|source object IDs|GitHub Pages|server-side/.test(about),'about page');
// Research notes stay on the research pages.
for(const [p,s] of [['buildings/farm/','GrowingSapling'],['buildings/farm/','BuildSiteBuilderBehaviour'],['buildings/stroganoff-cookhouse/','StrogMix'],['births/','Level.BirthBabies'],['tournament/','internal key']]){
 assert.ok(!text(p+'index.html').includes(s),'reader page '+p+': '+s);const v='verification/'+p+'index.html';if(fs.existsSync(new URL(v,root)))assert.ok(text(v).includes(s),'research page keeps '+p+': '+s)}
const tour=text('tournament/index.html');assert.ok(tour.includes('Hydration Boost')&&!tour.includes('HydrationBoost')&&!tour.includes('isn’t known'),'tournament boosts');
assert.ok(!text('heroes/izzy/index.html').includes('No effect description recovered'),'no empty leader effect');
assert.ok(!text('food-production/index.html').includes('StrogMix'),'food production');
// No internal names left in reader page text (changelog history and the contributor and About pages aside).
const internal=/\b(KitchenFire|GrowingSapling|FoodReady|BigDough|AlmostStew|WoodMush|GlassTrade|WheatTrade|AnimalHideTrade|WineGlassEmpty|BeerEmpty|BarleyPorridgeEmptyPlate|HunterTrap|StrogMix|DoubleStroganoff|DriedMeat|SeedBag|FoundryTray|UseSocialSpot|HydrationBoost|SpeedBoost)\b/;
let bad=[];(function walk(d){for(const e of fs.readdirSync(new URL(d,root),{withFileTypes:true})){const p=d+e.name;if(e.isDirectory()){if(!/^(verification|pagefind|changelog|contribute|about|data|spoilers)\/?$/.test(p))walk(p+'/')}else if(e.name==='index.html'&&internal.test(text(p)))bad.push(p+': '+text(p).match(internal)[0])}})('');
assert.deepEqual(bad.slice(0,10),[],'internal names on reader pages');
// Plain blue links in light and dark, no indigo accent.
const css=dist('style.css');assert.ok(css.includes('--link:#1f5fbf')&&css.includes('--link:#8ab4ff')&&!/--(link|accent|accent-strong):#(5c5aff|4a47e0|8a88ff|a9a7ff)/.test(css),'link colours');
console.log('PASS: reader pages use game words with no internal names or file notes; no eyebrows, status dot, stat tiles or nav glyphs; blue links.');

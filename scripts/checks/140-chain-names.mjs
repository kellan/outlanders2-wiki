// PR 140: production chain pages carry their building's game names, so the language picker swaps chain links
// (the home page's Production chains box, building pages) and the chain page's own heading.
import assert from 'node:assert/strict';import fs from 'node:fs';import {harness} from '../render-harness.mjs';
const dist=p=>fs.readFileSync(new URL('../../dist/'+p,import.meta.url),'utf8');
const LJ=JSON.parse(dist('lang.json')),h=await harness(),unesc=s=>s.replace(/&#39;/g,"'").replace(/&amp;/g,'&');
assert.equal(LJ.paths['production-chains/bakery/'],'Building.Bakery');assert.equal(LJ.names['Building.Bakery'].forms[0]['de-DE'],'Bäckerei');
// Every chain page whose building has a game name is mapped, and its heading is that name, so it swaps.
const spoiler=new Set(h.pages.filter(p=>p.spoiler).map(p=>p.type+'/'+p.id));let mapped=0;
for(const [route,rec]of Object.entries(h.lookup)){if(rec.type!=='chains'||!rec.id)continue;const k=LJ.paths[route];
 if(spoiler.has('chains/'+rec.id)||spoiler.has('buildings/'+rec.id)){assert.ok(!k,'spoiler chain mapped: '+route);continue}
 if(!k)continue;mapped++;assert.equal(unesc(dist(route+'index.html').match(/<h1[^>]*>([^<]*)<\/h1>/)[1]),LJ.names[k].forms[0].en,route)}
assert.ok(mapped>=55,'chain pages mapped: '+mapped);
// Home: every chain in the Production chains box has game names, except Beer Stand (the game has no name for it).
const box=dist('index.html').replace(/<img[^>]*>/g,'').match(/<section class="index-group"><h2><a href="\.\/production-chains\/">[\s\S]*?<\/section>/)[0];
const miss=[...box.matchAll(/<li><a href="\.\/([^"]+)">([^<]+)<\/a><\/li>/g)].filter(([,href])=>!LJ.paths[href]).map(m=>m[2]);
assert.deepEqual(miss,['Beer Stand']);
console.log('PASS: production chain pages carry their building\'s game names for the language picker.');

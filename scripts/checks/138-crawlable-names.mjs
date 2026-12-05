// PR 138: the game's names in other languages are plain, linked HTML that crawlers and bots can read:
// a page per language, structured data on each object page, and entries in the sitemap and llms.txt.
import assert from 'node:assert/strict';import fs from 'node:fs';import {harness} from '../render-harness.mjs';
const dist=p=>fs.readFileSync(new URL('../../dist/'+p,import.meta.url),'utf8');
const N=JSON.parse(fs.readFileSync(new URL('../../content/reference/names.json',import.meta.url),'utf8'));
const h=await harness();
assert.equal(N.languages.length,14);for(const l of N.languages)assert.ok(l.english&&l.label&&l.lang,'language needs english, label and lang: '+l.code);
// Pages: an index and one static page per language, linked from every page's footer.
const idx=dist('names/index.html');assert.match(idx,/<h1[^>]*>Game names in other languages<\/h1>/);
for(const l of N.languages){const href=`names/${l.lang.toLowerCase()}/`;assert.ok(fs.existsSync(new URL('../../dist/'+href+'index.html',import.meta.url)),'missing '+href);assert.ok(idx.includes(`href="./${l.lang.toLowerCase()}/"`)||idx.includes(href),'index links '+href)}
const de=dist('names/de/index.html');assert.match(de,/<h1[^>]*>Names in German · Deutsch<\/h1>/);
const row=(html,en,loc,lang)=>new RegExp(`>${en}</a></td><td lang="${lang}"[^>]*>${loc}</td>`).test(html);
assert.ok(row(de,'Bakery','Bäckerei','de'),'Bakery → Bäckerei');assert.ok(row(de,'Drylands','Trockenlande','de'),'Drylands → Trockenlande');
const ar=dist('names/ar/index.html');assert.ok(row(ar,'Bakery','المخبز','ar'),'Arabic row');assert.match(ar,/<td lang="ar" dir="rtl"/);
assert.ok(row(dist('names/ja/index.html'),'Bakery','パン屋','ja'),'Japanese row');
// fr-CA pages fall back to French where the game has no Canadian French name.
assert.ok(row(dist('names/fr-ca/index.html'),'Bakery','Boulangerie','fr-CA'),'fr-CA falls back to French');
// No spoiler pages are listed: every linked page is a published, non-spoiler page.
const spoiler=new Set(h.pages.filter(p=>p.spoiler).map(p=>p.type+'/'+p.id));
const linked=[...de.matchAll(/<td><a href="([^"]+)">/g)].map(m=>m[1].replace(/^(\.\.\/)+/,''));
assert.ok(linked.length>=350,'rows: '+linked.length);
for(const href of linked){const rec=h.lookup[href];assert.ok(rec,'row links an unknown page: '+href);assert.ok(!spoiler.has(rec.type+'/'+rec.id),'spoiler page listed: '+href)}
for(const p of ['index.html','buildings/bakery/index.html'])assert.match(dist(p),/<a href="[^"]*names\/">Game names in other languages ↗<\/a>/,'footer link on '+p);
// Structured data: object pages name their subject in every language.
const ld=JSON.parse(dist('buildings/bakery/index.html').match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const thing=ld['@graph'].find(x=>x['@type']==='Thing');assert.ok(thing,'Thing in JSON-LD');assert.equal(thing.name,'Bakery');
for(const n of ['Bäckerei','パン屋','المخبز','麵包坊'])assert.ok(thing.alternateName.includes(n),'alternateName '+n);
assert.equal(ld['@graph'].find(x=>x['@type']==='WebPage')?.mainEntity?.['@id'],thing['@id']);
const biome=JSON.parse(dist('biomes/drylands/index.html').match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'].find(x=>x['@type']==='Thing');
assert.ok(biome?.alternateName.includes('Trockenlande'),'biome alternateName');
// Sitemap and llms.txt list the pages.
const sm=dist('sitemap.xml');assert.equal((sm.match(/<loc>[^<]*\/names\/[^<]*<\/loc>/g)||[]).length,15);
const llms=dist('llms.txt');assert.match(llms,/- \[Game names in other languages\]\(https:\/\/[^)]+\/names\/\)/);assert.match(llms,/## Game names in other languages\n/);
assert.equal((llms.match(/- \[Names in [^\]]+\]\(https:\/\/[^)]+\/names\/[a-z-]+\/\)/g)||[]).length,14);
console.log('PASS: game names in 14 languages are crawlable: names pages, JSON-LD alternateName, sitemap and llms.txt.');

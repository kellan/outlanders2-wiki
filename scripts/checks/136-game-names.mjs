// PR 136: a language picker shows building, plant and resource names as the game shows them in
// another language, and search finds a page by a name in any of the game's languages.
import assert from 'node:assert/strict';import fs from 'node:fs';import {harness} from '../render-harness.mjs';import {searchPageScripts,searchPageContent} from '../search.mjs';
const N=JSON.parse(fs.readFileSync(new URL('../../content/reference/names.json',import.meta.url),'utf8'));
const h=await harness(),st=s=>s.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ');
// Data: only keys the wiki already publishes, each with its English page name; Canadian French only where it differs.
const keys=new Set();for(const dir of ['buildings','resources'])for(const f of fs.readdirSync(new URL(`../../content/${dir}/`,import.meta.url)))keys.add(JSON.parse(fs.readFileSync(new URL(`../../content/${dir}/${f}`,import.meta.url),'utf8')).localization_key);
for(const [k,row]of Object.entries(N.names)){assert.ok(keys.has(k),'name for a key the wiki does not have: '+k);assert.ok(row.en,'missing English name for '+k);assert.notEqual(row['fr-CA'],row['fr-FR'],'fr-CA kept only where it differs: '+k)}
assert.equal(N.languages.length,14);assert.ok(Object.keys(N.names).length>=170);
// Pages: no visible list; the names sit in an indexed attribute so search still finds them.
const bakery=h.render('buildings/bakery/');
assert.ok(!/Names in other languages/.test(bakery),'no visible names list');
assert.match(bakery,/<span class="lang-index" data-pagefind-index-attrs="data-names" data-names="Bäckerei · Panadería · Boulangerie[^"]*パン屋[^"]*">/);
assert.match(h.render('plants/willow-tree/'),/data-names="Trauerweide/);assert.match(h.render('food/bread/'),/data-names="Brot/);
// Language picker: every page has it with all 14 languages, and lang.json maps each page to its game names.
const built=fs.readFileSync(new URL('../../dist/buildings/bakery/index.html',import.meta.url),'utf8');
const pick=built.match(/<select class="lang-pick" id="lang-pick"[^>]*>([\s\S]*?)<\/select>/);assert.ok(pick,'picker on the page');
assert.equal((pick[1].match(/<option/g)||[]).length,15);assert.match(pick[1],/<option value="de-DE" lang="de">Deutsch<\/option>/);assert.match(pick[1],/<option value="">English<\/option>/);
const LJ=JSON.parse(fs.readFileSync(new URL('../../dist/lang.json',import.meta.url),'utf8'));
assert.equal(LJ.paths['buildings/bakery/'],'Building.Bakery');assert.equal(LJ.paths['plants/carrot/'],'Field.Carrot');assert.equal(LJ.paths['food/bread/'],'Resource.Bread');
assert.equal(LJ.names['Building.Bakery']['de-DE'],'Bäckerei');assert.equal(LJ.names['Building.Bakery'].en,'Bakery');
const PJ=fs.readFileSync(new URL('../../src/page.js',import.meta.url),'utf8');assert.match(PJ,/getElementById\('lang-pick'\)/);assert.match(PJ,/localStorage\.setItem\('o2-lang'/);assert.match(PJ,/fetch\(new URL\('lang\.json',base\)\)/);
// Search: the page says so, and the script turns a name in any language into the English page name.
assert.match(searchPageContent(),/Bäckerei<\/span> finds the Bakery/);
const js=searchPageScripts('/').match(/<script>([\s\S]*)<\/script>/)[1].replace(/window\.addEventListener[\s\S]*?\}\)\}\);/,'');
const ctx={};new Function('ctx',js+';ctx.toEnglish=toEnglish;ctx.set=function(v){names=v};ctx.norm=norm')(ctx);
const list=[];for(const row of Object.values(N.names))for(const v of Object.values(row))list.push([ctx.norm(v),row.en]);ctx.set(list);
for(const [q,want]of [['パン屋','Bakery'],['面包店','Bakery'],['빵집','Bakery'],['المخبز','Bakery'],['bäckerei','Bakery'],['パン','Bread'],['Wood','Wood']])assert.equal(ctx.toEnglish(q),want,q);
console.log('PASS: language picker swaps in the game\'s names (lang.json); names indexed for search, no visible list.');

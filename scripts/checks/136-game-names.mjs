// PR 136: building, plant and resource pages list the game's own names in its other languages,
// and search finds a page by any of them.
import assert from 'node:assert/strict';import fs from 'node:fs';import {harness} from '../render-harness.mjs';import {searchPageScripts,searchPageContent} from '../search.mjs';
const N=JSON.parse(fs.readFileSync(new URL('../../content/reference/names.json',import.meta.url),'utf8'));
const h=await harness(),st=s=>s.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ');
// Data: only keys the wiki already publishes, each with its English page name; Canadian French only where it differs.
const keys=new Set();for(const dir of ['buildings','resources'])for(const f of fs.readdirSync(new URL(`../../content/${dir}/`,import.meta.url)))keys.add(JSON.parse(fs.readFileSync(new URL(`../../content/${dir}/${f}`,import.meta.url),'utf8')).localization_key);
for(const [k,row]of Object.entries(N.names)){assert.ok(keys.has(k),'name for a key the wiki does not have: '+k);assert.ok(row.en,'missing English name for '+k);assert.notEqual(row['fr-CA'],row['fr-FR'],'fr-CA kept only where it differs: '+k)}
assert.equal(N.languages.length,14);assert.ok(Object.keys(N.names).length>=170);
// Pages.
const bakery=h.render('buildings/bakery/');
assert.match(st(bakery),/Names in other languages Deutsch Bäckerei Español Panadería Français Boulangerie/);
assert.ok(bakery.includes('<dd lang="ja">パン屋</dd>')&&bakery.includes('<dd lang="ar" dir="rtl">المخبز</dd>'),'lang and dir set');
assert.ok(!/Français \(Canada\)/.test(st(bakery)),'no Canadian French row when it matches French');
assert.match(st(h.render('buildings/giant-wheel/')),/Français Grande roue Français \(Canada\) Roue géante/);
assert.match(st(h.render('plants/carrot/')),/Deutsch Karottenfeld|Français Champ de carottes/);
assert.match(st(h.render('food/bread/')),/Deutsch Brot/);
assert.match(st(h.render('plants/willow-tree/')),/Deutsch Trauerweide/);
// Search: the page says so, and the script turns a name in any language into the English page name.
assert.match(searchPageContent(),/Bäckerei<\/span> finds the Bakery/);
const js=searchPageScripts('/').match(/<script>([\s\S]*)<\/script>/)[1].replace(/window\.addEventListener[\s\S]*?\}\)\}\);/,'');
const ctx={};new Function('ctx',js+';ctx.toEnglish=toEnglish;ctx.set=function(v){names=v};ctx.norm=norm')(ctx);
const list=[];for(const row of Object.values(N.names))for(const v of Object.values(row))list.push([ctx.norm(v),row.en]);ctx.set(list);
for(const [q,want]of [['パン屋','Bakery'],['面包店','Bakery'],['빵집','Bakery'],['المخبز','Bakery'],['bäckerei','Bakery'],['パン','Bread'],['Wood','Wood']])assert.equal(ctx.toEnglish(q),want,q);
console.log('PASS: game names in 13 other languages on building, plant and resource pages; search finds pages by them.');

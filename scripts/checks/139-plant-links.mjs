// PR 139: plant names link to their plant pages (so the language picker can show them in the game's languages):
// the home page's Plants box, biome Map resources tables and level starting-object tables.
import assert from 'node:assert/strict';import fs from 'node:fs';
const dist=p=>fs.readFileSync(new URL('../../dist/'+p,import.meta.url),'utf8'),noImg=s=>s.replace(/<img[^>]*>/g,'');
const LJ=JSON.parse(dist('lang.json'));
// Home: every plant in the Plants box links its own page (it used to link the Plants index), and each has game names.
const home=noImg(dist('index.html')),box=home.match(/<section class="index-group"><h2><a href="\.\/plants\/">[\s\S]*?<\/section>/)[0];
const links=[...box.matchAll(/<li><a href="\.\/(plants\/[a-z-]+\/)">([^<]+)<\/a><\/li>/g)];
assert.equal(links.length,18,'18 plants in the home box');assert.ok(!/<li><a href="\.\/plants\/">/.test(box),'no plant links the index');
for(const [,href,name]of links){assert.ok(LJ.paths[href],'game names for '+href);assert.equal(LJ.names[LJ.paths[href]].forms[0].en,name)}
// Biomes: trees the map generator scatters link their plant pages under the plant's name, prefab names included.
const dry=noImg(dist('biomes/drylands/index.html'));for(const [slug,name]of [['nopal-tree','Nopal Tree'],['mesquite-tree','Mesquite Tree'],['date-palm-tree','Date Palm Tree']])assert.ok(dry.includes(`<a class="resource-link" href="../../plants/${slug}/">${name}</a>`),'Drylands '+name);
const trop=noImg(dist('biomes/tropiclands/index.html'));for(const [slug,name]of [['jungle-bush','Jungle Bush'],['jungle-tree','Jungle Tree'],['banana-tree','Banana Tree'],['dragon-fruit-tree','Dragon Fruit Tree']])assert.ok(trop.includes(`href="../../plants/${slug}/">${name}</a>`),'Tropiclands '+name);
assert.ok(noImg(dist('biomes/evergreen/index.html')).includes('href="../../plants/ash-tree/">Ash Tree</a>'),'Evergreen Ash Tree');
assert.ok(noImg(dist('biomes/winterlands/index.html')).includes('href="../../plants/winter-pine-tree/">Winter Pine Tree</a>'),'Winterlands Winter Pine Tree');
// Levels: grown trees placed on a map (Tree.* keys) link the plant page; no raw prefab names such as "BananaTree".
const lv=noImg(dist('levels/dandelion-springs/index.html'));
assert.ok(lv.includes('<a href="../../plants/palm-tree/">Palm Tree</a> ×'));assert.ok(lv.includes('<a href="../../plants/banana-tree/">Banana Tree</a> ×'));/* the raw starting-object table went in PR 141; the Starting conditions list links the plants */assert.ok(!/<td>BananaTree<\/td>/.test(lv));
let raw=0;for(const d of fs.readdirSync(new URL('../../dist/levels/',import.meta.url))){const f=new URL(`../../dist/levels/${d}/index.html`,import.meta.url);if(fs.existsSync(f)&&/<td>(?:AppleTree|BananaTree|PineTree|FigTree|Palm Tree|Nopal Tree|Mesquite Tree|Halloween Tree)<\/td>/.test(fs.readFileSync(f,'utf8')))raw++}
assert.equal(raw,0,'level pages with unlinked trees');
console.log('PASS: plant names link their plant pages on the home page, biome map resources and level starting objects.');

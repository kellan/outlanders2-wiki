// PR 137: the language picker also covers biomes, leaders, needs, packaged levels and the Redux challenges
// of packaged levels, and plural forms ("Winter Cabins", "loaves of Bread"), all from the game's own text.
import assert from 'node:assert/strict';import fs from 'node:fs';
const J=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url),'utf8'));
const N=J('../../content/reference/names.json'),LJ=J('../../dist/lang.json'),P=J('../../dist/pages.json').canonical_pages;
const name=(o,code='de-DE')=>N.names[N.objects[o]]?.forms[0][code];
assert.equal(name('biomes/Desert'),'Trockenlande');assert.equal(name('biomes/Halloween','en'),'Spookylands');
assert.equal(N.objects['heroes/Chico.000'],'Names.Leader.Chico.000');assert.equal(name('heroes/Chico.000','ja-JP'),'チコ');
assert.equal(name('need/cooling'),'Erfrischung');assert.ok(!N.objects['need/energy'],'the game has no name for Energy');
assert.equal(name('levels/Campaign2_Level1A'),'Plan im Tal');
assert.equal(name('levels/Campaign2_Level1A_Redux-2025-07-10'),'„Plan im Tal“ Redux');assert.equal(name('levels/Campaign2_Level1A_Redux-2025-07-10','en'),'"Valley Draft" Redux');
// The first form's English is always the wiki's own page name, so it matches the links on the site.
const pageName=new Map(P.map(p=>[p.type+'/'+p.id,p.name]));
for(const [o,k] of Object.entries(N.objects)){const n=pageName.get(o);if(n&&!o.startsWith('plants/'))assert.equal(N.names[k].forms[0].en,n,'English name differs from the page for '+o)}
// Plurals and counted plurals, and no placeholder or markup left in any form.
const forms=k=>N.names[k].forms.map(f=>[f.en,f['de-DE']]);
assert.deepEqual(forms(N.objects['resources/'+P.find(p=>p.type==='resources'&&p.name==='Bread').id]).find(f=>f[0]==='loaves of Bread'),['loaves of Bread','Laibe Brot']);
assert.ok(forms(LJ.paths['buildings/winter-cabin/']).some(f=>f[0]==='Winter Cabins'&&f[1]==='Winterhütten'));
for(const [k,row] of Object.entries(N.names))for(const f of row.forms)for(const v of Object.values(f))assert.ok(!/[\[{<]/.test(v),'unresolved text in '+k+': '+v);
// lang.json: biome, leader, need and level pages are mapped; spoiler pages are not.
for(const [path,key] of [['biomes/drylands/','Sandbox.Biome.Desert'],['heroes/chico/','Names.Leader.Chico.000'],['needs/cooling/','Concern.Refreshment'],['levels/valley-draft/','Level.Campaign2_Level1A']])assert.equal(LJ.paths[path],key,path);
for(const p of P.filter(p=>p.spoiler))assert.ok(!LJ.paths[p.path],'spoiler page mapped: '+p.path);
for(const k of new Set(Object.values(LJ.paths)))assert.ok(LJ.names[k],'missing names for '+k);
// Every biome link on the home page can be swapped.
const home=fs.readFileSync(new URL('../../dist/index.html',import.meta.url),'utf8');
const biomeLinks=[...home.matchAll(/<a [^>]*href="\.\/(biomes\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(m=>[m[1],m[2].replace(/<[^>]+>/g,'').trim()]).filter(([,t])=>t);
assert.ok(biomeLinks.length>=6,'biome links on the home page');
for(const [path,text] of biomeLinks)assert.ok(LJ.names[LJ.paths[path]]?.forms.some(f=>f.en===text),'home biome link not swappable: '+text);
// page.js swaps any form, after a count, article or back arrow, and marks right-to-left names.
const PJ=fs.readFileSync(new URL('../../src/page.js',import.meta.url),'utf8');
assert.match(PJ,/\|an\?\|the\|←\)\$\/i/);assert.match(PJ,/forms\[i\]/);assert.match(PJ,/el\.dir=L\.dir/);
console.log('PASS: picker covers biomes, leaders, needs, levels and packaged-level Reduxes, with plural forms; spoilers left out.');

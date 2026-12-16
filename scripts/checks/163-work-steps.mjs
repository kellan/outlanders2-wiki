// PR 163: kitchen and bakery pages show their steps in order, with work and waiting times, as a list whose bars
// page.js fills in turn. Checks the order (each step after the steps that feed it), the times and the reduced-motion guard.
import assert from 'node:assert/strict';import fs from 'node:fs';import {harness} from '../render-harness.mjs';
const h=await harness();const DM=h.ctx.DM||JSON.parse(fs.readFileSync(new URL('../../content/reference/decoded-mechanics.json',import.meta.url),'utf8'));
const want=['bakery','cheesery','cookie-shop','desert-cookhouse','dried-meat-shop','fondue-bar','open-kitchen','porridge-cookhouse'];
let pages=0;for(const p of h.pages.filter(p=>p.type==='buildings'&&p.id)){const s=h.render(p.path),m=s.match(/<ol class="step-list work-steps">([\s\S]*?)<\/ol>/);
 const slug=p.path.split('/')[1];if(want.includes(slug))assert.ok(m,p.path+': step list missing');if(!m)continue;pages++;
 const items=m[1].split('<li ').slice(1);assert.ok(items.length>=2,p.path+': fewer than 2 steps');
 for(const it of items){const d=+it.match(/data-d="([\d.]+)"/)[1];assert.ok(d>=0.4&&d<=6,p.path+': bar time '+d);assert.ok(/Villager works · |Villager, no work time|Waits on its own · |Happens at once/.test(it),p.path+': step note');assert.ok(!/Cow Adult|Grape Source/.test(it),p.path+': source name')}
 // Order: an item that a step uses is never made by a later step.
 const made=items.map(it=>{const [l,r]=it.split('class="arrow"');const names=x=>[...x.matchAll(/<strong>[\d.,]+<\/strong> ([^<]+)</g)].map(a=>a[1].trim());return {in:names(l),out:names(r||'')}});
 made.forEach((x,i)=>x.in.forEach(n=>assert.ok(!made.slice(i+1).some(y=>y.out.includes(n)),p.path+': '+n+' used before it is made')));}
assert.ok(pages>=10,'pages with steps: '+pages);
const cheese=h.render('buildings/cheesery/');assert.ok(/From a cow[\s\S]*Milk[\s\S]*Wet Cheese[\s\S]*Waits on its own · 6 min 40 s · 6 at a time[\s\S]*6<\/strong> Cheese/.test(cheese),'Cheesery runs from milk to cheese, with the 6 min 40 s wait');
assert.ok(/Meat or Egg can take the place of Veggie\./.test(h.render('buildings/open-kitchen/')),'Open Kitchen notes its other ingredients');
const pj=fs.readFileSync(new URL('../../src/page.js',import.meta.url),'utf8'),css=fs.readFileSync(new URL('../../src/style.css',import.meta.url),'utf8');
assert.ok(pj.includes("prefers-reduced-motion: reduce)').matches)return")&&pj.includes('ol.work-steps'),'page.js plays the steps, not under reduced motion');
assert.ok(css.includes('.work-steps:not(.ws-live) .ws-bar{display:none}'),'bars hidden until page.js runs');
console.log('PASS: steps in order on '+pages+' kitchen and bakery pages; Cheesery milk to cheese; reduced motion respected.');

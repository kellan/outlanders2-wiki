// PR 164: Update 33 lets Markets store Mushrooms. Checks the Market page, the Mushroom page and the history row.
import assert from 'node:assert/strict';import {harness} from '../render-harness.mjs';
const h=await harness();const m=h.render('buildings/market/'),txt=s=>s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const t=txt(m);
assert.ok(/Eggs , Meats and Mushrooms for convenient access/.test(t),'Market description lists Mushrooms');
assert.ok(/Takes in Egg , Veggie , Fruit , Meat and Mushroom for storage/.test(t),'Market takes in Mushroom');
assert.ok(/Update 33[\s\S]*Market workers now also gather and store Mushrooms/.test(t),'Market history has Update 33');
assert.ok(/Seen in play[\s\S]*Markets can hold Mushrooms\. player report, 2026-12-19/.test(t),'maintainer report shown');
assert.ok(/Used by[\s\S]{0,200}Market/.test(txt(h.render('resources/mushroom/'))),'Mushroom page lists the Market');
console.log('PASS: Market stores Mushrooms on the Market and Mushroom pages, with its Update 33 history.');

// PR 165: the Spoilers page lists the old, unused Blacksmith and Foundry after the tournament seasons and before the method note.
import assert from 'node:assert/strict';import {harness} from '../render-harness.mjs';
const h=await harness(),html=h.render('spoilers/'),t=html.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const seasons=t.indexOf('Tournament seasons waiting in the files'),unused=t.indexOf('Unused buildings in the files'),how=t.indexOf('How we tell');
assert.ok(seasons>=0&&unused>seasons&&how>unused,'unused buildings sit between the seasons and the method note');
assert.match(t,/since before Update 16/);assert.match(t,/no sign they’re coming to the game/);
assert.match(t,/Blacksmith Makes iron tools\./);assert.match(t,/1 Stick and a head make an iron axe, hammer or scythe\./);
assert.match(t,/Foundry Smelts the Iron the Blacksmith uses\./);
assert.doesNotMatch(html,/id="unused"[\s\S]*?Not seen in game yet[\s\S]*?id="how-we-tell"/,'no upcoming-content tag on the unused buildings');
console.log('PASS: Spoilers page lists the unused Blacksmith and Foundry.');

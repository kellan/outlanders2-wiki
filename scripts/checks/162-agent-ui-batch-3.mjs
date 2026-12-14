// PR 162: UI clean-up agent batch 3. Recipe infobox rows no longer carry a "ratio" note; "per cycle" and
// "per trade" stay where a timed process or a trade exists.
import assert from 'node:assert/strict';import {harness} from '../render-harness.mjs';
const h=await harness();
let cycles=0;for(const p of h.pages.filter(p=>p.type==='buildings'&&p.id)){const s=h.render(p.path);
 assert.ok(!/objective-note">\s*(ratio|per unit)\s*</.test(s),p.id+': ratio/per unit note');if(/objective-note">per cycle</.test(s))cycles++}
assert.ok(cycles>=20,'per cycle notes kept: '+cycles);
console.log('PASS: no "ratio" recipe notes; "per cycle" kept on '+cycles+' building pages.');

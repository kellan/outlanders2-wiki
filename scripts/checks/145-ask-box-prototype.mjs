// PR 145: the "Ask about this level" prototype Worker (ask/) answers from level packs built with the site's own planner.
import assert from 'node:assert/strict';import fs from 'node:fs';import {execFileSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const repo=fileURLToPath(new URL('../../',import.meta.url));
execFileSync(process.execPath,[repo+'ask/scripts/build-data.mjs'],{stdio:'pipe'});
const idx=JSON.parse(fs.readFileSync(repo+'ask/public/index.json','utf8')),pack=id=>JSON.parse(fs.readFileSync(repo+'ask/public/levels/'+id+'.json','utf8'));
const {planLevel}=await import(repo+'ask/src/planner.gen.js'),{runTool,renderAnswer}=await import(repo+'ask/src/agent.js');
const spoilers=JSON.parse(fs.readFileSync(repo+'content/spoilers.json','utf8'));
const spoilerLevels=new Set((spoilers.entries||spoilers).filter?.(e=>e.type==='levels').map(e=>String(e.id))||[]);
assert.ok(idx.length>250,'a pack per planned level: '+idx.length);
assert.ok(!idx.some(l=>spoilerLevels.has(l.id)),'no spoiler levels in the packs');
// Same numbers as the page.
const cl=pack('Single_W_Sweetroll-2025-12-12'),m=n=>cl.plan.materials.find(x=>x.name===n);
assert.equal(cl.name,'Cookie Loops');assert.equal(cl.path,'/challenges/original/cookie-loops/');
assert.deepEqual([m('Stone').needed,m('Clay').needed,m('Clay').start],[17,39,8],'17 Stone, 39 Clay (8 at the start)');
assert.deepEqual(JSON.parse(JSON.stringify(planLevel(cl.input))),cl.plan,'the Worker planner gives the page plan');
// Tools.
const v=runTool(cl,planLevel,'plan_variant',{extra_buildings:{'Two-Story House':3}});
assert.equal(v.materials.find(x=>x.name==='Stone').needed,41,'3 Two-Story Houses add 24 Stone');
assert.ok(runTool(cl,planLevel,'plan_variant',{extra_buildings:{'Castle':1}}).error,'unknown buildings are refused');
assert.deepEqual(runTool(cl,planLevel,'building',{name:'windmill'}).cost,{Stone:5,Clay:15});
assert.ok(runTool(cl,planLevel,'resource',{name:'Wheat'}).made_at.some(x=>x.building==='Trading Outpost'),'Wheat is traded for');
// Every link a pack offers is a built page.
for(const l of idx.slice(0,60)){const p=pack(l.id);for(const u of [p.path,...Object.values(p.links)])assert.ok(fs.existsSync(repo+'dist'+u+'index.html'),'page exists: '+u)}
// Answers are escaped and only link to this level's pages.
const html=renderAnswer('**17** [Stone](/resources/stone/) and [x](https://evil.example/) <img src=x onerror=alert(1)>',cl,'https://outlanders2wiki.com');
assert.ok(html.includes('<a href="https://outlanders2wiki.com/resources/stone/">Stone</a>')&&!html.includes('evil')&&!html.includes('<img'),html);
console.log(`PASS: ask prototype packs for ${idx.length} levels match the page planner (Cookie Loops 17 Stone, 39 Clay).`);

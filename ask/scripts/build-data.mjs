// Writes the level packs the ask Worker answers from: ask/public/levels/<id>.json and ask/public/index.json.
// Run after `npm run build` at the repo root. Uses the same planner input and planner code as the level pages.
import fs from 'node:fs';import vm from 'node:vm';import {fileURLToPath} from 'node:url';
import {harness} from '../../scripts/render-harness.mjs';

const out=fileURLToPath(new URL('../public/',import.meta.url));
const h=await harness();
const packs=JSON.parse(vm.runInContext(`JSON.stringify(W.levels.filter(l=>l.scenario&&!isSuppressed('levels',l.id)&&!spoilerEntry('levels',l.id)&&pageLookup['levels/'+l.id]).map(l=>{
 const p=plannerInput(l);if(!p)return null;const {input,names}=p;
 const goalCount=Object.keys(input.goals.goods).length+Object.keys(input.goals.buildings).length+(input.goals.population?1:0);if(!goalCount)return null;
 const bpath=n=>{const id=names.buildings[n];return id!=null&&pageLookup['buildings/'+id]?'/'+pageLookup['buildings/'+id].path:null};
 const rnames=new Set([...input.gathered,...Object.keys(input.start),...Object.keys(input.goals.goods)]);
 for(const b of input.buildings){for(const k of Object.keys(b.cost))rnames.add(k);for(const r of b.recipes){for(const k of Object.keys(r.inputs))rnames.add(k);for(const k of Object.keys(r.outputs))rnames.add(k)}}
 const links={};for(const b of input.buildings){const u=bpath(b.name);if(u)links[b.name]=u}
 for(const n of rnames){const r=D.resources.find(x=>x.publicly_named&&x.name===n&&!isSuppressed('resources',x.id));const pg=r&&pageLookup['resources/'+r.id];if(pg)links[n]='/'+pg.path}
 return {id:l.id,name:l.name,path:'/'+pageLookup['levels/'+l.id].path,plants:Object.keys(names.plants),input,links,plan:planLevel(input)}
}).filter(Boolean))`,h.ctx));
fs.rmSync(out+'levels',{recursive:true,force:true});fs.mkdirSync(out+'levels',{recursive:true});
for(const p of packs)fs.writeFileSync(out+'levels/'+encodeURIComponent(p.id)+'.json',JSON.stringify(p));
fs.writeFileSync(out+'index.json',JSON.stringify(packs.map(p=>({id:p.id,name:p.name,path:p.path})).sort((a,b)=>a.name.localeCompare(b.name))));
const bad=packs.filter(p=>!/^[\w.\-]+$/.test(p.id));if(bad.length)throw new Error('Level ids the Worker would refuse: '+bad.map(p=>p.id).join(', '));
// The site's planner, as an ES module for the Worker bundle (src/planner.js is a plain script on the site).
fs.writeFileSync(fileURLToPath(new URL('../src/planner.gen.js',import.meta.url)),'// Generated from src/planner.js by ask/scripts/build-data.mjs. Do not edit.\n'+fs.readFileSync(fileURLToPath(new URL('../../src/planner.js',import.meta.url)),'utf8')+'\nexport {planLevel};\n');
console.log(`Wrote ${packs.length} level packs to ask/public/levels/ and src/planner.gen.js.`);

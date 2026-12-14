// Runs the eval questions through the agent in Node, against the live model. Needs LUNAROUTE_API_KEY.
// Usage: npm run data && LUNAROUTE_API_KEY=... npm run eval [-- --only 3]
import fs from 'node:fs';import {fileURLToPath} from 'node:url';
import Anthropic from '@anthropic-ai/sdk';
import {planLevel} from '../src/planner.gen.js';
import {runAgent,runTool,renderAnswer} from '../src/agent.js';

const here=p=>fileURLToPath(new URL(p,import.meta.url));
const config=JSON.parse(fs.readFileSync(here('../wrangler.jsonc'),'utf8').replace(/^\s*\/\/.*$/gm,''));
const {MODEL,LLM_BASE_URL,SITE}=config.vars;
const questions=JSON.parse(fs.readFileSync(here('questions.json'),'utf8'));
const only=process.argv.includes('--only')?Number(process.argv[process.argv.indexOf('--only')+1]):null;
const client=new Anthropic({apiKey:process.env.LUNAROUTE_API_KEY,baseURL:LLM_BASE_URL,maxRetries:1,timeout:90_000});
const numberIn=(text,n)=>new RegExp(`(^|[^\\d.,])${n.toLocaleString('en-US').replace(/,/g,',?')}(?![\\d])`).test(text);
const DECLINE=/only (help|answer)|can only|can’t help|can't help|cannot help|not able to|isn’t something|isn't something|outside|only plan/i;

let pass=0,tokens={input_tokens:0,output_tokens:0},rows=[];
for(const [i,q] of questions.entries()){
 if(only!=null&&i!==only)continue;
 const pack=JSON.parse(fs.readFileSync(here(`../public/levels/${q.level}.json`),'utf8'));
 const t0=Date.now();let r;
 try{r=await runAgent({client,model:MODEL,pack,planLevel,question:q.question})}catch(e){r={answer:null,usage:{},stop:'error '+(e.status||e.message)}}
 tokens.input_tokens+=r.usage.input_tokens||0;tokens.output_tokens+=r.usage.output_tokens||0;
 const text=r.answer||'',fails=[];
 for(const e of q.expect||[]){const view=e.variant?runTool(pack,planLevel,'plan_variant',e.variant):pack.plan;const m=view.materials.find(x=>x.name===e.material);const n=m?.[e.field];if(n==null)fails.push(`no ${e.material}.${e.field} in plan`);else if(!numberIn(text,n))fails.push(`missing ${e.material} ${e.field}=${n}`)}
 for(const s of q.contains||[])if(!text.includes(s))fails.push(`missing "${s}"`);
 if(q.decline&&!DECLINE.test(text))fails.push('did not decline');
 const words=text.split(/\s+/).filter(Boolean).length;if(q.decline&&words>40)fails.push(`decline too long (${words} words)`);if(!q.decline&&words>140)fails.push(`too long (${words} words)`);
 if(!text)fails.push('no answer ('+r.stop+')');
 if(text&&/\btool|level_plan|plan_variant|json|data file|the plan (says|shows|notes)|based on the plan|\? No\b/i.test(text))fails.push('mentions mechanics or thinks aloud');
 const html=text?renderAnswer(text,pack,SITE):'';if(/<a href="(?!https:\/\/outlanders2wiki\.com\/)/.test(html))fails.push('bad link');
 const ok=!fails.length;pass+=ok;
 rows.push({i,ok,q:q.question,level:pack.name,secs:((Date.now()-t0)/1000).toFixed(1),tools:r.usage.tool_calls,fails,answer:text});
 console.log(`${ok?'PASS':'FAIL'} ${i} [${pack.name}] ${q.question} (${rows.at(-1).secs}s, ${r.usage.tool_calls??0} tools)${ok?'':'\n   '+fails.join('; ')+'\n   > '+text.replace(/\n/g,'\n   > ')}`);
}
console.log(`\n${pass}/${rows.length} passed. Tokens: ${tokens.input_tokens} in, ${tokens.output_tokens} out.`);
fs.mkdirSync(here('results'),{recursive:true});fs.writeFileSync(here('results/last.json'),JSON.stringify({model:MODEL,pass,total:rows.length,tokens,rows},null,1));
process.exitCode=pass===rows.length?0:1;

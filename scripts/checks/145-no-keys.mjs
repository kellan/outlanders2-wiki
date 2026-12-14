// PR 145: no API keys or private keys in tracked files, the built site or the ask Worker's static files.
// Keys belong in Worker secrets or the environment, never in the repo or anything a browser loads.
import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const repo=fileURLToPath(new URL('../../',import.meta.url));
const PATTERNS=[
 ['LunaRoute key',/\blr_(?:org_|platform_)?[0-9a-f]{32,}/],
 ['Cloudflare token',/\bcfut_[A-Za-z0-9]{20,}/],
 ['Anthropic key',/\bsk-ant-[A-Za-z0-9_-]{20,}/],
 ['OpenAI-style key',/\bsk-(?:proj-)?[A-Za-z0-9]{32,}/],
 ['GitHub token',/\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{40,})/],
 ['AWS key',/\bAKIA[0-9A-Z]{16}\b/],
 ['Private key',/-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/],
];
const files=new Set(execFileSync('git',['ls-files','-z'],{cwd:repo,encoding:'utf8'}).split('\0').filter(Boolean).map(f=>path.join(repo,f)));
const walk=d=>{if(!fs.existsSync(d))return;for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())walk(p);else files.add(p)}};
walk(repo+'dist');walk(repo+'ask/public');
const hits=[];let n=0;
for(const f of files){if(!fs.existsSync(f)||/\.(png|jpe?g|webp|gif|ico|woff2?|ttf|pf_\w+)$/i.test(f))continue;const st=fs.statSync(f);if(!st.isFile()||st.size>50e6)continue;n++;
 const text=fs.readFileSync(f,'utf8');for(const [name,re] of PATTERNS)if(re.test(text)&&!f.endsWith('145-no-keys.mjs'))hits.push(`${name} in ${path.relative(repo,f)}`)}
assert.deepEqual(hits,[],'keys found:\n'+hits.join('\n'));
console.log(`PASS: no API or private keys in ${n} tracked, built and Worker files.`);

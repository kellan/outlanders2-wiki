// Import the game's own names for buildings, plants and resources in every language it ships.
// Input: the research export (research repo tools/export_names.py → data/names-<version>.json).
// Output: content/reference/names.json, kept to the localization keys of records the wiki already has,
// so it adds no names the wiki does not already publish in English.
// Usage: node scripts/import-names.mjs PATH/TO/names-32-257.json "32 build 257"
import fs from 'node:fs';
import path from 'node:path';
import {project} from './compile-content.mjs';

// Endonyms, in the order shown on pages. Canadian French is kept only where it differs from French.
export const LANGUAGES=[
 {code:'de-DE',lang:'de',label:'Deutsch'},
 {code:'es-ES',lang:'es',label:'Español'},
 {code:'fr-FR',lang:'fr',label:'Français'},
 {code:'fr-CA',lang:'fr-CA',label:'Français (Canada)'},
 {code:'it-IT',lang:'it',label:'Italiano'},
 {code:'nl-NL',lang:'nl',label:'Nederlands'},
 {code:'pt-PT',lang:'pt-PT',label:'Português'},
 {code:'tr-TR',lang:'tr',label:'Türkçe'},
 {code:'ru-RU',lang:'ru',label:'Русский'},
 {code:'ar',lang:'ar',label:'العربية',dir:'rtl'},
 {code:'ja-JP',lang:'ja',label:'日本語'},
 {code:'ko-KR',lang:'ko',label:'한국어'},
 {code:'zh-Hans',lang:'zh-Hans',label:'简体中文'},
 {code:'zh-Hant',lang:'zh-Hant',label:'繁體中文'}
];

if(import.meta.url===`file://${process.argv[1]}`){
 const [input,version]=process.argv.slice(2);
 if(!input||!version)throw new Error('Usage: node scripts/import-names.mjs NAMES_JSON "32 build 257"');
 const src=JSON.parse(fs.readFileSync(input,'utf8')).names;
 // English: the wiki's own page name, so search can turn a name typed in another language into it.
 const english=new Map();
 for(const dir of ['buildings','resources'])for(const f of fs.readdirSync(path.join(project,'content',dir)).filter(f=>f.endsWith('.json')).sort()){
  const r=JSON.parse(fs.readFileSync(path.join(project,'content',dir,f),'utf8'));
  if(r.localization_key&&(!english.has(r.localization_key)||/Variant/.test(english.get(r.localization_key))))english.set(r.localization_key,r.name);
 }
 const names={};
 for(const k of [...english.keys()].sort()){
  const row=src[k];if(!row)continue;const out={en:english.get(k)};
  for(const {code}of LANGUAGES){const v=row[code];if(!v)continue;if(code==='fr-CA'&&v===row['fr-FR'])continue;out[code]=v}
  names[k]=out;
 }
 const file={game_version:version,source:'The game’s localization tables, read from resources.assets by the research repo’s tools/export_names.py.',languages:LANGUAGES,names};
 fs.writeFileSync(path.join(project,'content/reference/names.json'),JSON.stringify(file,null,1)+'\n');
 console.log(Object.keys(names).length,'names written');
}

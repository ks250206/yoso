// Generate the reference with the same compiler used for releases.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const doc = mod => JSON.parse(execFileSync('shiki',['--frontend','stage0','doc','src/'+mod+'.shiki','--format','json']));
const entries = doc('lib').reexports;
for (const item of doc('fem').functions) {
  if(item.name.includes('.')) entries.push({...item,declaredIn:'fem'});
}
const sorted = entries.map(e=>({
  name:e.name,source:e.declaredIn,signature:e.signature.replace(/\s+/g,' '),description:e.documentation
})).sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0);
const api = Object.fromEntries(sorted.map(e=>[e.name,e.signature]));
assert.equal(Object.keys(api).length,entries.length,'duplicate symbol');
const baseline = 'scripts/api-v1.json';
const reference = 'docs/api.json';
const json = data => JSON.stringify(data,null,2)+'\n';
if(process.argv.includes('--init') && !process.env.CI) writeFileSync(baseline,json(api),{flag:'wx'});
for(const [name,signature] of Object.entries(JSON.parse(readFileSync(baseline)))) {
  assert.equal(api[name],signature,'incompatible public declaration: '+name);
}
if(process.argv.includes('--update')) writeFileSync(reference,json(sorted));
assert.equal(readFileSync(reference,'utf8'),json(sorted),'run node scripts/api.mjs --update');
console.log('Verified '+sorted.length+' public declarations');

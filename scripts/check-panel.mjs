import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {compute} from '../docs/panel.mjs';

assert.equal(compute('Y1,2').tag,'Err');
for(const [nx,ny] of [[4,2],[16,8]]) {
  const tags = Array.from({length:nx*ny},(_,i)=>i%5===0?1:0);
  const model = ['Y1', nx,ny,nx/4,3*nx/4,0.002,0.001,0.2,298.15,5,0.1,2,0.4,...tags].join(',');
  const rows = execFileSync('shiki',['--frontend','stage0','run','--',model],{cwd:'examples/bench',encoding:'utf8'})
    .trim().split('\n').slice(1).map(row=>row.split(',').map(Number));
  const result = compute(model);
  assert.equal(result.tag,'Ok',result.error);
  const [I,P,Q,...data] = result.value;
  assert.ok(Math.abs(I*0.2-P)<1e-8 && Math.abs(Q-P)<1e-8);
  assert.equal(rows.length,(nx+1)*(ny+1));
  assert.equal(data.length,2*(rows.length+nx*ny));
  rows.forEach((r,i)=>{
    assert.ok(Math.abs(r[2]-data[i])<1e-9);
    assert.ok(Math.abs(r[3]-data[i+rows.length])<1e-8);
  });
  console.log('Shiki vs JS verified on '+rows.length+' nodes');
}

import {calibrate} from '../docs/panel.mjs';
import {readFileSync} from 'node:fs';
const input=readFileSync('examples/loading/data/tran.csv','utf8');
const sample=readFileSync('docs/tran.csv','utf8');
assert.equal(sample,input);
assert.equal(calibrate('wrong,units\n0,2').tag,'Err');
const result=calibrate(input);
assert.equal(result.tag,'Ok',result.error);
const reference=readFileSync('docs/experiments/loading.csv','utf8').trim().split('\n').slice(1)
  .flatMap(line=>line.split(',').slice(0,6).map(Number));
assert.equal(result.value.length,9+reference.length);
reference.forEach((v,i)=>assert.ok(Math.abs(result.value[i+9]-v)<1e-7));
console.log('Loading calibration matched the interpreter on '+reference.length/6+' observations');

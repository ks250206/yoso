'use strict';
const el = id => document.getElementById(id);
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const palette = [[20,45,96],[6,124,153],[95,195,174],[247,218,112],[228,74,37]];
function color(t) {
  const u = Math.min(4,Math.max(0,4*t));
  const i = Math.min(3,Math.floor(u));
  const rgb = palette[i].map((v,j) => Math.round(v+(u-i)*(palette[i+1][j]-v)));
  return 'rgb('+rgb.join(',')+')';
}
// Reader for the bundled legacy ASCII triangle files only.
function read(text) {
  const words = text.trim().split(/\s+/);
  let pos = words.indexOf('POINTS');
  if (pos < 0) throw Error('missing points');
  const n = Number(words[pos+1]);
  pos += 3;
  const take = count => Array.from({length:count},()=>Number(words[pos++]));
  const points = Array.from({length:n},()=>take(3));
  const ne = Number(words[pos+1]);
  pos += 3;
  const cells = Array.from({length:ne},()=>take(4).slice(1));
  pos += 2+ne;
  const data = {};
  let size = 0;
  while (pos < words.length) {
    const type = words[pos++], name = words[pos++];
    if (type === 'POINT_DATA' || type === 'CELL_DATA') {
      size = Number(name);
      continue;
    }
    if (type !== 'SCALARS' && type !== 'VECTORS') throw Error('invalid field');
    const vector = type === 'VECTORS';
    pos += vector ? 1 : 4;
    data[name] = vector ? Array.from({length:size},()=>Math.hypot(...take(3))) : take(size);
  }
  return {points,cells,data};
}
let model;
function draw() {
  if (!model) return;
  const {points,cells,data} = model;
  const key = el('field').value;
  const factor = {T_K:1e6,V:1000,mises_Pa:1e-6,yy_Pa:1e-6,u_m:1e9}[key] || 1;
  const values = data[key].map(x=>(x-(key==='T_K'?298.15:0))*factor);
  const nodal = values.length === points.length;
  const lo = Math.min(...values), hi = Math.max(...values);
  cells.forEach((ids,i)=>{
    const v = nodal ? ids.reduce((a,j)=>a+values[j],0)/3 : values[i];
    ctx.beginPath();
    for (const j of ids) ctx.lineTo(points[j][0]*600000,600-points[j][1]*600000);
    ctx.closePath();
    ctx.fillStyle = color((v-lo)/(hi-lo || 1));
    ctx.strokeStyle = el('grid').checked ? '#122a3b88' : ctx.fillStyle;
    ctx.fill();
    ctx.stroke();
  });
  ctx.setLineDash([9,6]);
  ctx.strokeStyle = 'white';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0,100); ctx.lineTo(1200,100); ctx.stroke();
  ctx.setLineDash([]); ctx.lineWidth = 1;
  el('scale').replaceChildren(...[lo,(lo+hi)/2,hi].map(v=>{
    const label = document.createElement('span');
    label.textContent = Number(v.toPrecision(5));
    return label;
  }));
  el('note').textContent = '白線より上が Li 層。'+(nodal?'節点値の範囲を示し、面は頂点平均で着色。':'要素値で着色。');
}
async function load() {
  const level = el('refine').value;
  const file = 'pellet-'+level+'.vtk';
  el('download').href = file;
  el('note').textContent = '読み込み中…';
  model = null;
  ctx.clearRect(0,0,1200,600);
  try {
    const response = await fetch(file);
    if (!response.ok) throw Error(response.status);
    const text = await response.text();
    if (level !== el('refine').value) return;
    model = read(text);
    draw();
  } catch {
    el('note').textContent = '図を表示できません。VTK ファイルを直接開いてください。';
  }
}
el('refine').onchange = load;
el('field').onchange = el('grid').onchange = draw;
load();

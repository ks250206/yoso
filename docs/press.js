'use strict';
// The curves are FEM output from examples/press. No interpolation between runs.
const byId = id => document.getElementById(id);
const ns = 'http://www.w3.org/2000/svg';
let rows = [];
function svgNode(tag, attributes, label) {
  const node = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  if (label !== undefined) node.textContent = label;
  return node;
}
function render() {
  if (!rows.length) return;
  const chart = byId('graph');
  const key = Number(byId('quantity').value);
  const max = [0,1,1.2,0.001,0.00015,12][key];
  const digits = [0,2,2,5,6,1][key];
  const x = t => 86 + t * 600 / 270;
  const y = v => 258 - v * 225 / max;
  chart.replaceChildren();
  chart.append(svgNode('rect',{x:x(120),y:23,width:x(210)-x(120),height:235,fill:'#e7f3ed'}));
  for (let i=0;i<=3;i++) {
    const v=max*i/3;
    chart.append(svgNode('path',{d:'M86 '+y(v)+'H686',stroke:'#cddbd9'}));
    chart.append(svgNode('text',{x:78,y:y(v)+5,'text-anchor':'end'},v.toFixed(digits)));
  }
  for (let t=0;t<=270;t+=30) {
    chart.append(svgNode('text',{x:x(t),y:282,'text-anchor':'middle'},t===270?'270 s':t));
  }
  chart.append(svgNode('text',{x:x(165),y:17,'text-anchor':'middle'},'押し込み量一定'));
  chart.append(svgNode('polyline',{points:rows.map(r=>x(r[0])+','+y(r[key])).join(' '),
    fill:'none',stroke:'#02685d','stroke-width':3}));
  const index = Number(byId('instant').value);
  rows.forEach((r,i)=>{
    chart.append(svgNode('circle',{cx:x(r[0]),cy:y(r[key]),r:i===index?7:3,
      fill:i===index?'#d85727':'#02685d'}));
  });
  const [t,d,p,plastic,creep,overlap] = rows[index];
  byId('readout').textContent = t+' s　押し込み '+Number(d.toFixed(4))+' µm　接触圧 '+p.toFixed(4)+
    ' MPa　食い込み '+overlap.toFixed(2)+' nm　相当塑性ひずみ '+plastic.toFixed(7)+'　相当クリープひずみ '+creep.toFixed(7);
}
async function loadRun() {
  const run = byId('run').value;
  const file = run+'.csv';
  byId('csv').href = file;
  try {
    const response = await fetch(file);
    if (!response.ok) throw Error(response.status);
    const data = (await response.text()).trim().split(/\r?\n/).slice(1).map(line=>line.split(',').map(Number));
    if (run !== byId('run').value) return;
    if (!data.length || data.some(r=>r.length!==6 || !r.every(Number.isFinite))) throw Error('CSV');
    const slider = byId('instant');
    const time = rows.length ? rows[Number(slider.value)][0] : 210;
    rows = data;
    slider.max = rows.length-1;
    slider.value = rows.findIndex(r=>r[0]>=time);
    render();
  } catch {
    rows = [];
    byId('graph').replaceChildren();
    byId('readout').textContent = 'CSV を読み込めません。下のリンクから計算結果を保存してください。';
  }
}
byId('run').onchange = loadRun;
byId('quantity').onchange = byId('instant').oninput = render;
loadRun();

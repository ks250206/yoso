'use strict';
const node = id => document.getElementById(id);
async function table(file) {
  const response = await fetch('data/'+file+'.csv');
  if (!response.ok) throw Error(file);
  return (await response.text()).trim().split(/\r?\n/).slice(1).map(line=>line.split(',').map(Number));
}
function color(x) {
  const t = Math.max(0,Math.min(1,x));
  const stops = [[32,47,95],[30,147,147],[243,226,123],[198,64,20]];
  const i = Math.min(2,Math.floor(3*t));
  return 'rgb('+stops[i].map((c,k)=>Math.round(c+(3*t-i)*(stops[i+1][k]-c))).join(',')+')';
}
async function show(name) {
  const slider = node(name+'-step');
  const caption = node(name+'-value');
  const canvas = node(name+'-view');
  const size = canvas.width;
  try {
    const [summary,field] = await Promise.all([table(name),table(name+'-field')]);
    const ctx = canvas.getContext('2d');
    const max = Math.max(...field.map(r=>r.at(-1)));
    function render() {
      const step = Number(slider.value);
      const data = field.filter(r=>r[0]===step);
      const row = summary.find(r=>r[0]===step);
      ctx.clearRect(0,0,size,size);
      if (name === 'adaptive') {
        if (data.length !== row[2]) throw Error('mesh');
        for (const [,x,y,u,v,s,t,error] of data) {
          ctx.beginPath();
          ctx.moveTo(x*size,(1-y)*size);
          ctx.lineTo(u*size,(1-v)*size);
          ctx.lineTo(s*size,(1-t)*size);
          ctx.closePath();
          ctx.fillStyle = color(error/max);
          ctx.fill();
          ctx.strokeStyle = '#ffffffad';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        caption.textContent = step+' 回細分化　'+row[1]+' 節点　'+row[2]+' 要素　誤差指標 '+row[3].toFixed(5);
      } else {
        if (data.length !== 100) throw Error('phase');
        for (const [,i,value] of data) {
          ctx.fillStyle = color((value+1)/2);
          ctx.fillRect(i%10*size/10,(9-Math.floor(i/10))*size/10,size/10,size/10);
        }
        caption.textContent = 'ステップ '+step+'　質量 '+row[1].toFixed(5)+'　自由エネルギー '+row[2].toFixed(5);
      }
    }
    slider.oninput = render;
    render();
  } catch {
    caption.textContent = 'データを表示できません。下の CSV から数値を確認できます。';
  }
}
show('adaptive');
show('phasefield');

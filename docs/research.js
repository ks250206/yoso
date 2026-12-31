'use strict';

async function loadPlating() {
  const get = id => document.getElementById(id);
  const status = get('cycle');
  const slider = get('time');
  const choice = get('field');
  const stops = [[32,47,95],[30,147,147],[243,226,123],[198,64,20]];
  function draw(id, data, column, min, max) {
    const canvas = get(id);
    const ctx = canvas.getContext('2d');
    const w = canvas.width / 9;
    for (const row of data) {
      const t = 3 * Math.max(0, Math.min(1, (row[column]-min)/(max-min)));
      const k = Math.min(2, Math.floor(t));
      const rgb = stops[k].map((a,i) => Math.round(a + (t-k)*(stops[k+1][i]-a)));
      ctx.fillStyle = 'rgb('+rgb.join(',')+')';
      ctx.fillRect(Math.round(row[1])*w, (8-Math.round(row[2]))*w, w, w);
    }
  }
  try {
    const response = await fetch('research/plating.csv');
    if (!response.ok) throw Error('CSV');
    const rows = (await response.text()).trim().split(/\r?\n/).slice(1).map(line => line.split(',').map(Number));
    const fields = {
      ions: [4,16000,20000,'16,000','20,000','mol/m³'],
      voltage: [5,-0.02,0.02,'−20','20','mV'],
      damage: [7,0,1,'0','1','']
    };
    function render() {
      const step = Number(slider.value);
      const data = rows.filter(row => row[0] === step);
      const tip = data.find(row => row[1] === 4 && row[2] === 3);
      if (!tip || data.length !== 81 || data.some(r => r.length !== 8 || !r.every(Number.isFinite))) throw Error('field');
      const [col, min, max, lo, hi, unit] = fields[choice.value];
      const stage = step === 0 ? '初期状態' : step <= 10 ? '電析 −40 mV' : '溶解 +40 mV';
      status.textContent = step+' / 16　'+(1.5*step).toFixed(1)+' 秒　'+stage;
      get('low').textContent = lo+' '+unit;
      get('high').textContent = hi+' '+unit;
      get('metal-value').textContent = '先端の金属相分率　'+tip[3].toFixed(4);
      const value = col === 5 ? (1000*tip[col]).toFixed(2) : col === 4 ? tip[col].toFixed(1) : tip[col].toFixed(3);
      get('field-value').textContent = '先端の値　'+value+' '+unit;
      get('balance').textContent = 'Li 総量の相対誤差　'+Math.abs(tip[6]).toExponential(2);
      draw('metal-map',data,3,0,1);
      draw('second-map',data,col,min,max);
    }
    render();
    slider.addEventListener('input',render);
    choice.addEventListener('change',render);
    slider.disabled = choice.disabled = false;
  } catch {
    status.textContent = '分布を表示できません。図の下の CSV をご利用ください。';
  }
}
loadPlating();

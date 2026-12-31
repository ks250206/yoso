const byId = id => document.getElementById(id);

async function read(file) {
  const response = await fetch('experiments/' + file + '.csv');
  if (!response.ok) throw Error(file);
  const rows = (await response.text()).trim().split(/\r?\n/).slice(1)
    .map(line => line.split(',').map(Number));
  if (rows.length !== 21 || rows.some(row => row.length !== 6 || !row.every(Number.isFinite))) {
    throw Error('unexpected data');
  }
  return rows;
}

function show(cold, warm) {
  if (warm.some((row, i) => row[0] !== cold[i][0])) throw Error('frequency mismatch');
  const position = i => 36 + i * 24;
  const path = rows => rows.map((r, i) => (i ? 'L' : 'M') + position(i) + ' ' + (170 - 3*r[3])).join(' ');
  byId('cold').setAttribute('d', path(cold));
  byId('warm').setAttribute('d', path(warm));
  const pick = byId('pick');
  function render() {
    const i = Number(pick.value);
    const [hz, re, im] = warm[i];
    const frequency = Number(hz.toFixed(2)).toLocaleString('ja-JP') + ' Hz';
    byId('hz').textContent = frequency;
    pick.setAttribute('aria-valuetext', frequency);
    byId('field').textContent = 'Z = ' + re.toFixed(3) + (im < 0 ? ' − ' : ' + ') + Math.abs(im).toFixed(3) + 'i Ω';
    for (const attr of ['x1','x2']) byId('marker').setAttribute(attr, position(i));
    for (const [key, row] of [['c',cold[i]], ['w',warm[i]]]) {
      byId(key+'i').textContent = row[3];
      byId(key+'r').textContent = row[4].toExponential(2);
      byId(key+'e').textContent = row[5].toExponential(2);
    }
  }
  pick.addEventListener('input', render);
  render();
  byId('readout').hidden = false;
  byId('status').hidden = true;
}

Promise.all([read('sweep-cold'), read('sweep')]).then(rows => show(...rows)).catch(() => {
  byId('status').textContent = 'グラフを読み込めませんでした。下の CSV をご覧ください。';
});

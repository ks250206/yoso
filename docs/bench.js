const $ = id => document.getElementById(id);
const fields = ['nx','ny','left','right','width','height','voltage','base','sa','sb','ka','kb'];
const ctx = $('map').getContext('2d');
const palette = ['#273275','#0088a4','#39c8ac','#f2df72','#f68139','#b7273e'];
const materials = ['#87d9ca','#f7ba63'];
const rgb = palette.map(color=>color.slice(1).match(/../g).map(x=>parseInt(x,16)));
const fmt = x => Number(x.toPrecision(6)).toString();
let nx=16, ny=8, labels=[], mode=2, result, worker, box, triangles;
const status = text => $('status').textContent=text;
function init() {
  $('inputs').reset();
  nx=16; ny=8;
  labels=Array.from({length:nx*ny},(_,i)=>+(i%nx>=6 && i%nx<10 && Math.floor(i/nx)===5));
  solve();
}
function config() {
  const params=fields.map(id=>Number($(id).value));
  const [x,y,l,r]=params;
  if (!$('inputs').checkValidity() || r>x || l>=r || !params.every(Number.isFinite))
    throw Error('入力値と電極の範囲を確認してください。左端 < 右端 ≤ 横の分割数です。');
  if (x!==nx || y!==ny) {
    labels=Array.from({length:x*y},(_,i)=>labels[Math.floor((i%x+0.5)*nx/x)+nx*Math.floor((Math.floor(i/x)+0.5)*ny/y)]);
    nx=x; ny=y;
  }
  params[4]/=1000; params[5]/=1000;
  return ['Y1',...params,...labels].join(',');
}
function invalidate() {
  worker?.terminate();
  worker=null; result=null;
  $('csv').disabled=true;
  for (const id of ['current','power','peak']) $(id).textContent='—';
  status('条件を変更しました。解析を実行してください。');
  render();
}
function solve() {
  let model;
  try { model=config(); } catch(e) { status(e.message); return; }
  invalidate();
  status('計算中…');
  worker=new Worker('./bench-worker.js',{type:'module'});
  worker.onerror=()=>status('解析モジュールを読み込めませんでした。');
  worker.onmessage=({data})=>{
    worker.terminate(); worker=null;
    if(data.tag!=='Ok') return status('計算失敗　'+data.error);
    const [i,p,q,...v]=data.value;
    const n=(nx+1)*(ny+1);
    const err=Math.max(Math.abs(p-i*Number($('voltage').value)),Math.abs(p-q))/Math.max(1e-15,Math.abs(p));
    if (!(err<=1e-6) || !v.every(Number.isFinite)) return status('収支誤差が大きいため条件を見直してください。');
    result=[v.slice(0,n),v.slice(n,2*n),v.slice(2*n)];
    $('current').textContent=fmt(i);
    $('power').textContent=fmt(p);
    $('peak').textContent=fmt(Math.max(...result[1]));
    $('csv').disabled=false;
    if(mode===3) mode=2;
    status(2*nx*ny+' 要素　収支の相対誤差 '+err.toExponential(1));
    render();
  };
  worker.postMessage(model);
}
function color(t) {
  const x=Math.max(0,Math.min(1,t))*(rgb.length-1);
  const k=Math.min(rgb.length-2,Math.floor(x));
  return 'rgb('+rgb[k].map((v,i)=>Math.round(v+(rgb[k+1][i]-v)*(x-k))).join(',')+')';
}
function render() {
  const m=result?mode:3;
  const width=Number($('width').value), height=Number($('height').value);
  const ratio=width>0 && height>0 ? width/height : 2;
  const w=Math.min(1080,540*ratio), h=Math.min(540,1080/ratio);
  box={x:600-w/2,y:360+h/2,dx:w/nx,dy:h/ny};
  const {x,y,dx,dy}=box;
  ctx.clearRect(0,0,1200,720);
  ctx.textAlign='center';ctx.font='26px system-ui';ctx.fillStyle='#ecf7f6';
  ctx.fillText(width+' × '+height+' mm    /    '+$('voltage').value+' V',600,y-h-34);
  ctx.fillText('0 V    /    '+$('base').value+' K',600,y+55);
  ctx.fillStyle='#f97f66';
  ctx.fillRect(x+dx*Number($('left').value),y-h-15,dx*($('right').value-$('left').value),15);
  ctx.fillStyle='#b5cdd6';ctx.fillRect(x,y,w,10);
  triangles=[];
  for(let j=0;j<ny;j++) for(let i=0;i<nx;i++) {
    const a=i+j*(nx+1), b=a+nx+1;
    const pair=(i+j)%2 ? [[a,a+1,b],[a+1,b+1,b]] : [[a,a+1,b+1],[a,b+1,b]];
    for(const ids of pair) {
      const value=m===3 ? labels[j*nx+i] : m===2 ? result[2][triangles.length] :
        ids.reduce((s,k)=>s+result[m][k],0)/3;
      triangles.push({ids,value});
    }
  }
  const vals=triangles.map(t=>t.value);
  const lo=Math.min(...vals), hi=Math.max(...vals);
  for(const {ids,value} of triangles) {
    ctx.fillStyle=m===3 ? materials[value] : color(hi>lo?(value-lo)/(hi-lo):0.5);
    ctx.beginPath();
    for(const k of ids) ctx.lineTo(x+dx*(k%(nx+1)),y-dy*Math.floor(k/(nx+1)));
    ctx.closePath();ctx.fill();
    ctx.strokeStyle=$('mesh').checked?'rgba(9,25,41,0.35)':ctx.fillStyle;ctx.stroke();
  }
  $('bar').style.background=m===3 ? 'linear-gradient(90deg,#87d9ca 50%,#f7ba63 50%)' :
    hi===lo ? color(0.5) : 'linear-gradient(90deg,'+palette.join(',')+')';
  $('low').textContent=m===3?'A':fmt(lo);
  $('high').textContent=m===3?'B':fmt(hi);
  $('unit').textContent=['電位 (V)','温度 (K)','電流密度 (A/m²)','材料'][m];
  $('probe').textContent=m===3?'マスを押して材料 A / B を切り替えます。':'図上を選択すると座標と値が表示されます。';
  for(const b of $('tabs').children) b.setAttribute('aria-pressed',String(+b.dataset.mode===m));
}
function probe(event,edit) {
  const r=$('map').getBoundingClientRect();
  const u=((event.clientX-r.left)*1200/r.width-box.x)/box.dx;
  const v=(box.y-(event.clientY-r.top)*720/r.height)/box.dy;
  if(!(u>=0&&v>=0&&u<nx&&v<ny)) return;
  const i=Math.floor(u), j=Math.floor(v), cell=j*nx+i;
  if (!result || mode===3) {
    if(edit){ labels[cell]=1-labels[cell];mode=3;invalidate(); }
    return;
  }
  const second=(i+j)%2 ? u-i+v-j>1 : v-j>u-i;
  const z=triangles[2*cell+Number(second)].value;
  $('probe').textContent='x '+fmt(u*$('width').value/nx)+' mm　y '+fmt(v*$('height').value/ny)+' mm　'+$('unit').textContent+'　'+fmt(z);
}
function save(name,text) {
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));
  link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000);
}
$('map').onclick=e=>probe(e,true);
$('map').onpointermove=e=>probe(e,false);
$('inputs').oninput=()=>{try{config();invalidate();}catch(e){invalidate();status(e.message);}};
$('inputs').onsubmit=e=>{e.preventDefault();solve();};
$('mesh').onchange=render;
$('tabs').onclick=e=>{
  if(!e.target.dataset.mode)return;
  mode=Number(e.target.dataset.mode);
  if(mode!==3&&!result)solve();else render();
};
$('reset').onclick=init;
$('open').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  const file=e.target.files[0];
  if(!file)return;
  e.target.value='';
  try{
    if(file.size>65536)throw Error();
    const [header,...raw]=(await file.text()).trim().split(',');
    const nums=raw.map(Number), [x,y,l,r]=nums;
    if(header!=='Y1'||raw.some(t=>!t.trim())||!nums.every(Number.isFinite)||
       !nums.slice(0,4).every(Number.isInteger)||x<1||x>64||y<1||y>64||l<0||r>x||l>=r||
       nums.length!==12+x*y||nums.slice(12).some(t=>t!==0&&t!==1))throw Error();
    nums[4]*=1000;nums[5]*=1000;
    fields.forEach((id,i)=>{
      const input=$(id).cloneNode();input.value=nums[i];
      if(!input.checkValidity())throw Error();
    });
    fields.forEach((id,i)=>$(id).value=nums[i]);
    nx=x;ny=y;labels=nums.slice(12);solve();
  }catch{status('Y1 形式の有効な条件ファイルを指定してください。');}
};
$('save').onclick=()=>{try{save('panel.yoso',config());}catch(e){status(e.message);}};
$('csv').onclick=()=>{
  const rows=['x_m,y_m,V,T_K'];
  result[0].forEach((v,k)=>rows.push([k%(nx+1)*$('width').value/nx/1000,
    Math.floor(k/(nx+1))*$('height').value/ny/1000,v,result[1][k]].join(',')));
  save('result.csv',rows.join('\n')+'\n');
};
init();

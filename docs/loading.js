const $=id=>document.getElementById(id);
const fmt=x=>Number(x.toPrecision(4)).toString();
const svg='http://www.w3.org/2000/svg';
let current, output;
function chart(rows,column) {
  const graph=$('plot');
  graph.replaceChildren();
  const el=(name,attrs,text='')=>{
    const node=document.createElementNS(svg,name);
    for (const [k,v] of Object.entries(attrs)) node.setAttribute(k,v);
    node.textContent=text;
    graph.append(node);
  };
  const p=Math.max(...rows.map(r=>r[0]));
  const max=Math.max(...rows.flatMap(r=>[r[column],r[column+1]]))*1.1;
  const x=value=>76+525*(value/p), y=value=>258-236*(value/max);
  for(let i=0;i<=4;i++){
    const v=i/4;
    el('line',{x1:76,y1:y(max*v),x2:601,y2:y(max*v),stroke:'#d6e2de'});
    el('text',{x:68,y:y(max*v)+5,'text-anchor':'end'},Number((max*v).toPrecision(3)).toString());
    el('text',{x:x(p*v),y:284,'text-anchor':'middle'},fmt(p*v));
  }
  el('text',{x:338,y:313,'text-anchor':'middle'},'圧密圧力 (MPa)');
  el('polyline',{points:[...rows].sort((a,b)=>a[0]-b[0]).map(r=>x(r[0])+','+y(r[column+1])).join(' '),
    fill:'none',stroke:'#087664','stroke-width':3});
  for(const r of rows){
    const cx=x(r[0]),cy=y(r[column]);
    if(r[1]) el('rect',{x:cx-5,y:cy-5,width:10,height:10,fill:'#c5521b'});
    else el('circle',{cx,cy,r:4.5,fill:'#17375c'});
  }
}
function show(values){
  const rows=[];
  for(let i=9;i<values.length;i+=6) rows.push(values.slice(i,i+6));
  const [e,p,n,s,b,t,de,ds,mape]=values;
  $('score').textContent='伝導率 MAPE '+fmt(100*mape)+'%　／　厚さ減少率 RMSE '+fmt(100*de)+' ポイント';
  $('params').textContent='ε∞ = '+fmt(e)+'　Pε = '+fmt(p/1e6)+' MPa　n = '+fmt(n)+'　σ∞ = '+fmt(s)+' S/m　B = '+fmt(b)+'　Pσ = '+fmt(t/1e6)+' MPa';
  $('residual').textContent='伝導率 RMSE '+fmt(ds)+' S/m';
  $('rows').replaceChildren();
  for(const [pressure,held,loss,fit,sigma,pred] of rows) {
    const tr=document.createElement('tr');
    for(const value of [fmt(pressure),held?'検証':'同定',fmt(loss),fmt(fit),fmt(sigma),fmt(pred)]){
      const td=document.createElement('td');td.textContent=value;tr.append(td);
    }
    $('rows').append(tr);
  }
  $('field').onchange=()=>chart(rows,Number($('field').value));
  $('field').onchange();
  output='pressure_mpa,validation,observed_loss_pct,predicted_loss_pct,observed_sigma_S_m,predicted_sigma_S_m\n'+
    rows.map(r=>r.join(',')).join('\n')+'\n';
  $('results').hidden=false;
  return rows.filter(r=>r[1]).length;
}
async function run(file) {
  current?.terminate();
  $('results').hidden=true;
  const w=current=new Worker('./loading-worker.js',{type:'module'});
  const status=msg=>{if(w===current)$('status').textContent=msg;};
  const end=msg=>{clearTimeout(timer);status(msg);w.terminate();};
  const timer=setTimeout(()=>end('時間切れです。点数を減らしてお試しください。'),30000);
  status('同定中…');
  w.onerror=()=>end('計算モジュールを読み込めませんでした。');
  w.onmessage=({data})=>{
    if(w!==current)return;
    if(data.tag!=='Ok')return end('入力・同定条件を確認してください。 '+data.error);
    const k=show(data.value);
    end((file?'選択した CSV':'論文の例')+'　同定 '+((data.value.length-9)/6-k)+' 点　検証 '+k+' 点');
  };
  try{
    if(file?.size>131072)return end('128 KiB 以下の CSV を選んでください。');
    const text=file?await file.text():await fetch('tran.csv').then(r=>r.text());
    if(text.trim().split('\n').length>1001)return end('測定点は 1,000 行までです。');
    if(w===current)w.postMessage(text);
  }catch{end('CSV を読み込めませんでした。');}
}
$('open').onclick=()=>$('file').click();
$('file').onchange=()=>{const file=$('file').files[0];if(file)run(file);$('file').value='';};
$('reset').onclick=()=>run();
$('save').onclick=()=>{
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([output],{type:'text/csv'}));
  link.download='yoso-loading.csv';link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
run();

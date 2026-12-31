'use strict';
async function compareCycles() {
  const get=id=>document.getElementById(id);
  const response=await fetch('validation/cycling.csv');
  if(!response.ok)throw Error('CSV');
  const rows=(await response.text()).trim().split(/\r?\n/).slice(1).map(r=>r.split(',').map(Number));
  const series=[1.5,0].map(g=>rows.filter(r=>r[0]===g));
  const target=get('curves');
  function draw(){
    const column=Number(get('quantity').value);
    const step=Number(get('second').value);
    const value=r=>r[column]*(column===3?1000:1);
    const lo=Math.min(...rows.map(value)),hi=Math.max(...rows.map(value));
    const x=t=>95+(t-1)*75;
    const y=r=>251-(value(r)-lo)*194/(hi-lo);
    const fmt=v=>v.toFixed(column===3?3:5);
    target.replaceChildren();
    function el(tag,attrs,text=''){
      const node=document.createElementNS(target.namespaceURI,tag);
      for (const [key,val] of Object.entries(attrs))node.setAttribute(key,val);
      node.textContent=text;
      target.append(node);
    }
    const label=(a,b,s,anchor='middle')=>el('text',{x:a,y:b,fill:'#334e58','font-size':17,'text-anchor':anchor},s);
    el('rect',{x:395,y:35,width:225,height:237,fill:'#edf4f6'});
    label(245,24,'電析　−40 mV');label(508,24,'溶解　+40 mV');
    for(let i=0;i<=4;i++){
      const pos=251-i*48.5;
      label(84,pos+6,fmt(lo+(hi-lo)*i/4),'end');
      el('line',{x1:95,y1:pos,x2:620,y2:pos,stroke:'#cadcdb'});
    }
    for(let j=1;j<=8;j++)label(x(j),298,j+' s');
    el('line',{x1:x(step),y1:35,x2:x(step),y2:270,stroke:'#526c75','stroke-dasharray':'3 4'});
    series.forEach((s,i)=>{
      const color=i?'#ad501d':'#00675b';
      el('polyline',{points:s.map(r=>x(r[1])+','+y(r)).join(' '),stroke:color,fill:'none','stroke-width':3,'stroke-dasharray':i?'7 5':'none'});
      for(const row of s)el('circle',{cx:x(row[1]),cy:y(row),r:row[1]===step?7:4,stroke:'white',fill:color});
    });
    get('values').textContent=step+' 秒後　双方向連成 '+fmt(value(series[0][step-1]))+'　補正なし '+fmt(value(series[1][step-1]));
  }
  draw();
  get('quantity').onchange=get('second').oninput=draw;
}
compareCycles().catch(()=>{document.getElementById('values').textContent='数値 CSV をご参照ください。';});

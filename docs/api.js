const $=id=>document.getElementById(id);
const list=$('list'), menu=$('module'), search=$('search');
try {
  const response=await fetch('api.json');
  if(!response.ok)throw Error('API');
  const entries=await response.json();
  for(const name of [...new Set(entries.map(e=>e.source))].sort()) menu.add(new Option(name,name));
  function render(){
    const query=search.value.toLowerCase().trim().split(/\s+/);
    list.replaceChildren();
    for(const e of entries){
      if(menu.value && menu.value!==e.source)continue;
      const text=[e.name,e.signature,e.description,e.source].join(' ').toLowerCase();
      if(!query.every(term=>text.includes(term)))continue;
      const row=document.createElement('article');
      row.id=e.name;
      const title=document.createElement('h3');
      const anchor=document.createElement('a');
      anchor.href='#'+e.name;
      anchor.textContent=e.name;
      title.append(anchor);
      const link=document.createElement('a');
      link.href='https://github.com/ks250206/yoso/blob/main/src/'+e.source+'.shiki';
      link.textContent=e.source+'.shiki ↗';
      const code=document.createElement('pre');
      code.textContent=e.signature;
      const note=document.createElement('p');
      note.textContent=e.description;
      row.append(title,link,code,note);list.append(row);
    }
    $('total').textContent=list.childElementCount+' / '+entries.length+' 件';
  }
  search.oninput=menu.onchange=render;
  render();
  if(location.hash)$(location.hash.slice(1))?.scrollIntoView();
} catch {
  $('total').textContent='一覧を読み込めませんでした。ページを再読み込みしてください。';
}

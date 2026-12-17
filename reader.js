const menu = document.getElementById("site-menu");
const menuButton = document.getElementById("menu-button");
const workspace = document.getElementById("workspace");
const mobile = window.matchMedia("(max-width: 760px)");

function setMenu(open) {
  menu.hidden = !open;
  menuButton.setAttribute("aria-expanded", String(open));
  workspace.classList.toggle("menu-closed", !open);
}

setMenu(!mobile.matches);
menuButton.hidden = false;
menuButton.addEventListener("click", () => setMenu(menu.hidden));
mobile.addEventListener("change", ({ matches }) => setMenu(!matches));

const main=document.querySelector('main'), list=document.querySelector('#groepen');
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const href=id=>'?pagina='+encodeURIComponent(id);
async function read(path){
  const res=await fetch(path,{cache:'no-cache'});
  if(!res.ok) throw Error(path);
  return res.text();
}
async function start(){
  const {pages,repo}=JSON.parse(await read('paginas.json'));
  const tags=await loadTags(pages);
  for(const p of pages)Object.assign(p,tags[p.id]);
  pages.sort((a,b)=>a.order-b.order);
  const id=new URLSearchParams(location.search).get('pagina')||pages[0].id;
  const i=pages.findIndex(p=>p.id===id), page=pages[i];
  const edit=(p,icon=p.icon)=>`<a class="edit-icon" href="https://github.dev/allardstrijker/${repo}/blob/main/content/${encodeURIComponent(p.id)}.md" aria-label="Bewerk ${esc(p.label)} in GitHub Dev"><img src="${esc(icon)}" width="24" height="24" alt=""></a>`;
  const byId=new Map(pages.map(p=>[p.id,p]));
  const parents=p=>p.parent_tag.split('/').map(k=>byId.get(k)).filter(Boolean);
  navigation(pages,page,parents,edit);
  if(!page)throw Error(id);
  document.title=page.title+' | '+document.title;
  const turn=(target,rel,label)=>target?`<a class="button" rel="${rel}" href="${href(target.id)}" title="${esc(target.label)}">${label}</a>`:`<span class="button" aria-disabled="true">${label}</span>`;
  const arrows=`<nav class="page-turn" aria-label="Vorige en volgende pagina">${turn(pages[i-1],'prev','Vorige')}${turn(pages[i+1],'next','Volgende')}</nav>`;
  const md=await read('content/'+encodeURIComponent(id)+'.md');
  const body=DOMPurify.sanitize(marked.parse(stripTags(md).replace(/^[ \t]*(?:-[ \t]+)?\\[ \t]*\r?$/gm,'').replace(/\\[ \t]*(?=\r?\n[ \t]*\r?\n|$)/g,'')),{USE_PROFILES:{html:true}});
  main.innerHTML=`<div class="panel page-title">${edit(page)}<h1>${esc(page.title)}</h1></div>${arrows}<nav class="panel topics" hidden><h2>Op deze pagina</h2><ul></ul></nav><article class="panel content">${body}</article>${arrows}`;
  const trail=parents(page).map(p=>link(p)).join(' › ');
  main.querySelector('.page-title').insertAdjacentHTML('beforebegin',
    `<nav class="trail" aria-label="Kruimelpad">${trail ? trail+' › ' : ''}<strong>${esc(page.tags)}</strong></nav>`);
  const nav=main.querySelector('.topics'), topics=page.topics||[];
  for(const [n,h] of [...main.querySelectorAll('article :is(h1,h2,h3,h4,h5,h6)')].entries()){
    const last=h.lastChild,match=last?.nodeType===3&&last.data.match(/\s*\{#([^}]+)\}\s*$/);
    if(match){h.id=match[1];last.data=last.data.slice(0,match.index)}
    if(!h.id)h.id='kop-'+n;
    if(!page.topics?.length&&h.matches('h1,h2'))topics.push({label:h.textContent,href:'#'+h.id});
  }
  for(const t of topics){
    const target=pages.find(p=>href(p.id)===t.href)||page;
    nav.querySelector('ul').insertAdjacentHTML('beforeend',`<li>${edit(target,t.icon||target.icon)}<a href="${esc(t.href)}">${esc(t.label)}</a></li>`);
  }
  nav.hidden=!topics.length;
  if(location.hash)document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
}
const stripTags=text=>text.replace(/^<!-- .*? -->\s*/,'');
const link=p=>`<a href="${href(p.id)}">${esc(p.label)}</a>`;
const files=new Map();
function source(p){
  if(!files.has(p.id))files.set(p.id,read('content/'+encodeURIComponent(p.id)+'.md'));
  return files.get(p.id);
}
async function loadTags(pages){
  try{
    const index=JSON.parse(await read('tags.json'));
    if(pages.every(p=>typeof index[p.id]?.parent_tag==='string' && index[p.id].tags))return index;
  }catch{}
  // Een lokale server zonder Jekyll levert de broncode van de index.
  return Object.fromEntries(await Promise.all(pages.map(async p=>{
    try{return [p.id,JSON.parse((await source(p)).split('-->')[0].slice(4))]}
    catch{return [p.id,{tags:'Overig',parent_tag:'',order:999}]}
  })));
}
function navigation(pages,page,parents,edit){
  const search=document.querySelector('#site-search'),filters=document.querySelector('#filters');
  const status=document.querySelector('#search-status');
  const types=[...new Set(pages.map(p=>p.tags))];
  const normal=s=>s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'');
  const parent=p=>parents(p).at(-1);
  let selected='Alles',data,timer;
  const expanded=new Set(page?parents(page).concat(page).map(p=>p.id):[]);
  const buttons=['Alles',...types].map(tag=>{
    const button=document.createElement('button');
    button.type='button';button.textContent=tag;
    button.onclick=()=>{selected=tag;render()};
    filters.append(button);
    return button;
  });
  document.querySelector('#search-controls').hidden=false;
  async function render(){
    const query=search.value,terms=normal(query).split(/\s+/).filter(Boolean);
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===selected)));
    if(terms.length){
      data??=Promise.all(pages.map(async p=>normal(p.label+' '+p.tags+' '+stripTags(await source(p).catch(()=>'')))));
      await data;
      if(query!==search.value)return;
    }
    const texts=terms.length?await data:[];
    const matches=pages.filter((p,i)=>terms.every(t=>texts[i].includes(t)));
    list.replaceChildren();
    for(const type of types){
      if(selected!=='Alles'&&selected!==type)continue;
      const group=matches.filter(p=>p.tags===type);
      if(!group.length)continue;
      const block=document.createElement('section');
      block.className='panel nav-block';
      const row=p=>{
        const children=group.filter(c=>parent(c)===p);
        const prompts=selected==='Alles' && !terms.length && pages.some(c=>c.tags==='Prompts'&&parent(c)===p);
        const label=`<div class="page-row">${edit(p)}<a href="${href(p.id)}" ${p===page?'aria-current="page"':''}>${esc(p.label)}</a></div>`;
        if(prompts)return '<li>'+label+'<a class="jump" href="#prompts">Naar de prompts</a></li>';
        if(!children.length)return '<li>'+label+'</li>';
        const open=terms.length||expanded.has(p.id)||type!=='Les'||selected===type;
        return `<li>${label}<details data-key="${p.id}" ${open?'open':''}><summary>Onderdelen (${children.length})</summary><ul>${children.map(row).join('')}</ul></details></li>`;
      };
      const roots=group.filter(p=>!group.includes(parent(p)));
      block.innerHTML=`<h2>${esc(type)} <span>${group.length}</span></h2>`;
      const branches=new Set(roots.map(parent));
      for(const ancestor of branches){
        const trail=ancestor&&ancestor.id!=='index'?[...parents(ancestor),ancestor].filter(p=>p.id!=='index').map(link).join(' › '):'';
        block.insertAdjacentHTML('beforeend',(trail?`<div class="nav-path">${trail}</div>`:'')+'<ul>'+roots.filter(p=>parent(p)===ancestor).map(row).join('')+'</ul>');
      }
      if(type==='Prompts'){
        block.id='prompts';
        const details=document.createElement('details');
        details.open=!!terms.length||selected===type||page?.tags===type||branches.has(page);
        details.innerHTML='<summary>Voorbeelden ('+group.length+')</summary>';
        details.append(block.querySelector('ul'));
        block.append(details);
      }
      list.append(block);
    }
    const jump=list.querySelector('.jump');
    if(jump)jump.onclick=e=>{
      e.preventDefault();
      list.querySelector('#prompts details').open=true;
      list.querySelector('#prompts summary').focus();
    };
    status.textContent='Geen pagina’s gevonden.';
    status.hidden=!!list.children.length;
    for(const el of list.querySelectorAll('details[data-key]'))el.ontoggle=()=>el.open?expanded.add(el.dataset.key):expanded.delete(el.dataset.key);
  }
  search.oninput=()=>{clearTimeout(timer);timer=setTimeout(render,160)};
  render();
}
start().catch(()=>main.innerHTML='<p class="panel">Deze pagina is niet beschikbaar. <a href="./">Naar de startpagina</a></p>');

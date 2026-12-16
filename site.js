const bar=document.querySelector('#bar'),dialog=document.querySelector('dialog'),input=dialog.querySelector('input'),results=document.querySelector('#results');
const shade=()=>bar.classList.toggle('dark',scrollY>35);
shade();addEventListener('scroll',shade);
const menus=[...bar.querySelectorAll('nav button')];
function closeMenus(except){for(const b of menus)if(b!==except){b.parentElement.classList.remove('expanded');b.setAttribute('aria-expanded','false')}}
for(const b of menus)b.onclick=()=>{closeMenus(b);b.setAttribute('aria-expanded',b.parentElement.classList.toggle('expanded'))};
bar.querySelector('#open').onclick=()=>bar.classList.toggle('shown');
function closeAll(){bar.classList.remove('shown');closeMenus()}
document.addEventListener('click',e=>{if(!bar.contains(e.target))closeAll()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeAll()});
for(const a of bar.querySelectorAll('nav a'))if(a.getAttribute('href')===(location.pathname.split('/').pop()||'index.html'))a.classList.add('current');
let data;
bar.querySelector('#find').onclick=async()=>{closeAll();dialog.showModal();input.focus();try{data??=await fetch('zoeken.json').then(r=>r.json());input.oninput()}catch{results.textContent='Zoeken is tijdelijk niet beschikbaar.'}};
input.oninput=()=>{if(!data)return;const q=input.value.trim().toLowerCase();results.replaceChildren();for(const [url,title,text] of data){const pos=text.toLowerCase().indexOf(q);if(pos<0&&!title.toLowerCase().includes(q))continue;const a=document.createElement('a');a.href=url;a.textContent=title;if(q){const s=document.createElement('small');s.textContent=text.slice(Math.max(0,pos-45),pos+125);a.append(s)}results.append(a)}if(!results.children.length)results.textContent='Geen resultaten.'}

/* Verwijder lege tekstblokken en dubbele regeleinden uit de export. */
for(const block of document.querySelectorAll('main p,main h1,main h2,main h3,main li')){
 if(!block.textContent.replace(/[\s\u200b\ufeff]/g,'')&&!block.querySelector('img,video,iframe')){block.hidden=true;block.style.setProperty('display','none','important');continue}
 let previous=null,seen=false;
 const walker=document.createTreeWalker(block,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
 const remove=[];
 while(walker.nextNode()){
  const node=walker.currentNode;
  if(node.nodeName==='BR'){if(!seen||previous)remove.push(node);else previous=node}
  else if(node.nodeName==='IMG'||(node.nodeType===3&&node.data.trim())){seen=true;previous=null}
 }
 if(previous)remove.push(previous);
 remove.forEach(node=>node.remove())
}

const bar=document.querySelector('#bar'),dialog=document.querySelector('dialog'),input=dialog.querySelector('input'),results=document.querySelector('#results');
const shade=()=>bar.classList.toggle('dark',scrollY>35);
shade();addEventListener('scroll',shade);
const menus=[...bar.querySelectorAll('nav button')];
function closeMenus(except){for(const b of menus)if(b!==except){b.parentElement.classList.remove('expanded');b.setAttribute('aria-expanded','false')}}
for(const b of menus)b.onclick=()=>{closeMenus(b);b.setAttribute('aria-expanded',b.parentElement.classList.toggle('expanded'))};
bar.querySelector('#open').onclick=()=>bar.classList.toggle('shown');
function closeAll(){bar.classList.remove('shown');bar.querySelector('#open').setAttribute('aria-expanded','false')}
document.addEventListener('click',e=>{if(!bar.contains(e.target))closeAll()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeAll();closeMenus()}});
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

// Plaats de bestaande navigatie, cursusinhoud en extra bronnen naast elkaar.
const course = document.querySelector('main');
const layout = document.createElement('div');
layout.className = 'as-layout';
bar.before(layout);
layout.append(bar, course);
bar.classList.add('as-box', 'as-left');
layout.insertAdjacentHTML('beforeend', `<div class="as-right">
<div class="as-box as-links"><h2>Cursusmateriaal</h2>
<a href="leerdoelen_en_referenties.html">Leerdoelen en referenties</a>
<a href="bronnen.html">Bronnen</a>
<a href="toetsplan_casus.html">Toetsplan</a>
<a href="studentinstructie.html">Studentinstructie</a>
<a href="beoordelaarshandleiding.html">Beoordelaarshandleiding</a>
</div>  <div class="as-box as-links" role="navigation" aria-label="Andere websites">
    <h2>Andere websites</h2>
      <a href="https://www.allardstrijker.nl/">Allard Strijker</a>
      <a href="https://ainieuws.allardstrijker.nl/">AI nieuws</a>
      <a href="https://allardstrijker.github.io/toetsingai/">AI en toetsing</a>
      <a href="https://allardstrijker.github.io/21ev/">Algemene vaardigheden</a>
      <a href="https://avatars.allardstrijker.nl/">Collegiale consultatie</a>
      <a href="https://curriculumontwikkeling.allardstrijker.nl/">Curriculumontwikkeling</a>
      <a href="https://allardstrijker.github.io/CRCPLNNR/">Curriculumplanner</a>
      <a href="https://allardstrijker.github.io/CRCPLNNRHBO/">Curriculumplanner hbo</a>
      <a href="https://allardstrijker.github.io/DGAI2026/" aria-current="true">Digitale geletterdheid en AI</a>
      <a href="https://allardstrijker.github.io/Mindmaps/">Mindmaps</a>
      <a href="https://prompts.allardstrijker.nl/">Prompts</a>
      <a href="https://toetsing.allardstrijker.nl/">Toetsing</a>
  </div>
</div>`);
const courseNav = bar.querySelector('nav');
courseNav.id = 'cursusmenu';
courseNav.setAttribute('aria-label', 'Thema’s en pagina’s');
const menuToggle = bar.querySelector('#open');
menuToggle.setAttribute('aria-controls', courseNav.id);
menuToggle.setAttribute('aria-expanded', 'false');
menuToggle.addEventListener('click', () => menuToggle.setAttribute('aria-expanded', String(bar.classList.contains('shown'))));
const activePage = courseNav.querySelector('a.current');
if (activePage) {
  activePage.setAttribute('aria-current', 'page');
  const group = activePage.closest('nav > div');
  if (group && group.querySelector('button')) {
    group.classList.add('expanded');
    group.querySelector('button').setAttribute('aria-expanded', 'true');
  }
}
const pages = Array.from(courseNav.querySelectorAll('a'));
const currentIndex = pages.indexOf(activePage);
if (currentIndex >= 0) {
  const turn = document.createElement('nav');
  turn.className = 'as-toc as-box';
  turn.setAttribute('aria-label','Vorige en volgende pagina');
  for (const [step,label] of [[-1,'Vorige'],[1,'Volgende']]) {
    const target = pages[currentIndex + step];
    if (!target) continue;
    const link = document.createElement('a');
    link.href = target.href;
    link.title = target.textContent.trim();
    link.textContent = label;
    link.rel = step < 0 ? 'prev' : 'next';
    turn.append(link);
  }
  course.querySelector('section.LB7kq').after(turn);
}

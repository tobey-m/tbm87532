/* Public content data, progressively enhanced; existing HTML remains the offline fallback. */
(() => {
  const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
  const str=v=>typeof v==='string';
  const safeUrl=(value,local=false)=>{if(typeof value!=='string'||!value.trim())return '';try{const u=new URL(value,document.baseURI);return u.protocol==='https:'||(local&&u.origin===location.origin&&['http:','https:'].includes(u.protocol))?u.href:'';}catch{return '';}};
  const arrow=()=>{const n=el('span','showcase-arrow');n.setAttribute('aria-hidden','true');return n;};
  const load=async(name)=>{const r=await fetch(new URL('content/'+name+'.json',document.baseURI),{cache:'no-cache'});if(!r.ok)throw Error('Content unavailable');const d=await r.json();if(!Array.isArray(d)||!d.length)throw Error('Invalid content');return d;};
  async function artists(){
    const grid=document.querySelector('.record-grid');if(!grid)return;
    const data=await load('artists');
    if(!data.every(a=>Number.isInteger(a.id)&&a.id>=0&&str(a.name)&&a.name.trim()&&Array.isArray(a.tracks)&&a.tracks.every(str)&&str(a.image)&&str(a.source))||new Set(data.map(a=>a.id)).size!==data.length)throw Error('Invalid artist data');
    // Avoid replacing the currently focused/open artist if the visitor tapped before loading completed.
    if(document.querySelector('#artist-popup[open]')||grid.contains(document.activeElement))return;
    const f=document.createDocumentFragment(),templates=document.createDocumentFragment();
    data.forEach(a=>{
      const article=el('article','record-item'+(a.wide?' record-wide':''));
      const button=el('button','record-link');button.type='button';button.dataset.artist=a.id;button.setAttribute('aria-haspopup','dialog');
      const cover=el('div','record-cover');cover.append(el('span','record-fallback',a.name));
      const src=safeUrl(a.image,true);if(src){const img=el('img');img.alt=a.name;img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';img.width=640;img.height=640;img.addEventListener('error',()=>img.hidden=true);img.src=src;cover.append(img);}
      const title=el('div','record-title');title.append(el('h3','',a.name),arrow());button.append(cover,title);article.append(button);
      const source=safeUrl(a.source,true);if(source){const link=el('a','record-credit','image source ');link.href=source;link.target='_blank';link.rel='noopener noreferrer';link.append(arrow());article.append(link);}f.append(article);
      const t=el('template');t.id='artist-tracks-'+a.id;const list=el('ol','essential-list');a.tracks.forEach((track,i)=>{const li=el('li'),link=el('a');link.href='https://open.spotify.com/search/'+encodeURIComponent(a.name+' '+track);link.target='_blank';link.rel='noopener noreferrer';link.append(el('span','track-no',String(i+1).padStart(2,'0')),el('span','track-name',track),arrow());li.append(link);list.append(li);});t.content.append(el('h2','',a.name),list);templates.append(t);
    });
    document.querySelectorAll('template[id^="artist-tracks-"]').forEach(n=>n.remove());document.body.append(templates);grid.replaceChildren(f);
    const count=document.querySelector('.listen-masthead span:last-child');if(count)count.textContent=data.length+' ARTISTS / '+data.reduce((n,a)=>n+a.tracks.length,0)+' TRACKS';
    document.dispatchEvent(new Event('tbm:artists-ready'));
  }
  function recipeSelect(){
    const id=location.hash.slice(1),entries=[...document.querySelectorAll('.recipe-entry')],target=entries.find(e=>e.id===id);const main=document.querySelector('main.reader');if(!main)return;
    entries.forEach(e=>{e.hidden=!!target&&e!==target;const h=e.querySelector('h2');if(h)h.hidden=e===target;});
    const title=main.querySelector(':scope > h1'),sub=main.querySelector(':scope > h2');if(title)title.textContent=target?target.querySelector('h2').textContent.replace(/^\d+ \/ /,''):'tobeyskitchen';if(sub)sub.hidden=!!target;
  }
  async function recipes(){
    const data=await load('recipes');
    if(!data.every(a=>/^recipe-\d+$/.test(a.id)&&str(a.title)&&str(a.status)&&Array.isArray(a.ingredients)&&a.ingredients.every(str)&&str(a.method)&&str(a.notes))||new Set(data.map(a=>a.id)).size!==data.length)throw Error('Invalid recipe data');
    const home=document.querySelector('.recipe-index');
    if(home){
      // Preserve existing anchor nodes so a user cannot lose a tap/focus during a JSON refresh.
      const current=[...home.querySelectorAll('a.recipe-row')];
      const labels=data.map((a,i)=>({href:'kitchen.html#'+a.id,n:String(i+1).padStart(3,'0')+' /',title:a.title.replace(/^\d+ \/ /,'')}));
      if(current.length===labels.length&&current.every((a,i)=>a.getAttribute('href')===labels[i].href&&a.children[1]?.textContent===labels[i].title))return;
      const byHref=new Map(current.map(a=>[a.getAttribute('href'),a]));
      for(const [i,v] of labels.entries()){
        let link=byHref.get(v.href);
        if(!link){link=el('a','recipe-row');link.href=v.href;link.dataset.collection='tobeyskitchen';link.append(el('span','collection-eyebrow',v.n),el('span','',v.title),arrow());}
        else{link.children[0].textContent=v.n;link.children[1].textContent=v.title;}
        if(home.children[i]!==link)home.insertBefore(link,home.children[i]||null);
        byHref.delete(v.href);
      }
      byHref.forEach(link=>link.remove());return;
    }
    const old=[...document.querySelectorAll('.recipe-entry')];if(!old.length)return;
    const f=document.createDocumentFragment();data.forEach(a=>{const article=el('article','recipe-entry');article.id=a.id;const list=el('ul','ingredients-list');a.ingredients.forEach(v=>list.append(el('li','',v)));article.append(el('h2','',a.title),el('p','recipe-status',a.status),el('h3','','ingredients.'),list,el('h3','','method.'),el('p','',a.method),el('h3','','notes.'),el('p','',a.notes));f.append(article);});old[0].before(f);old.forEach(e=>e.remove());recipeSelect();
  }
  async function races(){
    const root=document.querySelector('.race-timeline');if(!root)return;const data=await load('races');
    if(!data.every(a=>str(a.date)&&str(a.event)&&a.metrics&&typeof a.metrics==='object'&&Object.values(a.metrics).every(str)))throw Error('Invalid race data');
    const f=document.createDocumentFragment();data.forEach(a=>{const item=el('article','race-entry'),body=el('div','race-content'),metrics=el('div','race-metrics');body.append(el('h3','',a.event));if(a.image){const src=safeUrl(a.image,true);if(src){const img=el('img','race-photo');img.src=src;img.alt=a.event+' archive photograph';img.loading='lazy';img.decoding='async';img.addEventListener('error',()=>img.hidden=true);body.append(img);}}Object.entries(a.metrics).forEach(([label,value])=>{const m=el('div');m.append(el('small','',label),el('strong','',value));metrics.append(m);});body.append(metrics);if(a.notes)body.append(el('p','race-note',a.notes));item.append(el('span','race-year',a.date),body);f.append(item);});root.replaceChildren(f);const heading=root.previousElementSibling?.querySelector('.collection-eyebrow');if(heading)heading.textContent=data.length+' SELECTED RESULTS';
  }
  if(document.querySelector('.record-grid'))artists().catch(()=>{});
  const homeMusic=document.getElementById('home-music-count');
  if(homeMusic)load('artists').then(data=>{if(data.every(a=>Array.isArray(a.tracks)))homeMusic.textContent=data.length+' artists / '+data.reduce((n,a)=>n+a.tracks.length,0)+' tracks';}).catch(()=>{});
  if(document.querySelector('.recipe-entry')){recipeSelect();window.addEventListener('hashchange',recipeSelect);}
  if(document.querySelector('.recipe-entry,.recipe-index'))recipes().catch(()=>{});
  if(document.querySelector('.race-timeline'))races().catch(()=>{});
})();
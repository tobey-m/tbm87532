(() => {
  const d=document.getElementById('artist-popup'),b=document.getElementById('artist-popup-body'),back=document.getElementById('artist-back');
  let saved=null,owned=false,active=null,returning=false;
  function restore(){if(!saved)return;const v=saved;saved=null;document.body.style.overflow=v.overflow;v.trigger?.focus({preventScroll:true});window.scrollTo({top:v.y,behavior:'instant'});}
  function hide(){if(d.open)d.close();restore();active=null;}
  function show(id,trigger){const t=document.getElementById('artist-tracks-'+id);if(!t)return;if(!d.open){saved={y:window.scrollY,overflow:document.body.style.overflow,trigger};d.showModal();document.body.style.overflow='hidden';}b.replaceChildren(t.content.cloneNode(true));active=id;d.scrollTop=0;back.focus({preventScroll:true});}
  function clearUrl(){const u=new URL(location.href);u.searchParams.delete('artist');history.replaceState(null,'',u.href);}
  function close(){hide();if(owned&&history.state?.tbmArtist){owned=false;returning=true;history.back();setTimeout(()=>{if(returning){returning=false;clearUrl();}},400);}else clearUrl();}
  document.addEventListener('click',e=>{const el=e.target.closest('[data-artist]');if(!el||d.open||returning)return;const u=new URL(location.href);u.searchParams.set('artist',el.dataset.artist);history.pushState({tbmArtist:true},'',u.href);owned=true;show(el.dataset.artist,el);});
  back.addEventListener('click',close);d.addEventListener('cancel',e=>{e.preventDefault();close();});d.addEventListener('close',()=>{if(!d.open)restore();});
  window.addEventListener('popstate',()=>{returning=false;const id=new URL(location.href).searchParams.get('artist');if(id!==null&&document.getElementById('artist-tracks-'+id)){owned=!!history.state?.tbmArtist;show(id,document.querySelector('[data-artist="'+CSS.escape(id)+'"]'));}else{owned=false;hide();}});
  const id=new URL(location.href).searchParams.get('artist');if(id!==null&&/^\d+$/.test(id))show(id,document.querySelector('[data-artist="'+id+'"]'));
})();
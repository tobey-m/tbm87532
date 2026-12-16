(() => {
  const dialog=document.getElementById('reader-overlay'),frame=document.getElementById('reader-frame'),label=document.getElementById('reader-label'),back=document.getElementById('reader-back'),loading=document.getElementById('reader-loading');
  if(!dialog||!frame||typeof dialog.showModal!=='function')return;
  let saved=null,timer=0,expected='';
  const reveal=()=>{clearTimeout(timer);loading.hidden=true;frame.classList.remove('reader-pending');};
  function restore(){
    clearTimeout(timer);expected='';loading.hidden=true;frame.classList.remove('reader-pending');
    if(!saved)return;
    const state=saved;saved=null;
    document.body.style.overflow=state.overflow;
    try{state.trigger?.focus({preventScroll:true});}catch{}
    window.scrollTo({top:state.y,behavior:'instant'});
  }
  function closeReader(){
    // In-app Back closes immediately; never wait for popstate from an iframe.
    if(dialog.open)dialog.close();
    restore();
    frame.removeAttribute('src');
  }
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[data-reader]');
    if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0||dialog.open)return;
    const url=new URL(a.href,location.href);
    if(url.origin!==location.origin)return;
    e.preventDefault();
    saved={y:window.scrollY,trigger:a,overflow:document.body.style.overflow};
    label.textContent=a.dataset.reader;
    url.searchParams.set('embedded','1');expected=url.href;
    loading.hidden=false;frame.classList.add('reader-pending');
    dialog.showModal();document.body.style.overflow='hidden';
    // replace the iframe document rather than adding a joint history entry.
    try{frame.contentWindow.location.replace(expected);}catch{frame.src=expected;}
    clearTimeout(timer);timer=setTimeout(reveal,3500);
    back.focus({preventScroll:true});
  });
  back.addEventListener('click',closeReader);
  dialog.addEventListener('cancel',e=>{e.preventDefault();closeReader();});
  dialog.addEventListener('close',()=>{if(!dialog.open&&saved){restore();frame.removeAttribute('src');}});
  window.addEventListener('popstate',()=>{if(dialog.open)closeReader();});
  window.addEventListener('pageshow',e=>{if(e.persisted&&dialog.open)closeReader();});
  frame.addEventListener('load',()=>{
    if(!dialog.open||!expected)return;
    try{
      const d=frame.contentDocument;
      if(!d||frame.contentWindow.location.href==='about:blank')return;
      d.documentElement.classList.add('embedded-reader');
      d.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented)closeReader();});
    }catch{}
    reveal();
  });
})();
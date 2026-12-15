(() => {
  const dialog=document.getElementById('reader-overlay'),frame=document.getElementById('reader-frame'),label=document.getElementById('reader-label'),back=document.getElementById('reader-back');
  if(!dialog || typeof dialog.showModal!=='function')return;
  let y=0,trigger=null,previousOverflow='',closing=false;
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[data-reader]');
    if(!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button!==0 || dialog.open)return;
    const url=new URL(a.href,location.href);
    if(url.origin!==location.origin)return;
    e.preventDefault(); y=window.scrollY;trigger=a;previousOverflow=document.body.style.overflow;
    label.textContent=a.dataset.reader;
    url.searchParams.set('embedded','1');frame.src=url.href;
    dialog.showModal();document.body.style.overflow='hidden';
    history.pushState({...history.state,tbmReader:true},'',location.href);
  });
  function closeReader(){if(!dialog.open||closing)return;closing=true;if(history.state?.tbmReader){history.back();}else{dialog.close();}}
  back.addEventListener('click',closeReader);
  dialog.addEventListener('cancel',e=>{e.preventDefault();closeReader();});
  window.addEventListener('popstate',()=>{if(dialog.open)dialog.close();});
  dialog.addEventListener('close',()=>{frame.removeAttribute('src');document.body.style.overflow=previousOverflow;trigger?.focus({preventScroll:true});window.scrollTo({top:y,behavior:'instant'});closing=false;});
  frame.addEventListener('load',()=>{try{const d=frame.contentDocument;if(!d)return;d.documentElement.classList.add('embedded-reader');d.addEventListener('keydown',e=>{if(e.key==='Escape')closeReader();});}catch{}});
})();
(() => {
  const dialog=document.getElementById('reader-overlay'),frame=document.getElementById('reader-frame'),label=document.getElementById('reader-label'),back=document.getElementById('reader-back'),loading=document.getElementById('reader-loading');
  if(!dialog || !frame || typeof dialog.showModal!=='function')return;
  let y=0,trigger=null,previousOverflow='',closing=false,expected='';
  function show(url,title,source){
    if(!dialog.open){y=window.scrollY;trigger=source||document.activeElement;previousOverflow=document.body.style.overflow;dialog.showModal();document.body.style.overflow='hidden';}
    label.textContent=title;
    expected=url.href;
    loading.hidden=false;frame.classList.add('reader-pending');
    frame.src=expected;
    back.focus({preventScroll:true});
  }
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[data-reader]');
    if(!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button!==0 || dialog.open)return;
    const url=new URL(a.href,location.href);
    if(url.origin!==location.origin)return;
    e.preventDefault();url.searchParams.set('embedded','1');
    history.pushState({...history.state,tbmReader:{url:url.href,title:a.dataset.reader}},'',location.href);
    show(url,a.dataset.reader,a);
  });
  function closeReader(){if(!dialog.open||closing)return;closing=true;if(history.state?.tbmReader){history.back();}else{dialog.close();}}
  back.addEventListener('click',closeReader);
  dialog.addEventListener('cancel',e=>{e.preventDefault();closeReader();});
  window.addEventListener('popstate',()=>{
    const state=history.state?.tbmReader;
    if(state?.url){const url=new URL(state.url);if(url.origin===location.origin){show(url,state.title);return;}}
    if(dialog.open)dialog.close();
  });
  dialog.addEventListener('close',()=>{expected='';frame.removeAttribute('src');loading.hidden=true;document.body.style.overflow=previousOverflow;trigger?.focus({preventScroll:true});window.scrollTo({top:y,behavior:'instant'});closing=false;});
  frame.addEventListener('load',()=>{try{
    if(!dialog.open||!expected||frame.contentWindow.location.href!==expected)return;
    const d=frame.contentDocument;if(!d)return;
    d.documentElement.classList.add('embedded-reader');
    d.addEventListener('keydown',e=>{if(e.key==='Escape')closeReader();});
    loading.hidden=true;frame.classList.remove('reader-pending');
  }catch{loading.hidden=true;frame.classList.remove('reader-pending');}});
})();
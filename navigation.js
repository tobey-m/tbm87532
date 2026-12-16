/* Real document navigation: no iframe, no waiting for popstate to close a dialog. */
(() => {
  const key='tbm-return-v1';
  const base=new URL('./',location.href);
  const home=/\/(?:index\.html)?$/.test(location.pathname);
  function save(a){try{sessionStorage.setItem(key,JSON.stringify({from:location.href,to:new URL(a.href).pathname,y:window.scrollY}));}catch{}}
  function read(){try{return JSON.parse(sessionStorage.getItem(key)||'null');}catch{return null;}}
  if(home){
    document.addEventListener('click',e=>{const a=e.target.closest('a[data-collection]');if(a&&!e.defaultPrevented&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&e.button===0)save(a);});
    function restore(){const v=read();if(!v||v.from!==location.href)return;try{sessionStorage.removeItem(key);}catch{}requestAnimationFrame(()=>window.scrollTo({top:v.y,behavior:'instant'}));}
    window.addEventListener('pageshow',restore);
    return;
  }
  const back=document.querySelector('[data-page-back]');
  if(back)back.addEventListener('click',e=>{
    const v=read();
    if(!v||v.to!==location.pathname)return;
    try{const u=new URL(v.from);if(u.origin!==location.origin||!u.pathname.startsWith(base.pathname))return;e.preventDefault();if(document.referrer===u.href&&history.length>1){history.back();}else{location.replace(u.href);}}catch{}
  });
})();
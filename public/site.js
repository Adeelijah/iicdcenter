const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
function closeMenu(){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');}
if(toggle && nav){
  toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});
  nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();toggle.focus();}});
  document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!toggle.contains(e.target))closeMenu();});
  window.matchMedia('(min-width:741px)').addEventListener('change',closeMenu);
}
const dialog=document.querySelector('#photo-dialog');
if(dialog){
  const picture=dialog.querySelector('img'), caption=dialog.querySelector('figcaption');
  document.querySelectorAll('[data-photo]').forEach(button=>button.addEventListener('click',()=>{
    const img=button.querySelector('img'); picture.src=img.src;picture.alt=img.alt;caption.textContent=button.parentElement.querySelector('figcaption').textContent;dialog.showModal();
  }));
  dialog.querySelector('button').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
}

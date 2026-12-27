/* ===== Life Bag - script compartido ===== */
/* Lucide: se llama al final de cada pagina; esta funcion la reutilizan ambas */
function initIcons(){ if(window.lucide) lucide.createIcons(); }

/* ---------- Checklist con persistencia en localStorage (solo armar-kit.html) ---------- */
const CHECKLIST=[
 {t:'Agua',ic:'droplets',hint:'Para el traslado inmediato.',items:['Botellas prácticas y compactas (1 por persona como mínimo)']},
 {t:'Alimentos',ic:'utensils',hint:'No perecederos.',items:['Barras de cereal','Enlatados con abrelatas','Galletitas']},
 {t:'Salud / Botiquín',ic:'briefcase-medical',hint:'',items:['Gasas y apósitos','Desinfectante','Medicación personal indicada por tu profesional de salud','Necesidades de salud de niños y niñas']},
 {t:'Iluminación',ic:'flashlight',hint:'Solo LED. Nada de velas, fósforos ni encendedores.',items:['Linterna LED','Pilas de repuesto']},
 {t:'Documentación',ic:'file-text',hint:'',items:['Copias de DNI y carnets en bolsa hermética']},
 {t:'Higiene',ic:'sparkles',hint:'',items:['Alcohol en gel','Papel higiénico','Toallitas']},
 {t:'Abrigo',ic:'layers',hint:'',items:['Mantas térmicas livianas o mudas compactas']},
 {t:'Comunicación',ic:'smartphone',hint:'',items:['Cargador / powerbank','Libreta con teléfonos clave anotados a mano']},
 {t:'Varios',ic:'key',hint:'',items:['Copia de llaves','Silbato para emergencias']}
];
const KEY='lifebag-checklist-v2';
const cards=document.getElementById('clCards');
if(cards){
  let saved={};
  const storageNote=document.getElementById('clStorage');
  try{
    const parsed=JSON.parse(localStorage.getItem(KEY)||'{}');
    if(parsed && typeof parsed==='object' && !Array.isArray(parsed)) saved=parsed;
  }catch(e){ if(storageNote) storageNote.textContent='Podés usar la lista, pero este navegador no pudo recuperar tu avance.'; }
  CHECKLIST.forEach((c,ci)=>{
    const d=document.createElement('details'); d.className='card'; d.open=window.innerWidth>768&&ci<9;
    d.innerHTML='<summary><i data-lucide="'+c.ic+'" class="i"></i><span></span><span class="count"></span><i data-lucide="chevron-down" class="i chev"></i></summary>';
    d.querySelector('summary span').textContent=c.t;
    if(c.hint){const p=document.createElement('p');p.className='hint';p.textContent=c.hint;d.append(p)}
    c.items.forEach((txt,ii)=>{
      const l=document.createElement('label'),cb=document.createElement('input'),s=document.createElement('span');
      cb.type='checkbox'; cb.id='c'+ci+'_'+ii; cb.checked=saved[cb.id]===1 || saved[cb.id]===true; s.textContent=txt;
      l.append(cb,s); d.append(l);
    });
    cards.append(d);
  });
  const boxes=()=>cards.querySelectorAll('input[type=checkbox]');
  const update=()=>{
    const all=[...boxes()],done=all.filter(b=>b.checked).length,pct=Math.round(done/all.length*100),s={};
    all.forEach(b=>{if(b.checked)s[b.id]=1});
    cards.querySelectorAll('details').forEach(d=>{const bs=d.querySelectorAll('input');d.querySelector('.count').textContent=[...bs].filter(b=>b.checked).length+'/'+bs.length});
    document.getElementById('clText').textContent=done+' de '+all.length+' elementos listos';
    document.getElementById('clBar').style.width=pct+'%';
    document.querySelector('.progress').setAttribute('aria-valuenow',pct);
    try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){ if(storageNote) storageNote.textContent='Tu navegador no permite guardar el avance. La lista funciona mientras mantengas esta página abierta.'; }
  };
  cards.addEventListener('change',update);
  document.getElementById('clReset').addEventListener('click',()=>{boxes().forEach(b=>b.checked=false);update()});
  update();
}
/* ---------- Carrusel de creadores (solo index.html) ---------- */
const carousel=document.getElementById('creatorsCarousel');
const track=document.getElementById('creatorsTrack');
if(carousel && track){
  const slides=track.querySelectorAll('.creator-slide');
  const slideImgs=[...track.querySelectorAll('.creator-slide img')];
  const zoomBtns=[...track.querySelectorAll('.creator-zoom')];
  const dots=[...document.querySelectorAll('#creatorsDots .creator-dot')];
  const counter=document.getElementById('creatorsCounter');
  const prevBtn=document.getElementById('creatorsPrev');
  const nextBtn=document.getElementById('creatorsNext');
  const lightbox=document.getElementById('creatorsLightbox');
  const lbImg=document.getElementById('lightboxImg');
  const lbCap=document.getElementById('lightboxCaption');
  const lbClose=document.getElementById('lightboxClose');
  const lbPrev=document.getElementById('lightboxPrev');
  const lbNext=document.getElementById('lightboxNext');
  const total=slides.length;
  let current=0,timer=null,touchX=0,touchY=0,swiped=false,lbOpen=false,lbTrigger=null,switchTimer=null;
  const reducedMotion=window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad=n=>String(n).padStart(2,'0');
  const syncLightboxContent=()=>{
    const img=slideImgs[current];
    if(!img || !lbImg) return;
    lbImg.src=img.getAttribute('src');
    lbImg.alt=img.getAttribute('alt')||'';
    if(lbCap) lbCap.textContent='Matias Albanes y Santino Flores · '+pad(current+1)+' / '+pad(total);
  };
  const go=idx=>{
    current=(idx+total)%total;
    track.style.transform='translateX(-'+(current*100)+'%)';
    if(counter) counter.textContent=pad(current+1)+' / '+pad(total);
    dots.forEach((d,i)=>{ if(i===current) d.setAttribute('aria-current','true'); else d.removeAttribute('aria-current'); });
  };
  const stop=()=>{ if(timer){ clearInterval(timer); timer=null; } };
  const start=()=>{ if(reducedMotion || total<2 || lbOpen) return; stop(); timer=setInterval(()=>go(current+1),5000); };
  const openLightbox=(idx,trigger)=>{
    if(!lightbox) return;
    lbTrigger=trigger||null;
    go(idx);
    syncLightboxContent();
    lbOpen=true;
    stop();
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden','false');
    document.body.classList.add('lightbox-open');
    if(lbClose) lbClose.focus({preventScroll:true});
  };
  const closeLightbox=()=>{
    if(!lightbox || !lbOpen) return;
    lbOpen=false;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden','true');
    document.body.classList.remove('lightbox-open');
    if(lbTrigger && lbTrigger.focus) lbTrigger.focus({preventScroll:true});
    start();
  };
  const switchLightbox=idx=>{
    if(!lbImg || reducedMotion){ go(idx); syncLightboxContent(); return; }
    clearTimeout(switchTimer);
    lbImg.classList.add('is-switching');
    switchTimer=setTimeout(()=>{
      go(idx);
      syncLightboxContent();
      lbImg.classList.remove('is-switching');
    },120);
  };
  if(prevBtn) prevBtn.addEventListener('click',()=>{ go(current-1); start(); });
  if(nextBtn) nextBtn.addEventListener('click',()=>{ go(current+1); start(); });
  dots.forEach(d=>d.addEventListener('click',()=>{ go(Number(d.dataset.slide)||0); start(); }));
  zoomBtns.forEach(btn=>btn.addEventListener('click',()=>{
    if(swiped){ swiped=false; return; }
    openLightbox(Number(btn.dataset.slide)||current,btn);
  }));
  carousel.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'){ e.preventDefault(); go(current-1); start(); }
    else if(e.key==='ArrowRight'){ e.preventDefault(); go(current+1); start(); }
  });
  carousel.addEventListener('touchstart',e=>{ const t=e.changedTouches[0]; touchX=t.clientX; touchY=t.clientY; swiped=false; stop(); },{passive:true});
  carousel.addEventListener('touchend',e=>{
    const t=e.changedTouches[0],dx=t.clientX-touchX,dy=t.clientY-touchY;
    if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)){ swiped=true; go(current+(dx<0?1:-1)); }
    start();
  },{passive:true});
  carousel.addEventListener('mouseenter',stop);
  carousel.addEventListener('mouseleave',start);
  carousel.addEventListener('focusin',stop);
  carousel.addEventListener('focusout',start);
  if(lightbox){
    if(lbClose) lbClose.addEventListener('click',closeLightbox);
    if(lbPrev) lbPrev.addEventListener('click',()=>switchLightbox(current-1));
    if(lbNext) lbNext.addEventListener('click',()=>switchLightbox(current+1));
    if(lbImg) lbImg.addEventListener('click',closeLightbox);
    lightbox.addEventListener('click',e=>{ if(e.target===lightbox || e.target.classList.contains('lightbox-stage')) closeLightbox(); });
    let lbX=0,lbY=0;
    lightbox.addEventListener('touchstart',e=>{ const t=e.changedTouches[0]; lbX=t.clientX; lbY=t.clientY; },{passive:true});
    lightbox.addEventListener('touchend',e=>{
      const t=e.changedTouches[0],dx=t.clientX-lbX,dy=t.clientY-lbY;
      if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)) switchLightbox(current+(dx<0?1:-1));
    },{passive:true});
    document.addEventListener('keydown',e=>{
      if(!lbOpen) return;
      if(e.key==='Escape'){ e.preventDefault(); closeLightbox(); }
      else if(e.key==='ArrowLeft'){ e.preventDefault(); switchLightbox(current-1); }
      else if(e.key==='ArrowRight'){ e.preventDefault(); switchLightbox(current+1); }
    });
  }
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) stop(); else start(); });
  go(0);
  start();
}
initIcons();

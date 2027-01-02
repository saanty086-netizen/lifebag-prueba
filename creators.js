/* ===== Life Bag - carrusel de creadores y visor ampliado ===== */
(()=>{
  const carousel=document.getElementById('creatorsCarousel');
  const track=document.getElementById('creatorsTrack');
  if(!carousel || !track) return;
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
  const lbCounter=document.getElementById('lightboxCounter');
  const lbClose=document.getElementById('lightboxClose');
  const lbPrev=document.getElementById('lightboxPrev');
  const lbNext=document.getElementById('lightboxNext');
  const total=slides.length;
  let current=0,timer=null,touchX=0,touchY=0,swiped=false,lbOpen=false,lbTrigger=null,switchTimer=null,closeTimer=null;
  const reducedMotion=window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad=n=>String(n).padStart(2,'0');
  const syncLightboxContent=()=>{
    const img=slideImgs[current];
    if(!img || !lbImg) return;
    lbImg.src=img.getAttribute('src');
    lbImg.alt=img.getAttribute('alt')||'';
    if(lbCounter) lbCounter.textContent=pad(current+1)+' / '+pad(total);
    else if(lbCap) lbCap.textContent='Matias Albanes y Santino Flores · '+pad(current+1)+' / '+pad(total);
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
    clearTimeout(closeTimer);
    lbTrigger=trigger||null;
    go(idx);
    syncLightboxContent();
    lbOpen=true;
    stop();
    lightbox.hidden=false;
    lightbox.setAttribute('aria-hidden','false');
    document.body.classList.add('lightbox-open');
    requestAnimationFrame(()=>{
      requestAnimationFrame(()=>{
        if(lbOpen) lightbox.classList.add('is-open');
      });
    });
    if(lbClose) lbClose.focus({preventScroll:true});
  };
  const closeLightbox=()=>{
    if(!lightbox || !lbOpen) return;
    lbOpen=false;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden','true');
    document.body.classList.remove('lightbox-open');
    if(lbTrigger && lbTrigger.focus) lbTrigger.focus({preventScroll:true});
    clearTimeout(closeTimer);
    closeTimer=setTimeout(()=>{ if(!lbOpen) lightbox.hidden=true; },reducedMotion?0:340);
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
  carousel.addEventListener('touchcancel',start,{passive:true});
  carousel.addEventListener('mouseenter',stop);
  carousel.addEventListener('mouseleave',start);
  carousel.addEventListener('focusin',stop);
  carousel.addEventListener('focusout',start);
  if(lightbox){
    if(lbClose) lbClose.addEventListener('click',closeLightbox);
    if(lbPrev) lbPrev.addEventListener('click',()=>switchLightbox(current-1));
    if(lbNext) lbNext.addEventListener('click',()=>switchLightbox(current+1));
    if(lbImg) lbImg.addEventListener('click',closeLightbox);
    lightbox.addEventListener('click',e=>{ if(e.target===lightbox || e.target.classList.contains('lightbox-stage') || e.target.classList.contains('lightbox-figure')) closeLightbox(); });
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
})();

import './header.js?v=2';
const root = document.documentElement;
const sequence = document.querySelector('.home-sequence');
const stage = document.querySelector('.home-stage');
const identity = document.querySelector('.home-identity');
const nav = document.querySelector('.site-header .nav-content');
const menu = document.querySelector('#menu-toggle input');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('.home-services li, #services li').forEach(label=>{
  const tilt=(Math.random()<.5?-1:1)*(0.8+Math.random()*2.2);
  label.style.setProperty('--tilt',tilt.toFixed(2)+'deg');
  label.style.setProperty('--drift',((Math.random()*8)-4).toFixed(2)+'px');
  label.style.setProperty('--delay',(-Math.random()*5).toFixed(2)+'s');
});
const clamp = x => Math.min(1,Math.max(0,x));
let scheduled=false, ready=false, mx=0, my=0, tx=0, ty=0, pointerFrame=0, lastMove=-Infinity;
const profession=document.querySelector('.home-profession');
const visual=profession.querySelector('.profession-visual');
const title=profession.querySelector('.profession-label').textContent;
let scrambleFrame=0;
function stopScramble() {
  cancelAnimationFrame(scrambleFrame);
  scrambleFrame=0;
  profession.classList.remove('is-scrambling');
  visual.replaceChildren();
}
function scrambleTitle() {
  stopScramble();
  if (reduced.matches) return;
  const glyphs='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const cells=Array.from(title,letter=>{
    const cell=document.createElement('span');
    cell.className='scramble-char';
    cell.dataset.final=letter===' ' ? '\u00a0' : letter;
    const ink=document.createElement('span');
    ink.textContent=letter===' ' ? cell.dataset.final : glyphs[Math.floor(Math.random()*glyphs.length)];
    cell.append(ink);
    visual.append(cell);
    return {cell,ink,letter};
  });
  profession.classList.add('is-scrambling');
  let start=0,lastChange=-1;
  function tick(now) {
    if (!start) start=now;
    const elapsed=now-start;
    const step=Math.floor(elapsed/45);
    cells.forEach(({cell,ink,letter},i)=>{
      const locked=elapsed>=360+i*32;
      cell.classList.toggle('is-changing',!locked&&letter!==' ');
      if (locked||letter===' ') ink.textContent=cell.dataset.final;
      else if (step!==lastChange) ink.textContent=glyphs[Math.floor(Math.random()*glyphs.length)];
    });
    lastChange=step;
    if (elapsed>=360+cells.length*32) stopScramble();
    else scrambleFrame=requestAnimationFrame(tick);
  }
  scrambleFrame=requestAnimationFrame(tick);
}
function setReady(value) {
  if (ready === value) return;
  ready=value;
  document.body.classList.toggle('nav-ready',value);
  identity.inert=!value;
  identity.setAttribute('aria-hidden',String(!value));
  nav.inert=!value;
  if (menu) menu.disabled=!value;
  if (!value && menu?.checked) {
    menu.checked=false;
    menu.dispatchEvent(new Event('change'));
  }
}
// Scroll hanya memicu; gerakannya dikerjakan CSS (transform & opacity) supaya mulus.
let shown=null, busy=false, doneTimer=0, textTimer=0, revealed=false;
function revealTitle() {
  if (revealed) return;
  revealed=true;
  profession.classList.add('revealed');
  scrambleTitle();
}
// Di HP posisi status bergeser saat tombol menu muncul: geser halus, jangan melompat.
function setHeaderReady(value) {
  const status=document.querySelector('.header-status');
  const before=status?.getBoundingClientRect().left;
  setReady(value);
  const dx=status ? before-status.getBoundingClientRect().left : 0;
  if (dx) status.animate([{transform:'translateX('+dx+'px)'},{transform:'none'}],{duration:500,easing:'cubic-bezier(.65,0,.25,1)'});
}
function settle() {
  busy=false;
  sequence.classList.remove('moving','no-anim');
  setHeaderReady(shown);
  startDiorama();
}
function showIntro(next, instant) {
  shown=next; busy=!instant;
  clearTimeout(doneTimer); clearTimeout(textTimer);
  sequence.classList.toggle('no-anim',instant);
  sequence.classList.toggle('moving',!instant);
  sequence.classList.toggle('show-intro',next);
  // Seluruh header (logo, menu, status) muncul dan hilang bersamaan.
  document.body.classList.add('header-sync');
  document.body.classList.toggle('header-in',next);
  // Saat kembali ke sampul, status bergeser segera setelah menu memudar.
  if (!next && !instant) textTimer=setTimeout(()=>setHeaderReady(false),250);
  if (next) {
    setHeaderReady(true);
    // Teks acak diulang setiap kali masuk dari sampul.
    stopScramble();
    revealed=false;
    profession.classList.remove('revealed');
    textTimer=setTimeout(revealTitle,instant?0:600);
  }
  if (instant) requestAnimationFrame(()=>requestAnimationFrame(settle));
  else doneTimer=setTimeout(settle,1200);
}
function render() {
  scheduled=false;
  const reduce=reduced.matches;
  document.body.classList.toggle('reduced',reduce);
  if (reduce) { setReady(sequence.getBoundingClientRect().bottom<innerHeight*.9); return; }
  const rect=sequence.getBoundingClientRect();
  const distance=Math.max(1,sequence.offsetHeight-stage.offsetHeight);
  const progress=clamp(-rect.top/distance);
  const next=progress>(shown ? .02 : .05);
  if (next!==shown) showIntro(next, shown===null);
}
function schedule() {
  if (!scheduled) {scheduled=true;requestAnimationFrame(render);}
}
// Diorama sampul: ikut kursor, lalu bergoyang pelan sendiri saat didiamkan atau di layar sentuh.
const diorama=stage.querySelector('.diorama')||sequence;
let lastFrame=0;
function animatePointer(now) {
  if (reduced.matches||ready||busy) { pointerFrame=0; return; }
  const idle=now-lastMove>1500;
  const gx=idle?Math.sin(now/1300)*.85:tx;
  const gy=idle?Math.sin(now/1900)*.6:ty;
  // Kecepatan sama di layar 60 Hz maupun 120 Hz.
  const frames=Math.min(4,(now-(lastFrame||now-16.7))/16.7); lastFrame=now;
  const ease=1-Math.pow(idle?.96:.88,frames);
  mx+=(gx-mx)*ease;my+=(gy-my)*ease;
  diorama.style.setProperty('--mx',mx.toFixed(4));
  diorama.style.setProperty('--my',my.toFixed(4));
  pointerFrame=requestAnimationFrame(animatePointer);
}
function startDiorama() {
  if (!pointerFrame&&!reduced.matches&&!ready&&!busy) pointerFrame=requestAnimationFrame(animatePointer);
}
stage.addEventListener('pointermove',e=>{
  if (reduced.matches||ready||e.pointerType==='touch') return;
  const r=stage.getBoundingClientRect();
  tx=clamp((e.clientX-r.left)/r.width)*2-1;
  ty=clamp((e.clientY-r.top)/r.height)*2-1;
  lastMove=performance.now();
  startDiorama();
},{passive:true});
stage.addEventListener('pointerleave',()=>{
  lastMove=-Infinity;
});
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',schedule);
reduced.addEventListener('change',()=>{if(reduced.matches) stopScramble(); schedule();});
render();

// Keep the optional cover image configured in the studio settings available.
const base = new URL('../../',import.meta.url);
fetch(new URL('config/studio.json',base),{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(settings=>{
  if (!settings?.coverImage) return;
  const scene=document.querySelector('.home-scene');
  const picture=document.createElement('picture');
  if (settings.coverImageMobile) {
    const source=document.createElement('source');
    source.media='(orientation: portrait)';
    source.srcset=new URL(settings.coverImageMobile.replace(/^\//,''),base).href;
    picture.append(source);
  }
  const image=document.createElement('img');
  image.src=new URL(settings.coverImage.replace(/^\//,''),base).href;
  image.alt=settings.coverAlt||'Artwork by Krafhic';
  picture.append(image);
  scene.removeAttribute('role');
  scene.removeAttribute('aria-label');
  scene.classList.add('custom-cover');
  scene.replaceChildren(picture);
}).catch(()=>{});

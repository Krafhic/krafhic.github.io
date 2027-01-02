import './menu-wave.js';
const base = new URL('../../', import.meta.url);
const url = path => new URL(path, base);
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
};
const archiveUrl = () => url('illustration/');
const workUrl = id => { const u = archiveUrl(); u.searchParams.set('work', id); return u; };
const contactUrl = id => {
  const u = url('./');
  if (id) u.searchParams.set('commission', id);
  u.hash = 'contact';
  return u;
};
const nav = $('navbar');
const toggle = document.querySelector('#menu-toggle input');
function closeMenu() {
  if (!toggle) return;
  toggle.checked = false;
  $('nav-content')?.classList.remove('nav-show');
  $('nav-menu')?.classList.remove('nav-menu-show');
  document.body.classList.remove('hide-scroll');
}
toggle?.addEventListener('change', () => {
  if (!toggle.checked) return closeMenu();
  $('nav-content')?.classList.add('nav-show');
  $('nav-menu')?.classList.add('nav-menu-show');
  document.body.classList.add('hide-scroll');
});
document.querySelectorAll('.nav-menu a, .menu-sosmed a').forEach(a => a.addEventListener('click', closeMenu));
window.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
function markNav() {
  if (!document.body.classList.contains('home-page')) return;
  const sections = ['illustration', 'about', 'contact'].map($).filter(Boolean);
  let current = null;
  sections.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .4) current = s; });
  document.querySelectorAll('.nav-menu a').forEach(a => {
    const active = a.getAttribute('href') === '#' + current?.id;
    a.classList.toggle('active', active);
    if (active) a.setAttribute('aria-current','location'); else a.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', markNav, {passive:true});
window.addEventListener('load', markNav);
markNav();
if ($('current-year')) $('current-year').textContent = new Date().getFullYear();

async function read(path) {
  const response = await fetch(url(path), {cache:'no-cache'});
  if (!response.ok) throw new Error('Could not load ' + path);
  return response.json();
}
function setupProfile() {
  if (!$('message')) return;
  read('config/index.json').then(({config:c}) => {
    if (c.profile) {
      if ($('tagline')) $('tagline').textContent = c.profile.tagline || '';
      if (Array.isArray(c.profile.services)) $('services')?.replaceChildren(...c.profile.services.map(s => el('li','',s)));
      if ($('tools')) $('tools').textContent = 'Tools: ' + (c.profile.tools || []).join(', ');
      if ($('experience')) $('experience').textContent = c.profile.experience || '';
    }
    (c.links || []).forEach(l => {
      const a = $(l.type === 'thumblr' ? 'thumblr' : l.type);
      if (a) a.href = l.link;
      const menuLink = document.querySelector('.menu-sosmed [data-type="' + l.type + '"]');
      if (menuLink) menuLink.href = l.link;
    });
    document.querySelectorAll('.social-link a').forEach(a => {
      const name = a.id === 'thumblr' ? 'Tumblr' : a.id.charAt(0).toUpperCase() + a.id.slice(1);
      a.setAttribute('aria-label', name); a.title = name;
    });
  }).catch(() => {});
  $('button-whatsapp')?.addEventListener('click', () => {
    const saved = $('whatsapp').href;
    if (!saved || saved.endsWith('#')) return;
    const target = new URL(saved);
    const message = $('message').value.trim();
    if (message) target.searchParams.set('text', message);
    window.open(target.href, '_blank', 'noopener');
  });
}
function coverCard(w, home = false) {
  const a = el('a', home ? 'home-card' : 'archive-card');
  a.href = workUrl(w.id);
  const image = el('img');
  // Kartu memakai thumbnail ringan; kalau belum ada, pakai gambar asli.
  image.onerror = () => { image.onerror = null; image.src = url(w.cover).href; };
  image.src = url(w.cover.replace('/illustrations/', '/illustrations/thumbnails/')).href;
  image.alt = w.title;
  image.loading = 'lazy';
  image.decoding = 'async';
  const imgWrap = el('div','card-image');
  imgWrap.append(image);
  a.append(imgWrap);
  if (home) {
    a.append(el('span','home-card-label',w.title));
    a.addEventListener('click', e => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (!openHomeWork(w,a)) return;
      e.preventDefault();
    });
  }
  else {
    const info = el('div','card-info');
    info.append(el('h2','',w.title));
    info.append(el('p','card-meta',[...(w.categories || []), w.year].filter(Boolean).join(' · ')));
    a.append(info);
  }
  return a;
}
let homeWorkTrigger = null;
function openHomeWork(w, trigger) {
  const dialog = $('home-work-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return false;
  homeWorkTrigger = trigger;
  const slides = (w.slides || []).filter(s => s.src).slice(0,5);
  if (!slides.length) slides.push({src:w.cover,label:'Final artwork'});
  let index = 0;
  const controls = dialog.querySelector('.home-work-controls');
  const prev = $('home-work-prev'), next = $('home-work-next');
  const show = i => {
    index = Math.max(0,Math.min(slides.length-1,i));
    const slide = slides[index];
    // Elemen <img> baru, agar gambar karya sebelumnya tidak sempat tampil.
    const old = $('home-work-image'), img = old.cloneNode(false);
    img.className = 'is-loading';
    img.onload = img.onerror = () => img.classList.remove('is-loading');
    img.src = url(slide.src).href;
    old.replaceWith(img);
    img.alt = w.title + ' — ' + (slide.label || 'Artwork');
    $('home-work-count').textContent = (index+1) + ' / ' + slides.length;
    prev.disabled = index === 0;
    next.disabled = index === slides.length-1;
  };
  controls.hidden = slides.length < 2;
  prev.onclick = () => show(index-1);
  next.onclick = () => show(index+1);
  $('home-work-title').textContent = w.title;
  $('home-work-meta').textContent = [w.workType,w.client,...(w.categories || []),w.year].filter(Boolean).join(' · ');
  $('home-work-description').textContent = w.description || '';
  $('home-work-commission').onclick = () => {
    const message = $('message');
    if (message && !message.value.trim()) message.value = 'Hi Kaka, I’m interested in a custom illustration inspired by ' + w.title + '. Here are my project details: ';
    document.body.classList.remove('hide-scroll');
    dialog.close();
  };
  show(0);
  dialog.showModal();
  document.body.classList.add('hide-scroll');
  dialog.querySelector('.home-work-dialog-inner').scrollTop = 0;
  return true;
}
const homeDialog = $('home-work-dialog');
if (homeDialog) {
  homeDialog.querySelector('.home-work-close').addEventListener('click',()=>homeDialog.close());
  homeDialog.addEventListener('click',e=>{ if(e.target === homeDialog) homeDialog.close(); });
  homeDialog.addEventListener('close',()=>{document.body.classList.remove('hide-scroll');homeWorkTrigger?.focus({preventScroll:true});homeWorkTrigger=null;});
}
let works = [], category = 'All', slideIndex = 0;
const allCategories = () => [...new Set(works.flatMap(w => w.categories || []))].sort();
function renderFilters() {
  const filters = $('filters');
  if (!filters) return;
  filters.replaceChildren(...['All', ...allCategories()].map(c => {
    const b = el('button','filter-button',c);
    b.type = 'button'; b.setAttribute('aria-pressed', String(c === category));
    b.addEventListener('click', () => { category = c; renderFilters(); renderGrid(); });
    return b;
  }));
}
function renderGrid() {
  const grid = $('archive-grid');
  if (!grid) return;
  let list = works.filter(w => category === 'All' || (w.categories || []).includes(category));
  const sort = $('sort').value;
  if (sort === 'az') list.sort((a,b) => a.title.localeCompare(b.title));
  if (sort === 'newest' || sort === 'oldest') list.sort((a,b) => {
    if (!a.year && !b.year) return 0;
    if (!a.year) return 1;
    if (!b.year) return -1;
    return sort === 'newest' ? b.year - a.year : a.year - b.year;
  });
  grid.replaceChildren(...list.map(w => {
    const card = coverCard(w);
    card.addEventListener('click', e => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault(); history.pushState({}, '', workUrl(w.id)); route(); window.scrollTo(0,0);
    });
    return card;
  }));
  $('count').textContent = list.length + (list.length === 1 ? ' work' : ' works');
}
function showDetail(w) {
  const detail = $('work-detail');
  detail.replaceChildren();
  const back = el('a','back-link','← All works');
  back.href = archiveUrl().href;
  back.addEventListener('click', e => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); history.pushState({}, '', archiveUrl()); route(); window.scrollTo(0,0);
  });
  detail.append(back);
  const slides = (w.slides || []).filter(s => s.src).slice(0,5);
  if (!slides.length) slides.push({src:w.cover,label:'Final artwork'});
  const layout = el('div','detail-layout');
  const gallery = el('div','detail-gallery');
  const stage = el('div','detail-stage');
  const image = el('img');
  stage.append(image);
  const controls = el('div','slide-controls');
  const prev = el('button','slide-arrow','←'), next = el('button','slide-arrow','→');
  prev.type = next.type = 'button';
  prev.setAttribute('aria-label','Previous slide'); next.setAttribute('aria-label','Next slide');
  const counter = el('span','slide-count'); counter.setAttribute('aria-live','polite');
  controls.append(prev,counter,next);
  const thumbs = el('div','slide-thumbs');
  const thumbButtons = slides.map((s,i) => {
    const b = el('button','slide-thumb'); b.type = 'button';
    const im = el('img'); im.src = url(s.src).href; im.alt = '';
    b.append(im,el('span','',s.label || 'Slide ' + (i+1)));
    b.addEventListener('click', () => setSlide(i));
    return b;
  });
  function setSlide(i) {
    slideIndex = Math.max(0, Math.min(slides.length - 1, i));
    const s = slides[slideIndex];
    image.src = url(s.src).href; image.alt = w.title + ' — ' + (s.label || 'Slide ' + (slideIndex+1));
    counter.textContent = (slideIndex+1) + ' / ' + slides.length + ' · ' + (s.label || 'Slide');
    prev.disabled = slideIndex === 0; next.disabled = slideIndex === slides.length-1;
    thumbButtons.forEach((b,j) => b.setAttribute('aria-pressed',String(slideIndex === j)));
  }
  prev.addEventListener('click', () => setSlide(slideIndex-1));
  next.addEventListener('click', () => setSlide(slideIndex+1));
  thumbs.append(...thumbButtons);
  let touchX;
  stage.addEventListener('touchstart', e => { touchX = e.changedTouches[0].clientX; }, {passive:true});
  stage.addEventListener('touchend', e => {
    if (touchX == null) return;
    const delta = e.changedTouches[0].clientX - touchX;
    if (Math.abs(delta) > 45) setSlide(slideIndex + (delta < 0 ? 1 : -1));
    touchX = null;
  }, {passive:true});
  gallery.append(stage);
  // Satu gambar saja: tombol geser dan thumbnail tidak perlu tampil.
  if (slides.length > 1) gallery.append(controls,thumbs);
  const info = el('div','detail-info');
  info.append(el('p','eyebrow','KRAFHIC / ARTWORK'),el('h1','detail-title',w.title));
  info.append(el('p','detail-meta',[w.workType,w.client,...(w.categories || []),w.year,w.technique].filter(Boolean).join(' · ')));
  if (w.description) info.append(el('p','detail-description',w.description));
  const commission = el('a','collection-link','Request a similar illustration ↗');
  commission.href = contactUrl(w.id).href;
  info.append(commission);
  layout.append(gallery,info); detail.append(layout);
  setSlide(0);
  detail.onkeydown = e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault(); setSlide(slideIndex + (e.key === 'ArrowRight' ? 1 : -1));
    }
  };
}
function route() {
  if (!$('archive-list')) return;
  const id = new URL(location.href).searchParams.get('work');
  const w = works.find(x => x.id === id);
  $('archive-list').hidden = !!w;
  $('work-detail').hidden = !w;
  $('archive-status').textContent = id && !w ? 'Artwork not found. Showing the collection.' : '';
  document.title = w ? w.title + ' — Krafhic' : 'Works — Krafhic';
  if (w) showDetail(w); else renderGrid();
}
setupProfile();
read('config/artworks.json').then(data => {
  works = Array.isArray(data) ? data.filter(w => w.id && w.title && w.cover) : [];
  if ($('home-gallery')) {
    const featured = works.filter(w => w.featured).slice(0,8);
    $('home-gallery').replaceChildren(...featured.map(w => coverCard(w,true)));
    // Datang dari halaman lain: tunggu galeri punya tinggi, baru gulir ke section tujuan.
    const target = ['#about','#contact'].includes(location.hash) && $(location.hash.slice(1));
    if (target) {
      const images = [...$('home-gallery').querySelectorAll('img')];
      images.forEach(i => { i.loading = 'eager'; });
      let touched = false;
      ['wheel','touchstart','keydown','pointerdown'].forEach(t => window.addEventListener(t, () => { touched = true; }, {once:true, passive:true}));
      // Tinggi halaman masih bisa berubah sesaat, jadi posisi disamakan lagi selama pengunjung belum menyentuh.
      const align = () => { if (!touched) target.scrollIntoView({behavior:'instant'}); };
      Promise.all(images.map(i => i.decode().catch(() => {}))).then(() => {
        align(); [150, 500, 1000].forEach(t => setTimeout(align, t));
        if (document.readyState !== 'complete') window.addEventListener('load', align, {once:true});
      });
    }
    if (!featured.length) $('home-status').textContent = 'New works are on the way.';
    const id = new URL(location.href).searchParams.get('commission');
    const w = works.find(x => x.id === id);
    if (w && !$('message').value) $('message').value = 'Hi Kaka, I’m interested in a custom illustration inspired by ' + w.title + '. Here are my project details: ';
  }
  if ($('archive-list')) {
    renderFilters(); renderGrid(); route();
    $('sort').addEventListener('change', renderGrid);
    window.addEventListener('popstate', route);
  }
}).catch(() => {
  const status = $('home-status') || $('archive-status');
  if (status) status.textContent = 'Artwork could not be loaded. Please try again later.';
});

// Lets iOS show the pressed state of buttons.
document.addEventListener('touchstart', () => {}, {passive:true});

// iOS Safari can still drag a page with hidden overflow, so block the gesture while the menu is open.
document.addEventListener('touchmove', e => {
  const popup = homeDialog?.open;
  if ((!toggle?.checked && !popup) || e.touches.length > 1) return;
  const box = e.target.closest?.(popup ? '.home-work-dialog-inner' : '.nav-content');
  if (!box || box.scrollHeight <= box.clientHeight) e.preventDefault();
}, {passive:false});
// Unlock if the screen becomes wide enough that the menu button disappears.
matchMedia('(min-width:761px)').addEventListener('change', e => { if (e.matches) closeMenu(); });

const base = new URL('../../', import.meta.url);
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text) n.textContent = text;
  return n;
};
const read = p => fetch(new URL(p, base), {cache:'no-cache'}).then(r => { if (!r.ok) throw new Error(p); return r.json(); });
const picture = (src, alt) => { const i = el('img'); i.src = new URL(src.replace(/^\//,''), base).href; i.alt = alt; i.loading = 'lazy'; return i; };
function fill(id, items, make) {
  const box = $(id);
  if (!box) return;
  const list = (items || []).filter(Boolean);
  box.replaceChildren(...list.map(make));
  box.closest('[data-block]')?.toggleAttribute('hidden', !list.length);
}
const pair = (tag, title, text) => { const n = el(tag); n.append(el('h3','',title), el('p','',text)); return n; };

// Dim black-and-white cover; a lens of full colour follows the pointer and drifts when idle.
function colorLens(cover) {
  if (!cover || matchMedia('(prefers-reduced-motion: reduce)').matches || !CSS.supports('clip-path', 'circle(1px at 0 0)')) return;
  const top = cover.querySelector('picture').cloneNode(true);
  top.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
  top.className = 'lens';
  top.setAttribute('aria-hidden', 'true');
  const ring = el('span', 'lens-ring');
  cover.append(top, ring);
  cover.classList.add('fx');
  let x = cover.clientWidth / 2, y = cover.clientHeight / 2, tx = x, ty = y, last = -1e9;
  const aim = e => { const r = cover.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; last = performance.now(); };
  ['pointermove', 'pointerdown'].forEach(n => cover.addEventListener(n, aim, {passive:true}));
  const frame = now => {
    requestAnimationFrame(frame);
    const w = cover.clientWidth, h = cover.clientHeight;
    if (!h || scrollY > h) return;
    if (now - last > 2500) { tx = w * (.5 + .3 * Math.sin(now / 1900)); ty = h * (.5 + .22 * Math.sin(now / 1300)); }
    x += (tx - x) * .12; y += (ty - y) * .12;
    cover.style.setProperty('--x', x + 'px');
    cover.style.setProperty('--y', y + 'px');
    cover.style.setProperty('--r', Math.max(90, Math.min(w, h) * .27) + 'px');
  };
  requestAnimationFrame(frame);
}

// Layered scene: nearer layers travel further, following the pointer and drifting when idle.
function diorama(cover) {
  const scene = cover?.querySelector('.diorama');
  if (!scene || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let x = 0, y = 0, tx = 0, ty = 0, last = -1e9;
  const aim = e => {
    const r = cover.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width * 2 - 1;
    ty = (e.clientY - r.top) / r.height * 2 - 1;
    last = performance.now();
  };
  ['pointermove', 'pointerdown'].forEach(n => cover.addEventListener(n, aim, {passive:true}));
  const frame = now => {
    requestAnimationFrame(frame);
    if (!cover.clientHeight) return;
    if (now - last > 2500) { tx = .8 * Math.sin(now / 2300); ty = .5 * Math.sin(now / 1700); }
    x += (tx - x) * .06; y += (ty - y) * .06;
    scene.style.setProperty('--mx', x.toFixed(4));
    scene.style.setProperty('--my', y.toFixed(4));
  };
  requestAnimationFrame(frame);
}

read('config/studio.json').then(s => {
  const labels = {open:'Open for commissions', limited:'Limited slots, longer wait', closed:'Busy: commissions are closed for now'};
  document.querySelectorAll('.status').forEach(n => {
    n.dataset.state = s.status;
    n.textContent = [labels[s.status], s.statusNote].filter(Boolean).join('. ');
    n.hidden = !n.textContent;
  });
  if ($('cover-image')) {
    const url = v => new URL(v.replace(/^\//,''), base).href;
    // An image chosen in the CMS replaces the layered diorama.
    if (s.coverImage) {
    $('cover-image').closest('picture').hidden = false;
    $('cover-image').closest('.cover').querySelector('.diorama')?.remove();
    $('cover-image').src = url(s.coverImage);
    if (s.coverImageMobile) $('cover-mobile').srcset = url(s.coverImageMobile);
    if (s.coverAlt) $('cover-image').alt = s.coverAlt;
    colorLens($('cover-image').closest('.cover'));
    } else diorama($('cover-image').closest('.cover'));
  }
  if (s.about?.length) $('about-description')?.replaceChildren(...s.about.map(t => el('span','',t)));
  fill('service-list', s.services, v => {
    const n = pair('article', v.name, v.description);
    [v.delivery && 'Delivery: ' + v.delivery, v.price && 'From ' + v.price].filter(Boolean).forEach(t => n.append(el('p','fine',t)));
    return n;
  });
  fill('step-list', s.steps, v => pair('li', v.title, v.text));
  fill('faq-list', s.faq, v => { const d = el('details'); d.append(el('summary','',v.question), el('p','',v.answer)); return d; });
  fill('testimonial-list', s.testimonials, v => { const q = el('blockquote'); q.append(el('p','',v.quote), el('footer','',v.name)); return q; });
}).catch(() => {});

if ($('project-list')) read('config/projects.json').then(data => {
  const list = (Array.isArray(data) ? data : []).filter(p => p.published && p.id && p.title);
  const show = () => {
    const p = list.find(x => x.id === new URL(location.href).searchParams.get('p'));
    const box = $('project-list');
    $('project-heading').hidden = !!p;
    document.title = (p ? p.title : 'Projects') + ' — Krafhic';
    if (!p) {
      box.className = 'project-grid';
      box.replaceChildren(...list.map(x => {
        const a = el('a','project-card'); a.href = '?p=' + encodeURIComponent(x.id);
        if (x.cover) a.append(picture(x.cover, x.title));
        a.append(el('h2','',x.title), el('p','',[x.client, x.role, x.year].filter(Boolean).join(', ')));
        return a;
      }));
      if (!list.length) box.append(el('p','','New project stories are on the way.'));
      return;
    }
    box.className = 'project-story';
    const back = el('a','back-link','← All projects'); back.href = './';
    box.replaceChildren(back, el('h1','',p.title), el('p','fine',[p.client && 'Client: ' + p.client, p.role, p.year].filter(Boolean).join(', ')));
    if (p.cover) box.append(picture(p.cover, p.title));
    if (p.summary) box.append(el('p','',p.summary));
    if (p.brief) box.append(el('h2','','The brief'), el('p','',p.brief));
    const steps = (p.process || []).filter(s => s.title || s.text || s.image);
    if (steps.length) box.append(el('h2','','How it was made'));
    steps.forEach(s => { box.append(el('h3','',s.title), el('p','',s.text)); if (s.image) box.append(picture(s.image, s.title || p.title)); });
    if (p.result) box.append(el('h2','','The result'), el('p','',p.result));
    const cta = el('a','collection-link','Start a project like this'); cta.href = '../#contact';
    box.append(cta);
  };
  show();
}).catch(() => { $('project-list').textContent = 'Projects could not be loaded. Please try again later.'; });

// The navbar is taller on wide screens, so size the cover from its real height.
const bar = $('navbar');
if (bar && $('cover-image')) new ResizeObserver(() => {
  const css = document.documentElement.style;
  css.setProperty('--nav-h', bar.offsetHeight + 'px');
  css.setProperty('--logo-x', bar.querySelector('.nav-brand').getBoundingClientRect().left + 'px');
}).observe(bar);

// Switch between the cover (no #section) and the site.
if (document.documentElement.classList.contains('gate')) {
  const goTo = () => {
    const id = location.hash.slice(1);
    if (id && id !== 'illustration') $(id)?.scrollIntoView({behavior:'instant'});
    else scrollTo({top:0, behavior:'instant'});
  };
  // The logo is not a link while the cover is showing.
  const brand = document.querySelector('.nav-brand');
  const syncLogo = () => {
    if (document.documentElement.classList.contains('entered')) brand.setAttribute('href', '#illustration');
    else brand.removeAttribute('href');
  };
  syncLogo();
  addEventListener('hashchange', () => {
    document.documentElement.classList.toggle('entered', !!(location.hash || location.search));
    syncLogo();
    goTo();
  });
  // A repeated click on the same link fires no hashchange, so scroll here.
  addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); goTo(); }
  });
  if (location.hash) addEventListener('load', goTo);
}

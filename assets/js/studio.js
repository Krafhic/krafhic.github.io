import {renderAlbum} from './album.js?v=4';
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

read('config/studio.json').then(s => {
  const labels = {open:'Open for commissions', limited:'Limited slots, longer wait', closed:'Busy: commissions are closed for now'};
  try { localStorage.setItem('krafhic-status', JSON.stringify({state:s.status, text:[labels[s.status], s.statusNote].filter(Boolean).join('. ')})); } catch {}
  document.querySelectorAll('.status').forEach(n => {
    n.dataset.state = s.status;
    n.textContent = [labels[s.status], s.statusNote].filter(Boolean).join('. ');
    n.hidden = !n.textContent;
  });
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

if ($('project-list')) Promise.all([read('config/projects.json'), read('config/studio.json').catch(() => ({}))]).then(([data, studio]) => {
  const box = $('project-list');
  const list = (Array.isArray(data) ? data : []).filter(p => p.published && p.id && p.title);
  const p = list.find(x => x.id === new URL(location.href).searchParams.get('p'));
  if (!p) {
    box.className = 'project-grid';
    box.replaceChildren(...list.map(x => {
      const a = el('a','project-card'); a.href = '?p=' + encodeURIComponent(x.id);
      if (x.cover) a.append(picture(x.cover, x.title));
      a.append(el('h2','',x.title), el('p','',String(x.year || '')));
      return a;
    }));
    if (!list.length) box.append(el('p','','New projects are on the way.'));
    return;
  }
  $('project-heading').hidden = true;
  document.title = p.title + ' — Krafhic';
  renderAlbum(box, p, studio.projectEmail || 'karome.project@gmail.com', picture);
}).catch(() => { $('project-list').textContent = 'Projects could not be loaded. Please try again later.'; });

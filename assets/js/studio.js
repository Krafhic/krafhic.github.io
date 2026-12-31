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
  box.className = 'project-story';
  const back = el('a','back-link','← All projects'); back.href = './';
  const head = el('header','story-head');
  head.append(el('h1','',p.title), el('p','',[p.client, p.year].filter(Boolean).join(', ')));
  const tools = (p.tools || []).filter(t => t.name);
  if (tools.length) {
    const ul = el('ul','tool-list'); ul.setAttribute('aria-label','Tools used');
    ul.append(...tools.map(t => {
      const li = el('li'); let icon;
      if (t.icon) icon = picture(t.icon, '');
      else { icon = el('span','',t.name.split(' ').map(w => w[0]).join('').slice(0,2)); icon.setAttribute('aria-hidden','true'); }
      icon.classList.add('tool-icon');
      li.append(icon, el('span','',t.name)); return li;
    }));
    head.append(ul);
  }
  for (const [key,label] of [['brief','Brief'],['concept','Concept'],['goal','Goal']])
    if (p[key]) head.append(el('h2','',label), el('p','',p[key]));
  const shots = el('div','story-shots');
  shots.append(...(p.images || []).filter(Boolean).map((src,i) => picture(src, p.title + ', image ' + (i+1))));
  const email = studio.projectEmail || 'karome.project@gmail.com';
  const hire = el('section','story-hire');
  const a = el('a','collection-link','Hire me for a project');
  a.href = 'mailto:' + email + '?subject=' + encodeURIComponent('Project inquiry: ' + p.title) + '&body=' + encodeURIComponent('Hi Kaka, I would like to discuss a project.\n\nWhat it is for:\nTimeline:\nBudget range:\n');
  hire.append(el('h2','','Have a bigger project in mind?'), a, el('p','',email));
  box.replaceChildren(back, head, shots, hire);
}).catch(() => { $('project-list').textContent = 'Projects could not be loaded. Please try again later.'; });

// Halaman album: hanya gambar, tombol samping (Hire, Share, Tools) dan tombol Hire mengambang.
const make = (tag, cls, attrs = {}) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
};
const icon = name => make('i', name, {'aria-hidden':'true'});

export function renderAlbum(box, p, email, picture) {
  document.body.classList.add('album-page');
  const mail = 'mailto:' + email + '?subject=' + encodeURIComponent('Project inquiry: ' + p.title);
  const title = make('h1', 'sr-only'); title.textContent = p.title;
  const shots = make('div', 'story-shots');
  shots.append(...(p.images || []).filter(Boolean).map((src, i) => picture(src, p.title + ', image ' + (i + 1))));

  const hire = make('a', 'rail-button rail-hire', {href:mail, 'aria-label':'Hire me by email', title:'Hire'});
  hire.append(icon('ri-mail-send-line'));
  const share = make('button', 'rail-button', {type:'button', 'aria-label':'Share this project', title:'Share'});
  share.append(icon('ri-share-forward-line'));
  const note = make('p', 'album-note', {role:'status'});
  share.onclick = async () => {
    try {
      if (navigator.share) return await navigator.share({title:p.title, url:location.href});
      await navigator.clipboard.writeText(location.href);
      note.textContent = 'Link copied';
    } catch (e) {
      if (e.name === 'AbortError') return;
      note.textContent = 'Copy the link from the address bar';
    }
    setTimeout(() => { note.textContent = ''; }, 2200);
  };

  const tools = make('div', 'rail-tools');
  const toolsButton = make('button', 'rail-button rail-info', {type:'button', 'aria-label':'Software used', 'aria-describedby':'tool-bubble'});
  toolsButton.append(icon('ri-tools-line'));
  const bubble = make('ul', 'tool-bubble', {id:'tool-bubble', role:'tooltip'});
  // Ikon diambil dari assets/img/tools/<nama-tool>.svg; kalau belum ada, tampil inisialnya.
  // Nama lama "Affinity Designer/Photo/Publisher" ditampilkan sebagai satu "Affinity".
  const names = [...new Set((p.tools || []).map(t => typeof t === 'string' ? t : t.name).filter(Boolean).map(n => /^affinity/i.test(n) ? 'Affinity' : n))];
  bubble.append(...names.map(toolName => {
    const li = make('li'), label = make('span');
    const initials = make('span', 'tool-mark', {'aria-hidden':'true'});
    initials.textContent = toolName.split(' ').map(w => w[0]).join('').slice(0, 2);
    const logo = make('img', 'tool-mark', {alt:''});
    logo.onerror = () => logo.replaceWith(initials);
    // Semua aplikasi Affinity memakai satu ikon yang sama.
    const slug = /^affinity/i.test(toolName) ? 'affinity' : toolName.toLowerCase().replace(/ /g, '-');
    logo.src = new URL('../img/tools/' + slug + '.svg', import.meta.url).href;
    label.textContent = toolName;
    li.append(logo, label); return li;
  }));
  tools.append(toolsButton, bubble);
  tools.hidden = !bubble.children.length;

  const rail = make('aside', 'album-rail', {'aria-label':'Project actions'});
  const items = make('div', 'rail-items');
  items.append(hire, share, tools);
  const toggle = make('button', 'rail-button rail-toggle', {type:'button', 'aria-label':'Project actions', 'aria-expanded':'false'});
  toggle.append(icon('ri-more-2-fill'));
  rail.append(items, toggle);

  const setOpen = open => {
    rail.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.firstChild.className = open ? 'ri-close-line' : 'ri-more-2-fill';
    if (!open) tools.classList.remove('show');
  };
  const touch = matchMedia('(hover: none)');
  toggle.onclick = () => setOpen(!rail.classList.contains('open'));
  // Di layar sentuh tidak ada kursor, jadi daftar software dibuka dengan tap.
  // Di desktop fokus dilepas agar gelembung tidak tertinggal setelah kursor pergi.
  toolsButton.onclick = e => { if (touch.matches) tools.classList.toggle('show'); else if (e.detail) toolsButton.blur(); };
  document.addEventListener('click', e => { if (!rail.contains(e.target)) { setOpen(false); tools.classList.remove('show'); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });

  const pill = make('a', 'hire-pill', {href:mail});
  pill.textContent = 'Start a Project';
  let timer;
  const wake = () => {
    pill.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (pill.matches(':hover, :focus-visible')) return wake();
      pill.classList.remove('show');
    }, 1600);
  };
  window.addEventListener('scroll', () => { if (touch.matches || pill.classList.contains('show')) wake(); }, {passive:true});
  window.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') wake(); }, {passive:true});
  pill.addEventListener('focus', wake);

  box.className = 'project-album';
  box.replaceChildren(title, shots, rail, pill, note);
}

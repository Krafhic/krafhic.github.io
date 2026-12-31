const base = new URL('../../', import.meta.url);
fetch(new URL('config/studio.json', base),{cache:'no-cache'}).then(r => r.ok ? r.json() : null).then(s => {
  if (!s) return;
  const labels = {open:'Open for commissions', limited:'Limited slots, longer wait', closed:'Busy: commissions are closed for now'};
  const status = document.querySelector('.header-status');
  if (!status || !labels[s.status]) return;
  status.dataset.state = s.status;
  status.textContent = [labels[s.status], s.statusNote].filter(Boolean).join('. ');
  try { localStorage.setItem('krafhic-status', JSON.stringify({state:s.status, text:status.textContent})); } catch {}
}).catch(() => {});

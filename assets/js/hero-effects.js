// Efek halaman pengenalan: putaran badge dan latar Vanta.js NET.
const still = matchMedia('(prefers-reduced-motion: reduce)');
const sequence = document.querySelector('.home-sequence');
const wipe = document.querySelector('.home-wipe');

// Badge ungu berputar 360° ke kiri lalu kembali ke kanan; teksnya tetap diam.
const badge = document.querySelector('.home-decoration');
let spin;
badge?.addEventListener('pointerenter', () => {
  if (still.matches || spin?.playState === 'running') return;
  spin = badge.animate(
    [{transform:'rotate(0deg)'}, {transform:'rotate(-360deg)', offset:.5}, {transform:'rotate(0deg)'}],
    {duration:2000, easing:'ease-in-out', pseudoElement:'::before'});
});

const load = src => new Promise((resolve, reject) => {
  const script = document.createElement('script');
  script.src = src; script.onload = resolve; script.onerror = reject;
  document.head.append(script);
});

// Vanta hanya untuk layar lebar: di HP membuat scroll berat, jadi library-nya pun tidak diunduh.
const wide = matchMedia('(min-width: 901px)');

if (sequence && wipe && !still.matches) {
  const layer = document.createElement('div');
  layer.className = 'home-net'; layer.setAttribute('aria-hidden', 'true'); layer.hidden = true;
  wipe.after(layer);
  let effect, ready = false, queued = false, loading = false;

  // Animasi hanya berjalan saat halaman pengenalan terlihat, supaya sampul tetap ringan.
  const update = () => {
    queued = false;
    const intro = parseFloat(sequence.style.getPropertyValue('--intro')) || 0;
    if (wide.matches && !loading) startLoading();
    const show = wide.matches && intro > .01 && sequence.getBoundingClientRect().bottom > 0;
    if (layer.hidden !== show) return;
    layer.hidden = !show;
    if (!show || !ready) return;
    if (effect) return effect.resize();
    try {
      effect = window.VANTA.NET({
        el: layer, mouseControls: true, touchControls: true, gyroControls: false,
        minHeight: 200, minWidth: 200, scale: 1, scaleMobile: 1,
        color: 0x6038a5, backgroundColor: 0xffbb33
      });
    } catch { layer.remove(); }
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => requestAnimationFrame(update)); } };

  const startLoading = () => {
  loading = true;
  load('https://cdnjs.cloudflare.com/ajax/libs/three.js/r134/three.min.js')
    .then(() => load('https://cdn.jsdelivr.net/npm/vanta@0.5.24/dist/vanta.net.min.js'))
    .then(() => { ready = true; layer.hidden = true; queue(); })
    .catch(() => layer.remove());
  };
  if (wide.matches) startLoading();
  window.addEventListener('scroll', queue, {passive:true});
  window.addEventListener('resize', queue);
}

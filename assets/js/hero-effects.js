// Efek halaman pengenalan: putaran badge.
const still = matchMedia('(prefers-reduced-motion: reduce)');

// Badge ungu berputar 360° ke kiri lalu kembali ke kanan; teksnya tetap diam.
const badge = document.querySelector('.home-decoration');
let spin;
badge?.addEventListener('pointerenter', () => {
  if (still.matches || spin?.playState === 'running') return;
  spin = badge.animate(
    [{transform:'rotate(0deg)'}, {transform:'rotate(-360deg)', offset:.5}, {transform:'rotate(0deg)'}],
    {duration:2000, easing:'ease-in-out', pseudoElement:'::before'});
});


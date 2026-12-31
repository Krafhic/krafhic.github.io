// Menu HP terbuka dan tertutup seperti air: satu gelombang yang dihitung tiap frame.
const panel = document.getElementById('nav-content');
const mobile = matchMedia('(max-width:760px)');
const still = matchMedia('(prefers-reduced-motion:reduce)');
let level = 0, frame = 0, open = false;

function draw(time) {
  const e = -(Math.cos(Math.PI * level) - 1) / 2;
  const height = panel.offsetHeight, amp = 22 * Math.sin(Math.PI * level);
  const points = ['0px -2px', '100% -2px'];
  for (let i = 32; i >= 0; i--) {
    const x = i / 32;
    const y = e * height + amp * (Math.sin(x * 7 + time / 190) + .35 * Math.sin(x * 13 - time / 260));
    points.push(`${(x * 100).toFixed(2)}% ${Math.max(0, y).toFixed(2)}px`);
  }
  panel.style.clipPath = `polygon(${points.join(',')})`;
}
function animate() {
  cancelAnimationFrame(frame);
  let last = performance.now();
  const step = now => {
    level = Math.min(1, Math.max(0, level + (open ? 1 : -1) * Math.min(now - last, 50) / 850));
    last = now;
    if (level === (open ? 1 : 0)) {
      panel.style.clipPath = '';
      panel.classList.remove('wave-closing');
      return;
    }
    draw(now);
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
}
if (panel) new MutationObserver(() => {
  const next = panel.classList.contains('nav-show');
  if (next === open) return;
  open = next;
  if (!mobile.matches || still.matches) { level = open ? 1 : 0; panel.style.clipPath = ''; panel.classList.remove('wave-closing'); return; }
  panel.classList.toggle('wave-closing', !open);
  if (open) { level = Math.max(level, .001); draw(performance.now()); }
  animate();
}).observe(panel, {attributes:true, attributeFilter:['class']});

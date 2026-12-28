// The cellar. The same page runs on both screens: a wide one gets the knight, an upright one gets the wall with the widgets.
// lamps: x, y and size of each lantern's glow. air: the box where dust floats (x, y, width, height) and how many specks.
const PARTS = {
  main: { size: [5120, 1440], lamps: [[1793, 313, 1500], [3337, 280, 1500], [2067, 440, 900], [3050, 440, 900]], air: [1500, 150, 2200, 1200, 70] },
  side: { size: [1080, 1920], lamps: [[813, 290, 1300]], air: [0, 0, 1080, 376, 12] }
};
let part = '', lamps = [], motes = [];

function fit() {
  const tall = innerHeight > innerWidth, name = tall ? 'side' : 'main', { size: [w, h] } = PARTS[name];
  document.body.classList.toggle('tall', tall);
  document.getElementById('side').style.transform = `scale(${Math.min(innerWidth / 1080, innerHeight / 1920)})`;

  const k = Math.max(innerWidth / w, innerHeight / h), world = document.getElementById('world').style;
  world.width = w + 'px'; world.height = h + 'px';
  world.transform = `translate(${(innerWidth - w * k) / 2}px, ${(innerHeight - h * k) / 2}px) scale(${k})`;
  if (name !== part) setPart(name);
  glass();
}

function setPart(name) {
  part = name;
  const { lamps: L, air: [x, y, w, h, n] } = PARTS[name], glow = document.getElementById('glow'), dust = document.getElementById('dust');
  document.getElementById('still').src = `scene/${name}.jpg`;
  glow.innerHTML = L.map(([x, y, r]) => `<i style="left:${x}px;top:${y}px;width:${r}px;height:${r}px"></i>`).join('');
  lamps = [...glow.children];
  dust.width = w / 2; dust.height = h / 2;
  Object.assign(dust.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  motes = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), z: Math.random(), a: Math.random() * 6.3, s: .5 + Math.random() }));
  step();
}

// Each lantern sways slowly to its own beat and dust drifts through the light. Ten small steps a second is plenty, and easy on the graphics card.
function step() {
  const s = performance.now() / 1000;
  lamps.forEach((l, i) => l.style.opacity = (.42 + .06 * Math.sin(s * .5 + i * 2.3) + .03 * Math.sin(s * .23 + i * 1.7)).toFixed(3));

  const c = document.getElementById('dust'), g = c.getContext('2d'), w = c.width, h = c.height;
  g.clearRect(0, 0, w, h);
  g.fillStyle = '#ffd9a0';
  for (const m of motes) {
    const x = (m.x + s * .0035 * m.s + .012 * Math.sin(s * .31 + m.a) + 1) % 1;
    const y = ((m.y + s * .0028 * (m.s - .8) + .012 * Math.sin(s * .23 + m.a * 2)) % 1 + 1) % 1;
    const edge = Math.min(1, Math.min(x, 1 - x, y, 1 - y) * 7);      // fades out before it reaches the edge of its box
    g.globalAlpha = Math.max(0, edge * (.10 + .42 * m.z) * (.65 + .35 * Math.sin(s * .9 * m.s + m.a)));
    g.beginPath(); g.arc(x * w, y * h, .5 + m.z * 1.1, 0, 7); g.fill();
  }
}

// Holds still when nobody can see it, or when the person has asked their computer for less movement.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
setInterval(() => { if (!document.hidden && !calm.matches) step() }, 100);

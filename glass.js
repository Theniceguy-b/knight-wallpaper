// The glass. A small picture as big as the panel tells the browser how far to look inward at each spot:
// nothing in the middle, most at the rim. That bends whatever is behind it, like the edge of a thick lens.
// Works in Chromium (Chrome, Edge, Wallpaper Engine). Other browsers show plain see-through panels.
const made = {};

function lens(w, h, id) {
  const small = 2, corner = Math.min(52, h / 2 - 4), rim = 46;
  const c = document.createElement('canvas');
  c.width = w / small; c.height = h / small;
  const x = c.getContext('2d'), map = x.createImageData(c.width, c.height);

  for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) {
    const px = i * small - w / 2, py = j * small - h / 2;
    const qx = Math.abs(px) - w / 2 + corner, qy = Math.abs(py) - h / 2 + corner;
    const l = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
    const depth = -(l + Math.min(Math.max(qx, qy), 0) - corner);      // how far inside the panel this spot is
    let nx, ny;
    if (qx > 0 && qy > 0) { nx = qx / l; ny = qy / l } else if (qx > qy) { nx = 1; ny = 0 } else { nx = 0; ny = 1 }
    const pull = Math.pow(Math.max(0, 1 - Math.max(depth, 0) / rim), 2.2), o = (j * c.width + i) * 4;
    map.data[o] = 128 - 127 * pull * nx * Math.sign(px);
    map.data[o + 1] = 128 - 127 * pull * ny * Math.sign(py);
    map.data[o + 2] = 128;
    map.data[o + 3] = 255;
  }
  x.putImageData(map, 0, 0);

  document.getElementById('lens').insertAdjacentHTML('beforeend', `
    <filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/>
      <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="s"/>
      <feDisplacementMap in="s" in2="m" scale="120" xChannelSelector="R" yChannelSelector="G"/>
    </filter>`);
}

function glass() {
  for (const e of document.querySelectorAll('.g')) {
    const w = e.offsetWidth, h = e.offsetHeight, id = `g${w}x${h}`;
    if (!w) continue;
    if (!made[id]) { made[id] = 1; lens(w, h, id) }
    e.style.backdropFilter = `url(#${id}) saturate(1.35) brightness(.68)`;
  }
}

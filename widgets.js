// The clock and the glass panels on the upright screen.
const $ = id => document.getElementById(id);
const esc = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const C = window.CONFIG || {};
const on = { clock24: !!C.clock24, sky: true, song: true, dates: true, rings: true, pc: true };      // switches, also in Wallpaper Engine's own menu
let weather = null, tune = null, pc = null, was = '';

function tick() {
  const d = new Date(), h = d.getHours(), m = String(d.getMinutes()).padStart(2, '0');
  $('clock').textContent = on.clock24 ? `${h}:${m}` : `${h % 12 || 12}:${m}`;
  $('date').textContent = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

const songPanel = () => !tune?.title ? '' : `
  <div class="g" id="song"><div class="row">
    ${tune.art ? `<img id="art" src="${esc(tune.art)}" alt="">` : ''}
    <div><div class="t" id="tune">${esc(tune.title)}</div><div class="dim s" id="by">${esc(tune.artist || '')}</div></div>
  </div></div>`;

function datePanel() {
  const next = (C.dates || []).map(d => ({ ...d, days: Math.ceil((new Date(d.on + 'T00:00') - Date.now()) / 864e5) })).filter(d => d.days >= 0).sort((a, b) => a.days - b.days)[0];
  if (!next) return '';
  return `<div class="g"><div class="row" style="align-items:flex-end">
    <div class="huge">${next.days || 'Today'}</div>
    <div class="t" style="padding-bottom:12px">${next.days ? `${next.days === 1 ? 'day' : 'days'} until ${esc(next.what)}` : esc(next.what)}</div>
  </div></div>`;
}

const ringPanel = r => {
  const left = Math.max(0, Math.min(100, Math.round(+r.left || 0)));
  return `<div class="g half"><div class="row">
    <svg class="ring" viewBox="0 0 150 150">
      <circle cx="75" cy="75" r="63" fill="none" stroke="currentColor" stroke-opacity=".16" stroke-width="15"/>
      <circle cx="75" cy="75" r="63" fill="none" stroke="${left > 15 ? 'currentColor' : '#ff9d6b'}" stroke-width="15" stroke-linecap="round" pathLength="100" stroke-dasharray="${left} 100" transform="rotate(-90 75 75)"/>
      <text x="75" y="87">${left}%</text>
    </svg>
    <div><div class="t">${esc(r.name)}</div><div class="s">${esc(r.note || '')}</div></div>
  </div></div>`;
};

function pcPanel() {
  if (!pc) return '';
  const cells = [
    pc.gpuTemp != null && [pc.gpuTemp + '°', 'graphics card', pc.gpuTemp > 82],
    pc.memFree != null && [pc.memFree + ' GB', 'memory free', pc.memFree < 3],
    pc.diskFree != null && [pc.diskFree + ' GB', 'disk free', pc.diskFree < 50]
  ].filter(Boolean);
  return !cells.length ? '' : `<div class="g"><div class="row apart">${cells.map(([n, t, warn]) =>
    `<div><div class="num${warn ? ' warn' : ''}">${esc(n)}</div><div class="s">${t}</div></div>`).join('')}</div></div>`;
}

function show() {
  $('sky').textContent = on.sky && weather ? weather : '';
  const html = (on.song ? songPanel() : '') + (on.dates ? datePanel() : '') + (on.rings ? (C.rings || []).map(ringPanel).join('') : '') + (on.pc ? pcPanel() : '');
  if (html === was) return;      // nothing changed, so nothing is drawn again
  was = html;
  $('grid').innerHTML = html;
  glass();
}

// Weather comes from open-meteo.com, which needs no key, and only if config.js says where.
const KIND = c => c < 2 ? 'clear' : c < 4 ? 'cloudy' : c < 50 ? 'fog' : c < 70 || (c >= 80 && c < 85) ? 'rain' : c < 90 ? 'snow' : 'storms';
async function askWeather() {
  if (!C.weather) return;
  try {
    const q = `latitude=${+C.weather.lat}&longitude=${+C.weather.lon}&current=temperature_2m,weather_code&daily=temperature_2m_min&forecast_days=1&timezone=auto${C.fahrenheit ? '&temperature_unit=fahrenheit' : ''}`;
    const r = await fetch('https://api.open-meteo.com/v1/forecast?' + q);
    if (!r.ok) return;
    const j = await r.json();
    weather = `${Math.round(j.current.temperature_2m)}° and ${KIND(j.current.weather_code)}, low ${Math.round(j.daily.temperature_2m_min[0])}°`;
    show();
  } catch { /* no internet: the last weather stays */ }
}

// This computer's numbers come from pc.js, a small file that pc-numbers.mjs writes. Without it that panel just isn't there.
window.pcNumbers = d => { pc = d && Date.now() - d.at < 10 * 6e4 ? d : null; show() };
function askPc() {
  const s = document.createElement('script');
  s.src = 'pc.js?' + Date.now();
  s.onload = () => s.remove();
  s.onerror = () => { s.remove(); pc = null; show() };
  document.body.append(s);
}

// Wallpaper Engine tells the page what is playing, and passes on the switches from its own menu.
if (window.wallpaperRegisterMediaPropertiesListener) {
  wallpaperRegisterMediaPropertiesListener(e => { tune = { ...tune, title: e.title, artist: e.artist }; show() });
  wallpaperRegisterMediaThumbnailListener(e => { tune = { ...tune, art: e.thumbnail }; show() });
}
window.wallpaperPropertyListener = {
  applyUserProperties(p) { for (const k in on) if (p[k]) on[k] = p[k].value; tick(); show() }
};

show(); fit(); tick();
addEventListener('resize', fit);
setInterval(tick, 1000);
setInterval(show, 60000);
askWeather(); setInterval(askWeather, 15 * 60000);
askPc(); setInterval(askPc, 60000);

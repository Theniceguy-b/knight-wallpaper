// Writes pc.js once a minute: free memory, free disk space and the graphics card's temperature (NVIDIA only).
//   node pc-numbers.mjs          keeps going until you close it
//   node pc-numbers.mjs --once   writes it one time
// The numbers go into that one file next to the wallpaper. Nothing is sent anywhere.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), GB = 1024 ** 3;

const gpuTemp = () => new Promise(done =>
  execFile('nvidia-smi', ['--query-gpu=temperature.gpu', '--format=csv,noheader,nounits'], { timeout: 8000, windowsHide: true },
    (err, out) => { const n = parseInt(out, 10); done(err || Number.isNaN(n) ? null : n) }));

async function write() {
  const disk = fs.statfsSync(here);      // the disk this folder is on
  const d = { at: Date.now(), memFree: Math.round(os.freemem() / GB), diskFree: Math.round(disk.bavail * disk.bsize / GB), gpuTemp: await gpuTemp() };
  fs.writeFileSync(path.join(here, 'pc.js'), `pcNumbers(${JSON.stringify(d)})\n`);
}

await write();
if (!process.argv.includes('--once')) setInterval(() => write().catch(e => console.error(e.message)), 60000);

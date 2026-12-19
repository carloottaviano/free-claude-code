// node render.js stills t1 t2 ...   |   node render.js video out.mp4
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path');
(async () => {
  const [mode, ...args] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve('index.html')); await p.evaluate(() => window.READY);
  if (mode === 'stills') {
    for (const t of args) { await p.evaluate(t => window.render(+t), t); await p.screenshot({ path: `out/t_${t}.jpg`, type: 'jpeg', quality: 85 }); }
  } else {
    const fps = 30, n = Math.round(await p.evaluate(() => window.DUR) * fps), f0 = args[1] ? Math.round(+args[1] * fps) : 0, f1 = args[2] ? Math.round(+args[2] * fps) : n;
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', args[0]], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = f0; i < f1; i++) { await p.evaluate(t => window.render(t), i / fps); const buf = await p.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  console.log('errors', errs); await b.close();
})();

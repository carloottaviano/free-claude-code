const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.resolve('index.html')); await p.evaluate(() => window.READY);
  await p.evaluate(() => { window.NOCAP = true; render(19.9);
    g.fillStyle = 'rgba(248,242,231,.9)'; g.fillRect(70, 200, 940, 260);
    text('Añjana', CX, 330, 150, { italic: true, weight: 600, color: KOHL }); text('IL NOME DI UN GESTO ANTICO', CX, 410, 26, { font: 'Lato', weight: 700, color: GL, track: 6 });
    text('ANJANA · BUONE FESTE', CX, 1720, 30, { font: 'Lato', weight: 700, color: BROWN, track: 8 }); });
  await p.screenshot({ path: 'copertina.jpg', type: 'jpeg', quality: 92 }); await b.close();
})();

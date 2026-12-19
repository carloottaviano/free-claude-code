const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.resolve('index.html')); await p.evaluate(() => window.READY);
  await p.evaluate(() => { window.NOCAP = true; render(25.6);
    text('Il tratto', CX, 250, 110, { italic: true, weight: 600, color: DARK }); text('delle feste', CX, 360, 96, { italic: true, weight: 500, color: GL });
    text('ANJANA · BUONE FESTE', CX, 1700, 30, { font: 'Lato', weight: 700, color: BROWN, track: 8 }); });
  await p.screenshot({ path: 'copertina.jpg', type: 'jpeg', quality: 92 }); await b.close();
})();

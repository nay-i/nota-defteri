// Duman testi: derlenen sayfayı Chromium'da açar, temel işlevleri dener.
// Kullanım:  NODE_PATH=$(npm root -g) node tests/smoke.js        (önce: python3 build.py)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const page_url = 'file://' + path.join(root, 'dist', 'index.html');
const state = fs.readFileSync(path.join(__dirname, 'ornek_durum_istigfar.json'), 'utf8'); // anlık durum kaydı (nd-state-v2 içindeki s)
let fail = 0; const ok = (c, m) => { console.log((c ? 'TAMAM  ' : 'HATA   ') + m); if (!c) fail++; };
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 412, height: 860 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(s => localStorage.setItem('nd-state-v2', JSON.stringify({ s, t: Date.now() })), state);
  await p.goto(page_url + '#yazim'); await p.waitForTimeout(1200);
  ok(errs.length === 0, 'sayfa hatasız açıldı' + (errs.length ? ': ' + errs[0] : ''));
  const surum = await p.evaluate(() => window.ND_SURUM); ok(!!surum, 'sürüm: ' + surum);
  ok(await p.evaluate(() => { const e = document.getElementById('ed'); return !!e && e.querySelectorAll('ellipse,path').length > 50; }), 'nota yazımı çizildi (İstiğfar örneği)');
  for (const v of ['kutuphane', 'makam', 'usul', 'dersler', 'akort', 'egzersiz']) {
    await p.evaluate(h => { location.hash = h; }, v); await p.waitForTimeout(250);
    ok(await p.evaluate(h => { const s = document.getElementById('v-' + h); return !!s && getComputedStyle(s).display !== 'none'; }, v), 'görünüm açılıyor: ' + v);
  }
  await p.evaluate(() => { location.hash = 'yazim'; }); await p.waitForTimeout(250);
  ok(errs.length === 0, 'görünümler arasında gezerken hata yok' + (errs.length ? ': ' + errs[0] : ''));
  await b.close();
  console.log(fail ? '\n' + fail + ' HATA' : '\nTüm denemeler geçti'); process.exit(fail ? 1 : 0);
})();

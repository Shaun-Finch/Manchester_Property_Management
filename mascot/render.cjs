// Render Gizmo to img/gizmo-cleaner.webp.
// Run from the repo root:  node mascot/render.cjs [camera angle, default 0.3]
// Needs Node and Playwright with Chromium (npm i playwright && npx playwright install chromium).
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!file.startsWith(root) || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}).listen(0, async () => {
  const ang = process.argv[2] || '0.3';
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 900, height: 1100 } });
  page.on('pageerror', e => console.error(e.message));
  await page.goto(`http://localhost:${server.address().port}/mascot/render.html?ang=${ang}`);
  await page.waitForFunction(() => window.__webp, null, { timeout: 180000 });
  const [data, size] = await page.evaluate(() => [window.__webp, window.__size]);
  const out = path.join(root, 'img', 'gizmo-cleaner.webp');
  fs.writeFileSync(out, Buffer.from(data.split(',')[1], 'base64'));
  console.log(`Saved ${out} (${size[0]} x ${size[1]}). Update width and height on the hero image in index.html if they changed.`);
  await browser.close(); server.close();
});

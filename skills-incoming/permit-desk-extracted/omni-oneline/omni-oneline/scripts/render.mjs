// Render a generated one-line SVG to 2x PNG and true-Letter PDF.
// Usage: node render.mjs in.svg out.png out.pdf
// Needs playwright with chromium. If unavailable: deliver the SVG instead.
// If playwright's bundled chromium build id does not match the one on disk, set
// PW_CHROMIUM_EXE to the chrome binary path and it launches that instead.
import { chromium } from 'playwright';
import { readFileSync } from 'fs';

const [svgPath, pngPath, pdfPath] = process.argv.slice(2);
const svg = readFileSync(svgPath, 'utf8');
const W = parseInt(svg.match(/width="(\d+)"/)[1]);
const H = parseInt(svg.match(/height="(\d+)"/)[1]);

const exe = process.env.PW_CHROMIUM_EXE || '';
const b = await chromium.launch(exe ? { executablePath: exe } : {});
const p = await b.newPage({ deviceScaleFactor: 2 });
await p.setViewportSize({ width: Math.round(W / 2), height: Math.round(H / 2) });
await p.setContent(`<body style="margin:0">${svg.replace(`width="${W}" height="${H}"`, `width="${Math.round(W / 2)}" height="${Math.round(H / 2)}"`)}</body>`);
if (pngPath) await p.screenshot({ path: pngPath, fullPage: true });
if (pdfPath) {
  const scale = Math.min(816 / W, 1056 / H);  // fit US Letter at 96 dpi
  await p.setContent(`<body style="margin:0">${svg.replace(`width="${W}" height="${H}"`, `width="${Math.floor(W * scale)}" height="${Math.floor(H * scale)}"`)}</body>`);
  await p.pdf({ path: pdfPath, format: 'Letter', printBackground: true, margin: { top: 0, bottom: 0, left: 0, right: 0 } });
}
await b.close();
console.log('rendered', pngPath || '', pdfPath || '');

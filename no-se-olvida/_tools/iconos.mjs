// Dibuja img/icono-192.png e icono-512.png. node no-se-olvida/_tools/iconos.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const svg = fs.readFileSync(new URL('../img/icono.svg', import.meta.url), 'utf8');
const n = await chromium.launch();
for (const t of [192, 512]) {
  const p = await n.newPage({ viewport: { width: t, height: t } });
  await p.setContent(`<style>*{margin:0}body{background:#1d2c8f;display:grid;place-items:center;height:100vh}svg{width:80%;height:80%}</style>${svg}`);
  await p.screenshot({ path: new URL(`../img/icono-${t}.png`, import.meta.url).pathname });
}
await n.close();

// captures the real mobile site: page without fixed bars, and one normal viewport for the bars
import { launchChrome } from './_cdp.mjs'; import fs from 'node:fs';
const br = await launchChrome({ args: [] }), w = ms => new Promise(r => setTimeout(r, ms)), p = await br.newPage({ width: 390, height: 808, scale: 3 });
await p.goto('http://127.0.0.1:8123/'); await p.eval(`document.querySelectorAll('img').forEach(i=>i.loading='eager')`); await w(1500);
const cap = async (n, h) => fs.writeFileSync(`assets/${n}.png`, Buffer.from((await p.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: h > 808, clip: { x: 0, y: 0, width: 390, height: h, scale: 1 } })).data, 'base64'));
await cap('top', 808); console.log(await p.eval(`JSON.stringify([...document.querySelectorAll('*')].filter(e=>/fixed|sticky/.test(getComputedStyle(e).position)).map(e=>[e.tagName,getComputedStyle(e).position,e.getBoundingClientRect().top,e.getBoundingClientRect().height]))`), await p.eval(`JSON.stringify([...document.querySelectorAll('a')].filter(a=>/Tur 360/.test(a.textContent)).map(a=>{const b=a.getBoundingClientRect();return [b.x,b.y,b.width,b.height]}))`));
await p.eval(`document.querySelectorAll('*').forEach(e=>{if(getComputedStyle(e).position=='fixed')e.style.display='none'})`); await w(300); await cap('page', 1500); await br.close(); process.exit(0);

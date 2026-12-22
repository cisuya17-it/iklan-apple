// node render.mjs still 1.2,3 | video out.mp4 [audio.wav] ; env W, N, FROM, TO, CHROME_PATH
import { launchChrome } from './_cdp.mjs'; import fs from 'node:fs'; import { spawn } from 'node:child_process'; import { pathToFileURL } from 'node:url';
const [mode, a, audio] = process.argv.slice(2), W = +(process.env.W || 1920), N = +(process.env.N || 32);
const br = await launchChrome({ args: ['--allow-file-access-from-files', '--use-angle=d3d11', '--force_high_performance_gpu'] }), pg = await br.newPage({ width: 1920, height: 1080 });
for (const e of ['Runtime.exceptionThrown', 'Runtime.consoleAPICalled']) pg.on(e, p => console.error(p.exceptionDetails?.exception?.description || p.args?.map(x => x.value ?? x.description).join(' ')));
await pg.send('Runtime.enable'); await pg.goto(pathToFileURL('index.html').href + `?w=${W}&n=${N}`);
for (let i = 0; i < 400 && !await pg.eval('!!window.__ok'); i++) await new Promise(r => setTimeout(r, 200));
console.error(await pg.eval('window.__gpu'));
fs.writeFileSync('events.json', await pg.eval('JSON.stringify(window.__events)'));
const shot = async t => Buffer.from((await pg.eval(`window.__jpg(${t})`, { timeout: 120000 })).split(',')[1], 'base64');
if (mode == 'still') { fs.mkdirSync('stills', { recursive: true }); for (const t of a.split(',')) { const s = Date.now(); fs.writeFileSync(`stills/${(+t).toFixed(2).padStart(5, '0')}.jpg`, await shot(+t)); console.error(t, Date.now() - s, 'ms'); } }
else { const D = await pg.eval('window.__duration'), f0 = Math.round((process.env.FROM || 0) * 30), f1 = Math.round((process.env.TO || D) * 30);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', ...(audio ? ['-i', audio] : []), '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', ...(audio ? ['-c:a', 'aac', '-b:a', '256k'] : []), a], { stdio: ['pipe', 'inherit', 'inherit'] });
  const s = Date.now(); for (let f = f0; f < f1; f++) { if (!ff.stdin.write(await shot(f / 30))) await new Promise(r => ff.stdin.once('drain', r)); if (f % 60 == 0) console.error(f, ((Date.now() - s) / 1000).toFixed(0) + 's'); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); fs.writeFileSync(a + '.events.json', await pg.eval('JSON.stringify(window.__events)')); }
await br.close(); process.exit(0);

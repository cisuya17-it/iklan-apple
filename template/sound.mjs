// All sound is synthesised here from events.json, so every hit sits on its picture event.
import fs from 'node:fs';
const SR = 48000, D = 70, n = Math.round(D * SR), L = new Float32Array(n), Rr = new Float32Array(n), WL = new Float32Array(n), WR = new Float32Array(n);
const ev = JSON.parse(fs.readFileSync('events.json')); let seed = 7; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296), TAU = Math.PI * 2;
const put = (t, dur, f, { g = 1, pan = 0, wet = .15 } = {}) => { const a = Math.round(t * SR), m = Math.round(dur * SR), l = Math.cos((pan + 1) * Math.PI / 4) * g, r = Math.sin((pan + 1) * Math.PI / 4) * g; for (let i = 0; i < m; i++) { const k = a + i; if (k < 0 || k >= n) continue; const v = f(i / SR, i / m); L[k] += v * l; Rr[k] += v * r; WL[k] += v * l * wet; WR[k] += v * r * wet; } };
const hz = m => 440 * 2 ** ((m - 69) / 12);
const noise = (fc, q = 1) => { let lo = 0, b = 0; return (f = fc) => { const w = 2 * Math.sin(Math.PI * Math.min(f, 7500) / SR); const h = rnd() * 2 - 1 - lo - q * b; b += w * h; lo += w * b; return [lo, b]; }; };
// struck clay/wood bar: marimba partials plus a click
const bar = (t, m, g, o = {}) => { const f = hz(m), c = noise(3200, .6), dk = o.dk || 7, p = rnd() * .2; put(t, o.len || .9, x => { const at = Math.min(1, x * 1500); return at * (Math.sin(TAU * f * x + p) * Math.exp(-x * dk) + .38 * Math.sin(TAU * f * 3.93 * x) * Math.exp(-x * dk * 3.4) + .16 * Math.sin(TAU * f * 9.2 * x) * Math.exp(-x * 60) + c()[1] * .5 * Math.exp(-x * 190)); }, { g, pan: o.pan || 0, wet: o.wet ?? .28 }); };
const thud = (t, g, f0 = 95, f1 = 42, dk = 9) => put(t, .9, x => Math.sin(TAU * (f1 * x + (f0 - f1) / 26 * (1 - Math.exp(-26 * x)))) * Math.exp(-x * dk) * Math.min(1, x * 700), { g, wet: .1 });
const whoosh = (t, d, g, f0, f1, pk = .6, pan = [0, 0]) => { const a = noise(500, .7); put(t, d, (x, u) => { const e = u < pk ? (u / pk) ** 2.2 : ((1 - u) / (1 - pk)) ** 1.6; return a(f0 * (f1 / f0) ** u)[1] * e; }, { g, wet: .3, pan: pan[0] }); };
const PENT = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86, 88];

const at = k => ev.filter(e => e.type == k), T1e = at('lock')[0].t;
const pad = (t, d, ms, g, a = .4, br = 1) => ms.forEach((m, i) => [-.06, .07].forEach((dt, j) => put(t, d, (x, u) => { let v = 0; for (let h = 1; h < 6; h++) v += Math.sin(TAU * hz(m + dt) * h * x + i + j) / h ** (2.3 - br * u * .8); return v * Math.min(1, x / a, (d - x) / .35); }, { g: g / ms.length, pan: j ? .6 : -.6, wet: .5 })));
const clickN = (t, fc, g, dk, pan = 0) => { const c = noise(fc, .5); put(t, .09, x => c()[1] * Math.exp(-x * dk), { g, pan, wet: .15 }); };

const one = k => at(k)[0].t, tw = one('wake'), taps = at('tap').map(e => e.t), cuts = at('cut').map(e => e.t), tv = one('vip'), tf = one('fold'), objs = at('obj').map(e => e.t);
// felt piano: soft hammer, few partials, long release
const key = (t, m, g, o = {}) => put(t, o.len || 3, x => { const f = hz(m); let v = 0; for (let h = 1; h < 7; h++) v += Math.sin(TAU * f * h * (1 + .0004 * h * h) * x) * Math.exp(-x * (1.1 + h * .9)) / h ** 1.7; return v * Math.min(1, x * 260); }, { g, pan: o.pan || 0, wet: .55 });

// one harmony per place; piano figures sit on a 0.5 s grid counted from each picture change
const CH = { D: [38, 50, 57, 62, 66], G: [43, 50, 59, 62, 66], A: [45, 52, 57, 61, 64], Bm: [47, 54, 59, 62, 66], Em: [40, 52, 55, 59, 66] };
const fig = (a, b, chs, g, oct = 12, step = .5) => { let n = 0; for (let t = a; t < b - .15; t += step, n++) { const c = CH[chs[Math.floor(n / 4) % chs.length]], m = c[[1, 3, 4, 2][n % 4]] + oct; key(t, m, g * (n % 4 ? .8 : 1), { pan: n % 2 ? .3 : -.3, len: 2.4 }); } };
const beds = (a, b, chs, g) => { let i = 0; for (let t = a; t < b - .05; t += 2, i++) pad(t, Math.min(2.35, b - t + .1), CH[chs[i % chs.length]], g, .18, .9); };
const pulse = (a, b, g) => { let n = 0; for (let t = a; t < b - .1; t += .5, n++) { thud(t, n % 2 ? g * .45 : g, 95, 44, 13); clickN(t + .25, 7000, g * .13, 90, .25); } };
// typing: a soft fingertip on glass, round and low, no noise click; one quiet breath when a line is cleared
at('key').forEach((e, i) => { const f = 300 * (.96 + .08 * rnd()); put(e.t, .09, x => (Math.sin(TAU * f * x) + .25 * Math.sin(TAU * f * 2.1 * x) * Math.exp(-x * 60)) * Math.exp(-x * 62) * Math.min(1, x * 320), { g: .075, wet: .06 }); });
at('hapus').forEach(e => whoosh(e.t - .04, .3, .035, 900, 400, .4));
whoosh(5.9, 1.2, .3, 220, 2200, .5); thud(6.75, .3, 90, 40, 5);
beds(tw, taps[0], ['D', 'G', 'D'], .15); fig(tw + .3, taps[0] - .3, ['D', 'G'], .13); for (let k = 0; k < 9; k++) clickN(7.0 + k * k * .03 + k * .03, 4200, .045, 200, .1);
for (const t of taps) { clickN(t, 2600, .4, 170); thud(t, .22, 210, 90, 24); key(t + .02, 81, .13); } whoosh(taps[0] + .15, 1.5, .3, 180, 2600, .55);
beds(13.6, cuts[0], ['G', 'D'], .18); fig(14, cuts[0], ['G', 'D'], .16); pulse(14, cuts[0], .16); thud(cuts[0], .4, 90, 38, 4); beds(cuts[0], cuts[1], ['Bm', 'G'], .18); fig(cuts[0], cuts[1], ['Bm', 'G'], .16); pulse(cuts[0] + .5, cuts[1], .2); thud(cuts[1], .45, 90, 38, 4); beds(cuts[1], 27, ['D', 'A', 'G'], .19); fig(cuts[1], 27, ['D', 'A', 'G'], .17); pulse(cuts[1] + .5, 27, .22);
whoosh(26.95, 1.2, .26, 300, 2200, .5); [27.5, 28.2, 28.7].forEach((t, i) => { whoosh(t - .3, .8, .12, 600, 2600, .6, [[0, -.7, .7][i], 0]); thud(t + .6, .16, 150, 65, 16); key(t + .6, [74, 78, 81][i], .15, { pan: [0, -.4, .4][i] }); }); beds(27.2, tv, ['G', 'A', 'Bm'], .16); fig(29.8, tv, ['A', 'Bm'], .13); pulse(29.3, tv, .16);
whoosh(tv, 1.3, .3, 200, 2600, .6); thud(tv + 1.3, .3, 90, 40, 5); beds(tv + 1.2, cuts[2], ['Em', 'A'], .19); fig(tv + 1.3, cuts[2], ['Em', 'A'], .16); pulse(tv + 1.5, cuts[2], .2);
thud(cuts[2], .5, 90, 36, 3.6); beds(cuts[2], cuts[3], ['G', 'D', 'Em', 'A'], .15); pulse(cuts[2] + .5, cuts[3], .2); objs.forEach((t, i) => { key(t + .15, [74, 78, 79, 81][i], .19); key(t + .2, [66, 69, 71, 73][i], .13); });
objs.forEach((t, i) => { clickN(t, 3000, .3, 170); bar(t + .12, [81, 83, 86, 88][i], .13, { wet: .5 }); });
thud(cuts[3], .34, 80, 38, 4); beds(cuts[3], tf, ['D', 'G', 'A', 'D'], .16); fig(cuts[3] + .2, tf, ['D', 'G', 'A', 'D'], .15); pulse(taps[1] + .3, tf, .2); [cuts[3] + 1.3, cuts[3] + 1.42].forEach(t => clickN(t, 3000, .16, 170)); for (let k = 0; k < 8; k++) clickN(taps[1] + .8 + k * .22, 4200, .04, 200, .1);
whoosh(tf + .1, T1e - tf - .2, .32, 2600, 240, .8); { const ld = one('land'); whoosh(cuts[4] + .85, .6, .14, 500, 2600, .6); whoosh(ld - .7, .75, .24, 2400, 400, .8); bar(ld, 86, .2, { wet: .5 }); bar(ld + .12, 90, .15, { wet: .5 }); thud(ld, .2, 170, 80, 18); whoosh(taps[3] + .05, .7, .24, 300, 2600, .6); thud(cuts[4], .28, 90, 38, 5); thud(cuts[5], .4, 90, 38, 4); } thud(T1e, .6, 90, 36.7, 3); [38, 50, 57, 62, 66, 69, 74].forEach((m, i) => key(T1e + i * .012, m, .15, { len: 4, pan: (i - 3) / 5 })); pad(T1e, D - T1e - .02, [50, 57, 62, 66], .18, .05, 0); [[.7, 78], [1.5, 76], [2.35, 81], [3.0, 86]].forEach(([d, m]) => key(T1e + d, m, .12, { len: D - .05 - T1e - d }));
// small plate: combs into allpasses
const rev = (inp, ofs) => { const out = new Float32Array(n); for (const [d, g] of [[1557, .8], [1617, .79], [1491, .81], [1422, .82], [1277, .83], [1356, .82]]) { const b = new Float32Array(d + ofs); let p = 0, lp = 0; for (let i = 0; i < n; i++) { const y = b[p]; lp = y * .72 + lp * .28; b[p] = inp[i] + lp * g; p = (p + 1) % b.length; out[i] += y * .2; } } for (const d of [225, 556, 441]) { const b = new Float32Array(d + ofs); let p = 0; for (let i = 0; i < n; i++) { const y = b[p], x = out[i]; b[p] = x + y * .5; out[i] = y - x * .5; p = (p + 1) % b.length; } } return out; };
const a = rev(WL, 0), b = rev(WR, 23);
// hard acoustic cut into both terminal seams: silence is part of the edit
const gate = t => t > T1e - .07 && t < T1e ? 0 : 1;
const buf = Buffer.alloc(44 + n * 4); buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 4, 40);
let sm = 1; for (let i = 0; i < n; i++) { sm += (gate(i / SR) - sm) * .01; const tail = 1; const f = (d, w) => Math.max(-32767, Math.min(32767, Math.tanh((d + w * tail) * sm * 1.35) * 30000)); buf.writeInt16LE(f(L[i], a[i]) | 0, 44 + i * 4); buf.writeInt16LE(f(Rr[i], b[i]) | 0, 46 + i * 4); }
fs.writeFileSync('audio/raw.wav', buf);

#!/usr/bin/env node
/* verify.cjs – kontrollerar Ekvationsvågen före publicering. Kör: node verify.cjs */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const PUB = path.join(__dirname, 'public');
const D = require('./public/data.js');
let fel = 0;
const ok = (t) => console.log('  ok   ' + t);
const bad = (t) => { fel++; console.log('  FEL  ' + t); };

console.log('Filer');
['index.html', 'styles.css', 'app.js', 'data.js', 'favicon.svg', 'favicon-48.png',
 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png',
 'site.webmanifest', 'ljud/lines.js', 'ljud/rosten.js'].forEach((f) => {
  fs.existsSync(path.join(PUB, f)) ? ok(f) : bad('saknas: ' + f);
});

console.log('Talsyntes');
const text = ['index.html', 'app.js', 'data.js', 'styles.css']
  .map((f) => fs.readFileSync(path.join(PUB, f), 'utf8')).join('\n');
/speechSynthesis/.test(text) ? bad('speechSynthesis finns i koden') : ok('ingen speechSynthesis');

console.log('Uppgifterna');
let steg = [];
D.nivaer.forEach((n, ni) => n.uppgifter.forEach((u, ui) => {
  let s = JSON.parse(JSON.stringify(u.st)), k = 0;
  while (!D.klart(s) && k < 8) {
    const r = D.ratt(s);
    const ks = D.kort(s);
    const et = ks.map(D.etikett);
    if (!et.includes(D.etikett(r))) bad(`nivå ${ni + 1} uppgift ${ui + 1}: rätt kort saknas`);
    if (new Set(et).size !== et.length) bad(`nivå ${ni + 1} uppgift ${ui + 1}: dubbelt kort`);
    if (ks.length !== 4) bad(`nivå ${ni + 1} uppgift ${ui + 1}: ${ks.length} kort`);
    ks.forEach((op) => { if (!D.giltig(s, op)) bad(`nivå ${ni + 1} uppgift ${ui + 1}: ogiltigt kort ${D.etikett(op)}`); });
    s = D.ny(s, r); k++;
  }
  if (!D.klart(s)) bad(`nivå ${ni + 1} uppgift ${ui + 1}: olösbar`);
  if (s.d !== u.svar) bad(`nivå ${ni + 1} uppgift ${ui + 1}: svar ${s.d} ≠ ${u.svar}`);
  steg.push(k);
}));
if (D.nivaer.reduce((a, n) => a + n.uppgifter.length, 0) !== D.ANTAL) bad('ANTAL stämmer inte');
ok(`${D.ANTAL} uppgifter, ${D.nivaer.length} nivåer, steg: ${steg.join(',')}`);

console.log('Rösten');
const ROST = {};
new Function('window', fs.readFileSync(path.join(PUB, 'ljud/lines.js'), 'utf8'))({ __ROST: ROST });
const R = (function () { const w = {}; new Function('window', fs.readFileSync(path.join(PUB, 'ljud/lines.js'), 'utf8'))(w); return w.__ROST || {}; })();
const behov = Object.values(D.FRASER);
D.nivaer.forEach((n) => {
  behov.push(n.intro, n.fel1);
  n.uppgifter.forEach((u) => {
    behov.push(u.bra);
    let s = JSON.parse(JSON.stringify(u.st));
    for (let i = 0; i < 8 && !D.klart(s); i++) { behov.push(D.mening(s)); s = D.ny(s, D.ratt(s)); }
  });
});
const unika = [...new Set(behov.filter(Boolean))];
const utan = unika.filter((t) => !R[t]);
utan.length ? utan.forEach((t) => bad('saknar mp3: ' + t)) : ok(`${unika.length} repliker, alla har mp3`);
const mp3 = fs.readdirSync(path.join(PUB, 'ljud')).filter((f) => f.endsWith('.mp3'));
const tomma = mp3.filter((f) => fs.statSync(path.join(PUB, 'ljud', f)).size < 400);
tomma.length ? bad('tomma mp3: ' + tomma.join(', ')) : ok(`${mp3.length} mp3-filer, alla över 400 byte`);
Object.keys(R).forEach((t) => { if (!fs.existsSync(path.join(PUB, 'ljud', R[t] + '.mp3'))) bad('lines.js pekar på saknad fil: ' + t); });

console.log('Ikoner');
['icon-512.png', 'icon-maskable-512.png'].forEach((f) => {
  const b = fs.readFileSync(path.join(PUB, f));
  const w = b.readUInt32BE(16), h = b.readUInt32BE(20);
  w === 512 && h === 512 ? ok(f + ' 512×512') : bad(`${f} är ${w}×${h}`);
});

console.log(fel ? `\n${fel} FEL` : '\nAllt grönt.');
process.exit(fel ? 1 : 0);

'use strict';
// Ekvationsvågen – the content: five stations and a quiz on linear equations (åk 7–9).
// core.js (stations, stars, sound, quiz, result) is Skolappar's engine and stays as it is.

// ---------- numbers and equations ----------
const MINUS = '−';
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const z = (v) => (Math.abs(v) < 1e-9 ? 0 : Math.round(v * 1e6) / 1e6);
const nf = (n) => (Math.round(Math.abs(n) * 100) / 100).toLocaleString('sv-SE', { maximumFractionDigits: 2 });
const sn = (n) => (n < 0 ? MINUS + nf(n) : nf(n));                 // a signed number with a real minus sign
const par = (n) => (n < 0 ? `(${sn(n)})` : nf(n));
const coefAbs = (n) => (Math.abs(n) === 1 ? '' : nf(n)) + 'x';
const coef = (n) => (n < 0 ? MINUS : '') + coefAbs(n);
// one side of a·x + b
function side(a, b) {
  let s = a ? coef(a) : '';
  if (b) s = s ? `${s} ${b > 0 ? '+' : MINUS} ${nf(b)}` : sn(b);
  return s || '0';
}
// an equation a·x + b = c·x + d is kept as [a, b, c, d]
const eqs = (s) => `${side(s[0], s[1])} = ${side(s[2], s[3])}`;
const eqh = (t) => t.replace(/(^|[^A-Za-zÅÄÖåäö])x(?![A-Za-zÅÄÖåäö])/g, '$1<i>x</i>');   // x alone, not inside a word
const xval = (s) => z((s[3] - s[1]) / (s[0] - s[2]));
const isDone = (s) => (s[0] === 1 && s[1] === 0 && s[2] === 0) || (s[2] === 1 && s[3] === 0 && s[0] === 0);
// an operation done on both sides: t 'x' adds k·x, 'c' adds k, 'd' divides by k, 'm' multiplies by k
const apply = (s, o) => (o.t === 'x' ? [s[0] + o.k, s[1], s[2] + o.k, s[3]] : o.t === 'c' ? [s[0], s[1] + o.k, s[2], s[3] + o.k]
  : o.t === 'd' ? s.map((v) => z(v / o.k)) : s.map((v) => z(v * o.k)));
const opLabel = (o) => (o.t === 'x' ? `${o.k < 0 ? MINUS : '+'} ${coefAbs(o.k)}` : o.t === 'c' ? `${o.k < 0 ? MINUS : '+'} ${nf(o.k)}`
  : o.t === 'd' ? `÷ ${par(o.k)}` : `· ${par(o.k)}`);
const sameOp = (p, q) => p.t === q.t && p.k === q.k;
// a worked solution: take away the smaller x-term, then the constant next to x, then divide
function solve(s0) {
  const out = [{ s: s0, o: null }]; let s = s0;
  const step = (o) => { s = apply(s, o); out.push({ s, o }); };
  if (s[0] && s[2]) step({ t: 'x', k: -Math.min(s[0], s[2]) });
  const L = s[0] !== 0; const k = L ? s[0] : s[2]; const c = L ? s[1] : s[3];
  if (c) step({ t: 'c', k: -c });
  if (k !== 1) step({ t: 'd', k });
  return out;
}
// lines of a solution, each with the operation done on it at the right ("| − 2")
function ladder(lines) {
  return lines.map((ln, j) => `<div class="ln"><span class="e">${eqh(eqs(ln.s))}</span><span class="o">${lines[j + 1] ? '| ' + eqh(opLabel(lines[j + 1].o)) : ''}</span></div>`).join('');
}
// a·x + b with x put in: "3 · 4 + 2"
function subst(a, b, x) {
  let s = a ? (a === 1 ? par(x) : a === -1 ? MINUS + par(x) : `${sn(a)} · ${par(x)}`) : '';
  if (b) s = s ? `${s} ${b > 0 ? '+' : MINUS} ${nf(b)}` : sn(b);
  return s || '0';
}
function checkLine(s0, x) {
  const part = (a, b) => { const v = z(a * x + b); return a ? `${subst(a, b, x)} = ${sn(v)}` : sn(v); };
  return `Kontroll med <i>x</i> = ${sn(x)}: VL = ${part(s0[0], s0[1])} och HL = ${part(s0[2], s0[3])}. ✔`;
}

// ---------- the quiz: [question, right answer, three wrong ones, the explanation] ----------
const BANK = [
  ['Vad betyder likhetstecknet i en ekvation?', 'Att båda sidorna har samma värde', 'Att svaret kommer efter', 'Att man ska räkna ut vänster sida', 'Att <i>x</i> är större än talet', 'Likhetstecknet säger att det är lika mycket på båda sidor – som en våg i balans.'],
  ['Lös <i>x</i> + 7 = 15.', '<i>x</i> = 8', '<i>x</i> = 22', '<i>x</i> = 7', '<i>x</i> = 15', 'Dra bort 7 på båda sidor: <i>x</i> = 15 − 7 = 8.'],
  ['Lös 4<i>x</i> = 28.', '<i>x</i> = 7', '<i>x</i> = 24', '<i>x</i> = 32', '<i>x</i> = 112', 'Dela båda sidor med 4: <i>x</i> = 28 / 4 = 7.'],
  ['Lös 3<i>x</i> − 5 = 16.', '<i>x</i> = 7', '<i>x</i> = 21', '<i>x</i> = 11', '<i>x</i> = 3', 'Lägg till 5 på båda sidor: 3<i>x</i> = 21. Dela med 3: <i>x</i> = 7.'],
  ['Lös 5<i>x</i> + 4 = 2<i>x</i> + 19.', '<i>x</i> = 5', '<i>x</i> = 15', '<i>x</i> = 3', '<i>x</i> = 7', 'Dra bort 2<i>x</i>: 3<i>x</i> + 4 = 19. Dra bort 4: 3<i>x</i> = 15. Dela med 3: <i>x</i> = 5.'],
  ['Vilket första steg tar dig närmare <i>x</i> i 6<i>x</i> + 9 = 2<i>x</i> + 21?', 'Dra bort 2<i>x</i> på båda sidor', 'Dra bort 6 på båda sidor', 'Dela bara vänster sida med 6', 'Lägg till 9 på båda sidor', 'Samla <i>x</i> på en sida: − 2<i>x</i> ger 4<i>x</i> + 9 = 21. (Att dra bort 9 hade också gått bra.)'],
  ['Är <i>x</i> = 4 en lösning till 3<i>x</i> + 2 = 14?', 'Ja, 3 · 4 + 2 = 14', 'Nej, det blir 12', 'Nej, det blir 20', 'Det går inte att veta', 'Sätt in <i>x</i> = 4: 3 · 4 + 2 = 12 + 2 = 14. Båda sidor blir lika.'],
  ['Vad betyder 5<i>x</i>?', '5 · <i>x</i>', '5 + <i>x</i>', '<i>x</i> − 5', '<i>x</i> upphöjt till 5', 'Ett tal framför <i>x</i> betyder gånger: 5<i>x</i> = 5 · <i>x</i>.'],
  ['En biobiljett kostar <i>x</i> kr. Tre biljetter och popcorn för 45 kr kostar 360 kr. Vilken ekvation stämmer?', '3<i>x</i> + 45 = 360', '3 + <i>x</i> + 45 = 360', '3<i>x</i> = 360 + 45', '<i>x</i> + 45 = 3 · 360', 'Tre biljetter kostar 3<i>x</i>. Lägg till popcornen: 3<i>x</i> + 45. Allt kostar 360 kr, så en biljett kostar 105 kr.'],
  ['Lös 2(<i>x</i> + 3) = 18.', '<i>x</i> = 6', '<i>x</i> = 7,5', '<i>x</i> = 12', '<i>x</i> = 9', 'Dela båda sidor med 2: <i>x</i> + 3 = 9. Dra bort 3: <i>x</i> = 6.'],
  ['Lös <i>x</i> / 4 = 5.', '<i>x</i> = 20', '<i>x</i> = 1,25', '<i>x</i> = 9', '<i>x</i> = 1', 'Multiplicera båda sidor med 4: <i>x</i> = 20.'],
  ['Lös 12 − <i>x</i> = 5.', '<i>x</i> = 7', '<i>x</i> = 17', '<i>x</i> = −7', '<i>x</i> = 60', 'Lägg till <i>x</i> på båda sidor: 12 = 5 + <i>x</i>. Dra bort 5: <i>x</i> = 7.'],
  ['En våg väger jämnt. I ena skålen ligger 3 paket <i>x</i> och 2 vikter på 1 kg, i den andra 11 vikter på 1 kg. Vad väger ett paket?', '3 kg', '11 kg', '4 kg', '9 kg', 'Ta bort 2 kg från båda skålarna: 3<i>x</i> = 9. Ett paket väger 9 / 3 = 3 kg.'],
  ['Vad måste du göra för att en ekvation ska fortsätta stämma?', 'Samma sak på båda sidor', 'Ändra bara den sida där <i>x</i> står', 'Ändra bara vänster sida', 'Byta tecken på alla tal', 'Som en våg: tar du bort från ena skålen måste du ta bort lika mycket från den andra.'],
  ['Lös −3<i>x</i> = 12.', '<i>x</i> = −4', '<i>x</i> = 4', '<i>x</i> = 15', '<i>x</i> = −36', 'Dela båda sidor med −3: <i>x</i> = 12 / (−3) = −4.'],
  ['Lös 7<i>x</i> − 4 = 3<i>x</i> + 8.', '<i>x</i> = 3', '<i>x</i> = 1', '<i>x</i> = 12', '<i>x</i> = 0,4', 'Dra bort 3<i>x</i>: 4<i>x</i> − 4 = 8. Lägg till 4: 4<i>x</i> = 12. Dela med 4: <i>x</i> = 3.'],
  ['Ett abonnemang har startavgiften 99 kr och kostar 149 kr i månaden. Efter <i>x</i> månader har du betalat 1 142 kr. Vad är <i>x</i>?', '7', '8', '6', '9', '149<i>x</i> + 99 = 1 142. Dra bort 99: 149<i>x</i> = 1 043. Dela med 149: <i>x</i> = 7.'],
  ['Två tal är tillsammans 50. Det ena är 8 större än det andra. Vilket är det mindre talet?', '21', '29', '25', '42', '<i>x</i> + (<i>x</i> + 8) = 50. 2<i>x</i> + 8 = 50, 2<i>x</i> = 42, <i>x</i> = 21. Det andra talet är 29.'],
  ['Vad är en ekvation?', 'En likhet där något är okänt', 'Ett uttryck utan likhetstecken', 'En lista med tal', 'Ett diagram med två axlar', 'En ekvation har ett likhetstecken och minst en okänd, till exempel <i>x</i>.'],
  ['Lös <i>x</i> + <i>x</i> + <i>x</i> = 27.', '<i>x</i> = 9', '<i>x</i> = 27', '<i>x</i> = 24', '<i>x</i> = 81', '<i>x</i> + <i>x</i> + <i>x</i> = 3<i>x</i>. 3<i>x</i> = 27, så <i>x</i> = 9.'],
  ['Elin har <i>x</i> kr. Sara har dubbelt så mycket. Tillsammans har de 450 kr. Vilken ekvation stämmer?', '<i>x</i> + 2<i>x</i> = 450', '2<i>x</i> = 450', '<i>x</i> + 2 = 450', '<i>x</i> · 2<i>x</i> = 450', 'Elin har <i>x</i> och Sara 2<i>x</i>. Tillsammans: <i>x</i> + 2<i>x</i> = 3<i>x</i> = 450, så Elin har 150 kr.'],
  ['Lös 0,5<i>x</i> + 3 = 8.', '<i>x</i> = 10', '<i>x</i> = 2,5', '<i>x</i> = 22', '<i>x</i> = 5,5', 'Dra bort 3: 0,5<i>x</i> = 5. Dela med 0,5 (samma sak som gånger 2): <i>x</i> = 10.'],
  ['Vilket <i>x</i> gör att båda sidor i 4<i>x</i> + 1 = 2<i>x</i> + 9 blir lika?', '<i>x</i> = 4', '<i>x</i> = 5', '<i>x</i> = 2', '<i>x</i> = 3', 'Sätt in <i>x</i> = 4: VL = 4 · 4 + 1 = 17 och HL = 2 · 4 + 9 = 17.'],
  ['En rektangel har omkretsen 40 cm och är 6 cm bred. Hur lång är den?', '14 cm', '17 cm', '34 cm', '28 cm', '2<i>x</i> + 2 · 6 = 40. 2<i>x</i> + 12 = 40, 2<i>x</i> = 28, <i>x</i> = 14 cm.'],
  ['Lös 3(<i>x</i> − 2) = <i>x</i> + 8.', '<i>x</i> = 7', '<i>x</i> = 5', '<i>x</i> = 3', '<i>x</i> = 10', 'Multiplicera in: 3<i>x</i> − 6 = <i>x</i> + 8. Dra bort <i>x</i>: 2<i>x</i> − 6 = 8. Lägg till 6: 2<i>x</i> = 14. <i>x</i> = 7.'],
];

const G = game({ id: 'ekvationsvagen', stations: [
  { id: 'vag', max: 5, start: startVag },
  { id: 'steg', max: 5, start: startSteg },
  { id: 'teckna', max: 5, start: startTeckna },
  { id: 'ikapp', max: 4, start: startIkapp },
  { id: 'felet', max: 6, start: startFelet },
  { id: 'quiz', max: 8, start: startQuiz },
] });
const { feedback, finish, choices, tone } = G;

// a station's frame: the play area, its end, and the next button
function frame(sid, prefix) {
  $(sid + '-play').hidden = false; $(sid + '-end').innerHTML = '';
  return { fb: $(prefix + '-fb'), next: $(prefix + '-next'),
    end(got, max, text) { $(sid + '-count').textContent = ''; $(sid + '-play').hidden = true; finish(sid, got, max, $(sid + '-end'), endText(sid, got, max, text)); } };
}
const reveal = (el) => { el.hidden = false; requestAnimationFrame(() => { const r = el.getBoundingClientRect(); if (r.bottom > innerHeight) el.scrollIntoView({ block: 'end', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }); };
const clearFb = (el) => { el.className = 'feedback'; el.innerHTML = ''; };
const click = () => tone(520, 0.06, 0.06);
// a neutral note (a worked step, a hint, what a prediction showed): no sound, no right/wrong colour
const note = (el, html) => { el.className = 'feedback note'; el.innerHTML = html; };

// the round's progress in the heading: ✔ / ✘ per task (signs, not colour alone), the streak, and
// "Igen" for a task that came back because it went wrong the first time
function progress(countId, res, label) {
  let run = 0; for (let k = res.length - 1; k >= 0 && res[k]; k--) run++;
  const ok = res.filter(Boolean).length;
  $(countId).innerHTML = `${label}${res.length ? ` <span class="marks" aria-label="${ok} rätt av ${res.length} hittills">${res.map((r) => (r ? '✔' : '✘')).join('')}</span>` : ''}${run >= 2 ? ` <span class="streak">${run} i rad</span>` : ''}`;
}
// a task that went wrong comes back once at the end of the round, with new numbers (it is not scored again)
function comeback(plan, i, miss, spec) { if (miss && !plan[i].again) plan.push({ ...spec, again: true }); }
const label = (plan, i, N) => (plan[i].again ? 'Igen' : `${i + 1}/${N}`);

// the end of a station: mastery (N − 1 right first time), one sentence tied to Lgr22, a question for the class
const CAN = {
  vag: ['MA.7-9.2.1', 'förklara varför man gör samma sak på båda sidor av likhetstecknet – som på en våg i balans.', 'Varför går det inte att ta bort ett <i>x</i> från ena skålen och en vikt från den andra?'],
  steg: ['MA.7-9.2.3', 'lösa linjära ekvationer steg för steg, också med <i>x</i> på båda sidor, och kontrollera svaret genom att sätta in det.', 'Finns det mer än ett bra första steg? Vilket väljer du – och varför?'],
  teckna: ['MA.7-9.2.1, 2.2', 'låta <i>x</i> stå för något okänt i en vardagssituation och teckna en ekvation som beskriver den.', 'Hitta på ett eget problem som ger ekvationen 4<i>x</i> + 50 = 250.'],
  ikapp: ['MA.7-9.6.3', 'använda två uttryck som modell och hitta när de är lika – med en graf och med en ekvation.', 'När är grafen bäst för att hitta svaret, och när är ekvationen bäst?'],
  felet: ['MA.7-9.2.3', 'granska en lösning rad för rad och kontrollera ett svar genom att sätta in det i ekvationen.', 'Vilket fel tror ni är vanligast – och hur kan man undvika det?'],
  quiz: ['MA.7-9.2.1–2.3', 'använda likhetstecknet, teckna ekvationer och lösa linjära ekvationer.', 'Vilken fråga var svårast? Förklara den för någon bredvid dig.'],
};
function endText(sid, got, N, base) {
  const [id, can, talk] = CAN[sid];
  return `${base}<p class="mastery">${got >= N - 1 ? '✔ Stationen är klar.' : `Stationen är klar vid ${N - 1} av ${N} rätt på första försöket. Kör igen – uppgifterna är nya.`}</p>`
    + `<p class="can"><b>Det här kan du nu:</b> du kan ${can} <small>(${id})</small></p><p class="talk"><b>Prata om det:</b> ${talk}</p>`;
}

// drag a button with the finger or the mouse; a short press is a tap
function draggable(el, onDrop, onTap) {
  el.onclick = (e) => { if (e.detail === 0) onTap(); };          // the keyboard
  el.onpointerdown = (e) => {
    if (el.disabled) return; e.preventDefault();
    const x0 = e.clientX, y0 = e.clientY; let moved = false;
    try { el.setPointerCapture(e.pointerId); } catch { /* not every browser */ }
    const stop = () => { el.onpointermove = el.onpointerup = el.onpointercancel = null; el.classList.remove('lift'); el.style.transform = ''; };
    el.onpointermove = (m) => { const dx = m.clientX - x0, dy = m.clientY - y0;
      if (!moved && Math.hypot(dx, dy) > 8) { moved = true; el.classList.add('lift'); }
      if (moved) el.style.transform = `translate(${dx}px, ${dy}px)`; };
    el.onpointerup = (u) => { stop(); if (!moved) { onTap(); return; }
      el.style.visibility = 'hidden'; const under = document.elementFromPoint(u.clientX, u.clientY); el.style.visibility = '';
      onDrop(under); };
    el.onpointercancel = stop;
  };
}

// ---------- Station 1: the balance scale ----------
const ARM = 78, PLATE = 94;
function vagTask(lvl) {
  for (;;) {
    let a, b, c = 0, x;
    if (lvl === 0) { a = 1; b = rnd(2, 5); x = rnd(2, 7); }
    else if (lvl === 1) { a = rnd(2, 4); b = 0; x = rnd(2, 3); }
    else if (lvl === 2) { a = rnd(2, 3); b = rnd(1, 3); x = rnd(2, 3); }
    else { a = rnd(2, 4); c = rnd(1, a - 1); x = rnd(1, 3); b = rnd(0, 3); }
    const d = (a - c) * x + b;
    if (d > 12) continue;
    return Math.random() < 0.35 ? { s: [c, d, a, b], xv: x } : { s: [a, b, c, d], xv: x };
  }
}
const panSvg = (cx) => `<path class="str" d="M${cx} 24L${cx - 38} ${PLATE}M${cx} 24L${cx + 38} ${PLATE}"/><rect class="plate" x="${cx - 40}" y="${PLATE}" width="80" height="5" rx="2.5"/>`;
function itemsSvg(sd, nx, n1, cx) {
  let h = '';
  for (let i = 0; i < nx; i++) {
    const row = Math.floor(i / 4), inRow = Math.min(4, nx - row * 4), k = i % 4;
    const X = cx - (inRow * 18 - 2) / 2 + k * 18, Y = PLATE - 17 - row * 18;
    h += `<g transform="translate(${X} ${Y})"><g class="it ix" data-side="${sd}" data-kind="x"><rect width="16" height="16" rx="3"/><text x="8" y="12">x</text></g></g>`;
  }
  const xr = Math.ceil(nx / 4);
  for (let i = 0; i < n1; i++) {
    const row = Math.floor(i / 6), inRow = Math.min(6, n1 - row * 6), k = i % 6;
    const X = cx - (inRow * 12.5 - 1.5) / 2 + k * 12.5, Y = PLATE - xr * 18 - 12 - row * 12.5;
    h += `<g transform="translate(${X} ${Y})"><g class="it i1" data-side="${sd}" data-kind="1"><rect width="11" height="11" rx="2"/><text x="5.5" y="8.4">1</text></g></g>`;
  }
  return h;
}
function startVag() {
  const F = frame('vag', 'vag'); const N = 5; const plan = [0, 1, 2, 3, 3].map((l) => ({ l })); const res = [];
  let i = 0, got = 0, t, s, pend, miss, acts, solved, drag = null;
  // the first scale starts with a prediction: what happens if you take a weight from the left pan only?
  let guess = null, pstage = 0;
  const svg = $('vag-svg');
  svg.innerHTML = `<rect x="0" y="150" width="240" height="10" rx="3" class="floor"/><path class="stand" d="M120 24V150M98 150h44"/>
    <g id="vg-L" class="pan">${panSvg(42)}<g class="items"></g></g><g id="vg-R" class="pan">${panSvg(198)}<g class="items"></g></g>
    <g id="vg-beam" class="beam"><rect x="38" y="21" width="164" height="6" rx="3"/></g><circle cx="120" cy="24" r="5" class="pivot"/>`;
  const idx = (sd, kind) => (sd === 'L' ? 0 : 2) + (kind === 'x' ? 0 : 1);
  const addAct = (tt, k) => { const last = acts[acts.length - 1]; if (tt !== 'd' && last && last.t === tt) last.k += k; else acts.push({ t: tt, k }); };
  function draw() {
    for (const [sd, off, cx] of [['L', 0, 42], ['R', 2, 198]]) svg.querySelector(`#vg-${sd} .items`).innerHTML = itemsSvg(sd, s[off], s[off + 1], cx);
    const diff = (s[0] * t.xv + s[1]) - (s[2] * t.xv + s[3]);
    const deg = -Math.max(-10, Math.min(10, diff * 4)); const dy = ARM * Math.sin(deg * Math.PI / 180);
    $('vg-beam').style.transform = `rotate(${deg}deg)`;
    $('vg-L').style.transform = `translate(0px, ${-dy}px)`; $('vg-R').style.transform = `translate(0px, ${dy}px)`;
    $('vag-eq').innerHTML = eqh(`${side(s[0], s[1])} ${diff ? '≠' : '='} ${side(s[2], s[3])}`);
    $('vag-state').textContent = diff ? `⚠ Vågen tippar åt ${diff > 0 ? 'vänster' : 'höger'}. Ta bort samma sak från den andra skålen.` : solved ? '✔ Ett x är ensamt.' : '⚖ Vågen väger jämnt.';
    document.querySelectorAll('#vag .tool[data-side]').forEach((b) => { b.disabled = solved || pstage === 1 || !s[idx(b.dataset.side, b.dataset.kind)]; });
    $('vag-undo').hidden = !pend;
    const ready = !pend && !solved && ((s[0] >= 2 && !s[1] && !s[2]) || (s[2] >= 2 && !s[3] && !s[0]));
    $('vag-div').innerHTML = ready ? `<span>Bara x kvar på ena sidan. Dela båda sidorna i lika många delar:</span> ${[2, 3, 4].map((m) => `<button class="tool" type="button" data-div="${m}" aria-label="Dela båda sidor med ${m}">÷ ${m}</button>`).join('')}` : '';
    $('vag-div').querySelectorAll('[data-div]').forEach((b) => { b.onclick = () => divide(+b.dataset.div); });
    const lines = [{ s: t.s, o: null }]; let cur = t.s;
    for (const a of acts) { const o = a.t === 'd' ? { t: 'd', k: a.k } : { t: a.t, k: -a.k }; cur = apply(cur, o); lines.push({ s: cur, o }); }
    $('vag-lad').innerHTML = acts.length ? ladder(lines) : '';
  }
  function checkSolved() {
    if (!isDone(s)) return;
    solved = true; const v = s[0] === 1 ? s[3] : s[1];
    if (!plan[i].again) { if (!miss) got++; res.push(!miss); comeback(plan, i, miss, { l: plan[i].l }); }
    progress('vag-count', res, label(plan, i, N));
    feedback(F.fb, true, `Rätt! <i>x</i> = ${v} – ett paket väger lika mycket som ${v} ${v === 1 ? 'vikt' : 'vikter'}. ${checkLine(t.s, v)}`);
    reveal(F.next); F.next.textContent = i < plan.length - 1 ? 'Nästa våg' : 'Se resultatet';
  }
  function remove(sd, kind) {
    const j = idx(sd, kind);
    if (solved || !s[j]) { draw(); return; }
    click();
    if (!pend) {
      pend = { sd, kind, snap: [...s] }; s[j]--; clearFb(F.fb);
      if (pstage === 2) {   // what the prediction showed
        pstage = 0; $('vag-q').innerHTML = 'Få ett <i>x</i> ensamt på ena sidan. Det du tar bort från en skål tar du också bort från den andra.';
        const asked = sd === 'L' && kind === '1';
        note(F.fb, asked ? `${guess === 'up' ? 'Du gissade rätt: v' : 'Titta på vågen: v'}änster skål blev lättare och åkte <b>upp</b> – vågen tippar åt höger. Likheten stämmer inte längre. Ta bort en vikt på 1 från höger skål också, så väger den jämnt igen.`
          : `Skålen du tog från blev lättare och åkte upp – vågen tippar. Ta bort samma sak från den andra skålen, så väger den jämnt igen.`);
      }
    }
    else if (pend.sd !== sd && pend.kind === kind) { s[j]--; addAct(kind === 'x' ? 'x' : 'c', 1); pend = null; clearFb(F.fb); checkSolved(); }
    else {
      const same = pend.sd === sd; s = pend.snap; pend = null; miss++; G.sk('hint');
      feedback(F.fb, false, same ? 'Du tog bort från samma skål två gånger. Vågen blir bara jämn om du tar samma sak från <b>båda</b> skålarna. Vi backar ett steg.'
        : 'Ett <i>x</i> och en vikt på 1 väger inte lika mycket – vi vet ju inte vad <i>x</i> väger. Ta samma sorts sak från båda skålarna. Vi backar ett steg.');
    }
    draw();
  }
  function divide(m) {
    const k = s[0] || s[2];
    if (k % m === 0) { s = s.map((v) => v / m); addAct('d', m); click(); clearFb(F.fb); checkSolved(); }
    else { miss++; G.sk('hint'); feedback(F.fb, false, `${k} paket <i>x</i> går inte att dela i ${m} lika delar. Dela med ${k} – då blir ett <i>x</i> kvar i varje del.`); }
    draw();
  }
  document.querySelectorAll('#vag .tool[data-side]').forEach((b) => { b.onclick = () => remove(b.dataset.side, b.dataset.kind); });
  $('vag-undo').onclick = () => { if (pend) { s = pend.snap; pend = null; clearFb(F.fb); draw(); } };
  // drag (or tap) a thing off a pan
  svg.onpointerdown = (e) => { const it = e.target.closest('.it'); if (!it || solved || pstage === 1) return; e.preventDefault();
    drag = { it, x0: e.clientX, y0: e.clientY }; try { svg.setPointerCapture(e.pointerId); } catch { /* ok */ } it.classList.add('lift'); };
  svg.onpointermove = (e) => { if (!drag) return; const sc = 240 / svg.getBoundingClientRect().width;
    drag.it.style.transform = `translate(${(e.clientX - drag.x0) * sc}px, ${(e.clientY - drag.y0) * sc}px)`; };
  // the drawing is replaced only after the touch has ended: a touch whose element vanishes mid-gesture can swallow the next tap
  svg.onpointerup = () => { if (!drag) return; const { it } = drag; drag = null; setTimeout(() => remove(it.dataset.side, it.dataset.kind), 0); };
  svg.onpointercancel = () => { if (drag) { drag.it.style.transform = ''; drag.it.classList.remove('lift'); drag = null; } };
  function show() {
    t = vagTask(plan[i].l); s = [...t.s]; pend = null; miss = 0; acts = []; solved = false;
    progress('vag-count', res, label(plan, i, N)); clearFb(F.fb); F.next.hidden = true;
    pstage = i === 0 ? 1 : 0; guess = null; $('vag-pred').hidden = !pstage;
    if (pstage) {
      $('vag-pchoices').innerHTML = [['up', 'Vänster skål åker upp'], ['down', 'Vänster skål åker ner'], ['same', 'Inget – den väger jämnt']]
        .map(([k, txt]) => `<button type="button" data-guess="${k}">${txt}</button>`).join('');
      $('vag-pchoices').querySelectorAll('button').forEach((b) => { b.onclick = () => {
        guess = b.dataset.guess; pstage = 2; click(); $('vag-pred').hidden = true;
        $('vag-q').innerHTML = 'Prova nu: tryck <b>− 1</b> under <b>Vänster skål</b> (eller dra en vikt från vänster skål) och titta på vågen.'; draw(); }; });
    }
    $('vag-q').innerHTML = pstage ? 'Vågen väger jämnt: båda skålarna väger lika mycket. Det är vad likhetstecknet betyder.' : i === 0 ? 'Få ett <i>x</i> ensamt på ena sidan. Det du tar bort från en skål måste du också ta bort från den andra. Tryck på knapparna eller dra bort saker från vågen.'
      : (t.s[0] && t.s[2]) ? '<i>x</i> finns i båda skålarna. Ta bort lika många <i>x</i> från båda – sedan vikterna.' : 'Vad väger ett <i>x</i>? Ta bort samma sak från båda skålarna tills ett <i>x</i> är ensamt.';
    draw();
  }
  F.next.onclick = () => { i++; if (i < plan.length) show(); else F.end(got, N, 'vågar lösta utan att backa.'); };
  i = 0; show();
}

// ---------- Station 2: step by step ----------
function stegTask(lvl) {
  for (;;) {
    let x = rnd(-4, 9); if (!x) x = 3;
    let a, b, c = 0;
    if (lvl === 0) { a = 1; b = pick([-1, 1]) * rnd(2, 9); }
    else if (lvl === 1) { a = rnd(2, 6); b = pick([-1, 1]) * rnd(1, 9); }
    else if (lvl === 2) { a = rnd(3, 7); c = rnd(1, a - 1); b = pick([-1, 1]) * rnd(1, 9); }
    else if (lvl === 3) { a = rnd(1, 4); c = rnd(a + 1, 7); b = pick([-1, 1]) * rnd(1, 12); }
    else { a = -rnd(1, 4); c = rnd(1, 4); b = rnd(5, 20); }
    const d = (a - c) * x + b;
    if (Math.abs(d) > 40 || (lvl >= 2 && d === 0)) continue;
    return [a, b, c, d];
  }
}
function stegOptions(s) {
  const [a, b, c, d] = s; const both = a !== 0 && c !== 0; const good = []; const bad = [];
  const nx = (o) => eqh(eqs(apply(s, o)));
  if (both) {
    good.push({ t: 'x', k: -c }, { t: 'x', k: -a });
    bad.push({ o: { t: 'x', k: c }, why: `Då blir det ${nx({ t: 'x', k: c })} – <i>x</i> finns kvar på båda sidor. Gör det motsatta: ${eqh(opLabel({ t: 'x', k: -c }))} tar bort <i>x</i> på höger sida.` });
  }
  for (const [xc, cc] of [[a, b], [c, d]]) {
    if (!xc || !cc) continue;
    good.push({ t: 'c', k: -cc });
    bad.push({ o: { t: 'c', k: cc }, why: `Då blir det ${nx({ t: 'c', k: cc })} – talet växer i stället för att försvinna. Står det ${cc > 0 ? '+ ' + nf(cc) : MINUS + ' ' + nf(cc)} vid <i>x</i>, gör du ${opLabel({ t: 'c', k: -cc })} på båda sidor.` });
  }
  if (!both) {
    const k = a || c, cc = a ? b : d, other = a ? d : b;
    if (k !== 1 && cc === 0) {
      good.push({ t: 'd', k });
      bad.push({ o: { t: 'c', k: -k }, why: `${eqh(coef(k))} betyder ${sn(k)} · <i>x</i>. Att räkna ${opLabel({ t: 'c', k: -k })} tar inte bort talet framför <i>x</i>. Dela med ${par(k)} i stället.` });
      bad.push({ o: { t: 'm', k }, why: `Då blir det ${nx({ t: 'm', k })}. Gånger är fel håll – gör det motsatta och dela med ${par(k)}.` });
    } else if (k !== 1 && cc % k === 0 && other % k === 0) good.push({ t: 'd', k });
    else if (k !== 1) bad.push({ o: { t: 'd', k }, why: `Det är tillåtet, men då måste du dela <b>varje</b> term med ${par(k)} och får bråk. Ta först bort ${sn(cc)} som står vid <i>x</i>.` });
  }
  const g = shuffle(good).slice(0, 2).map((o) => ({ o, good: true }));
  const seen = new Set(g.map((q) => opLabel(q.o)));
  const bs = shuffle(bad).filter((q) => !good.some((o) => sameOp(o, q.o)) && !seen.has(opLabel(q.o)) && seen.add(opLabel(q.o)));
  // too few wrong choices: steps that are allowed but do not bring x closer
  for (const k of [2, -1]) if (bs.length < 2 && !seen.has(opLabel({ t: 'm', k }))) bs.push({ o: { t: 'm', k }, why: `Att multiplicera båda sidor med ${par(k)} är tillåtet, men det tar dig inte närmare <i>x</i>. Ta bort det som står tillsammans med <i>x</i>.` });
  return shuffle([...g, ...bs.slice(0, 4 - g.length)]);
}
// why a step is taken, for the worked example
function stepWhy(o) {
  if (o.t === 'x') return `${eqh(opLabel(o))} på båda sidor. Då försvinner <i>x</i> från ena sidan och finns bara kvar på den andra.`;
  if (o.t === 'c') return `${eqh(opLabel(o))} på båda sidor. Det motsatta räknesättet tar bort talet som står tillsammans med <i>x</i>.`;
  return `Dela båda sidor med ${par(o.k)}. ${eqh(coef(o.k))} betyder ${sn(o.k)} · <i>x</i>, och delat med ${par(o.k)} blir det <i>x</i>.`;
}
// a nudge, not the answer
function stepHint(s) {
  const [a, b, c, d] = s;
  if (a && c) return 'Ledtråd: <i>x</i> finns på båda sidor. Ta bort den ena <i>x</i>-termen från båda sidor – då finns <i>x</i> bara på en sida.';
  const k = a || c, cc = a ? b : d;
  if (cc) return `Ledtråd: det står ${cc > 0 ? '+ ' + nf(cc) : MINUS + ' ' + nf(cc)} tillsammans med <i>x</i>. Gör det motsatta på båda sidor.`;
  return `Ledtråd: ${eqh(coef(k))} betyder ${sn(k)} · <i>x</i>. Det motsatta till gånger är delat med.`;
}
function startSteg() {
  const F = frame('steg', 'steg'); const N = 5; const plan = [0, 1, 2, 3, 4].map((l) => ({ l })); const res = [];
  let i = 0, got = 0, lines, miss, ex;
  const hintBtn = $('steg-hint');
  // first a worked example, one step at a time; then the pupil's own equations
  function example() {
    $('steg-count').textContent = 'Exempel'; $('steg-ops').innerHTML = ''; hintBtn.hidden = true;
    $('steg-lad').innerHTML = ladder(ex.all.slice(0, ex.k + 1));
    const last = ex.k === ex.all.length - 1;
    $('steg-q').innerHTML = '<b>Exempel.</b> Så här löser man en ekvation med <i>x</i> på båda sidor. Läs varje steg.';
    note(F.fb, !ex.k ? 'Målet är att få <i>x</i> ensamt. Det du gör på ena sidan gör du på den andra – operationen skrivs till höger om strecket.'
      : `Steg ${ex.k}: ${stepWhy(ex.all[ex.k].o)}${last ? `<br>${checkLine(ex.all[0].s, xval(ex.all[0].s))}` : ''}`);
    reveal(F.next); F.next.textContent = last ? 'Nu är det din tur' : 'Visa nästa steg';
  }
  function render() {
    $('steg-lad').innerHTML = ladder(lines);
    const s = lines[lines.length - 1].s; const box = $('steg-ops'); box.innerHTML = '';
    hintBtn.hidden = isDone(s);
    if (isDone(s)) return;
    for (const q of stegOptions(s)) {
      const btn = document.createElement('button'); btn.type = 'button'; btn.innerHTML = eqh(opLabel(q.o));
      btn.setAttribute('aria-label', 'Gör ' + opLabel(q.o).replace('÷', 'delat med').replace('·', 'gånger') + ' på båda sidor');
      btn.onclick = () => {
        if (btn.classList.contains('wrong')) return;
        if (q.good) { click(); lines.push({ s: apply(s, q.o), o: q.o }); clearFb(F.fb); render(); after(); }
        else { miss = true; G.sk('hint'); btn.classList.add('wrong'); feedback(F.fb, false, q.why); }
      };
      box.append(btn);
    }
  }
  hintBtn.onclick = () => { if (ex) return; const s = lines[lines.length - 1].s; if (isDone(s)) return; miss = true; G.sk('hint'); note(F.fb, stepHint(s)); };
  function after() {
    const s = lines[lines.length - 1].s; if (!isDone(s)) return;
    const v = s[0] === 1 ? s[3] : s[1];
    if (!plan[i].again) { if (!miss) got++; res.push(!miss); comeback(plan, i, miss, { l: plan[i].l }); }
    progress('steg-count', res, label(plan, i, N));
    feedback(F.fb, true, `Rätt! <i>x</i> = ${sn(v)}. ${checkLine(lines[0].s, v)}`);
    reveal(F.next); F.next.textContent = i < plan.length - 1 ? 'Nästa ekvation' : 'Se resultatet';
  }
  function show() {
    lines = [{ s: stegTask(plan[i].l), o: null }]; miss = false; clearFb(F.fb); F.next.hidden = true;
    progress('steg-count', res, label(plan, i, N));
    $('steg-q').innerHTML = plan[i].again ? '<b>Igen</b> – en ekvation av samma sort som den som gick fel. Vilket steg tar dig närmare <i>x</i>?'
      : i === 0 ? '<b>Din tur.</b> Vilket steg tar dig närmare <i>x</i>? Fastnar du – tryck på Ledtråd.'
        : 'Vilket steg tar dig närmare <i>x</i>? Det du gör, gör du på båda sidor.';
    render();
  }
  F.next.onclick = () => {
    if (ex) { if (ex.k < ex.all.length - 1) { ex.k++; example(); } else { ex = null; show(); } return; }
    i++; if (i < plan.length) show(); else F.end(got, N, 'ekvationer lösta utan felsteg eller ledtråd.');
  };
  ex = { all: solve(stegTask(2)), k: 0 }; example();
}

// ---------- Station 3: from a problem to an equation ----------
// tpl: the equation with □ for the tiles; ans: the tiles in order; co: [a, b, c, d]; extra: tiles that do not belong
const PROBLEMS = [
  { k: 1, text: 'Du köper 3 likadana smoothies och en kanelbulle för 25 kr. Det kostar 115 kr totalt.', mean: 'priset för en smoothie i kronor', q: 'Vad kostar en smoothie?', tpl: '□x + □ = □', ans: [3, 25, 115], extra: [4], co: [3, 25, 0, 115], a: 'En smoothie kostar # kr.', why: 'Tre smoothies kostar 3x kr. Med bullen blir det 3x + 25, och det ska bli 115.' },
  { k: 1, text: 'Ett gymkort kostar 300 kr i startavgift och sedan lika mycket varje månad. Efter 6 månader har du betalat 1 500 kr.', mean: 'kostnaden per månad i kronor', q: 'Vad kostar gymmet per månad?', tpl: '□x + □ = □', ans: [6, 300, 1500], extra: [12], co: [6, 300, 0, 1500], a: 'Gymmet kostar # kr i månaden.', why: 'Sex månader kostar 6x kr. Lägg till startavgiften: 6x + 300. Allt är 1 500 kr.' },
  { k: 1, text: 'Du har 400 kr och sparar lika mycket varje vecka. Efter 8 veckor har du 1 200 kr.', mean: 'det du sparar per vecka i kronor', q: 'Hur mycket sparar du per vecka?', tpl: '□x + □ = □', ans: [8, 400, 1200], extra: [4], co: [8, 400, 0, 1200], a: 'Du sparar # kr i veckan.', why: 'På 8 veckor sparar du 8x kr. Med de 400 kr du hade blir det 8x + 400 = 1 200.' },
  { k: 1, text: 'Att låsa upp en elsparkcykel kostar 10 kr, och sedan betalar du per minut. En tur på 12 minuter kostar 46 kr.', mean: 'priset per minut i kronor', q: 'Vad kostar en minut?', tpl: '□x + □ = □', ans: [12, 10, 46], extra: [60], co: [12, 10, 0, 46], a: 'En minut kostar # kr.', why: '12 minuter kostar 12x kr. Lägg till upplåsningen: 12x + 10 = 46.' },
  { k: 1, text: 'Fyra konsertbiljetter och en serviceavgift på 60 kr kostar 1 020 kr.', mean: 'priset för en biljett i kronor', q: 'Vad kostar en biljett?', tpl: '□x + □ = □', ans: [4, 60, 1020], extra: [2], co: [4, 60, 0, 1020], a: 'En biljett kostar # kr.', why: 'Fyra biljetter kostar 4x kr. Med avgiften blir det 4x + 60 = 1 020.' },
  { k: 1, text: 'Ditt mobilabonnemang kostar 99 kr i månaden. I mars köpte du 5 extra GB och betalade 164 kr totalt.', mean: 'priset för en extra GB i kronor', q: 'Vad kostar en extra GB?', tpl: '□x + □ = □', ans: [5, 99, 164], extra: [30], co: [5, 99, 0, 164], a: 'En extra GB kostar # kr.', why: 'Fem extra GB kostar 5x kr. Med månadsavgiften: 5x + 99 = 164.' },
  { k: 1, text: 'Moas pappa är 4 år äldre än tre gånger Moas ålder. Pappan är 46 år.', mean: 'Moas ålder i år', q: 'Hur gammal är Moa?', tpl: '□x + □ = □', ans: [3, 4, 46], extra: [2], co: [3, 4, 0, 46], a: 'Moa är # år.', why: 'Tre gånger Moas ålder är 3x. Fyra år äldre än det: 3x + 4. Det är pappans ålder, 46.' },
  { k: 2, text: 'Fem kompisar delar lika på notan efter pizzakvällen. Notan är 625 kr.', mean: 'det var och en betalar i kronor', q: 'Hur mycket betalar var och en?', tpl: '□x = □', ans: [5, 625], extra: [4], co: [5, 0, 0, 625], a: 'Var och en betalar # kr.', why: 'Fem personer betalar x kr var: 5x. Tillsammans blir det 625.' },
  { k: 2, text: 'Ett album har 12 låtar som är lika långa. Hela albumet är 42 minuter.', mean: 'längden på en låt i minuter', q: 'Hur lång är en låt?', tpl: '□x = □', ans: [12, 42], extra: [60], co: [12, 0, 0, 42], a: 'En låt är # minuter.', why: '12 låtar som är x minuter var blir 12x minuter, och det är 42.' },
  { k: 2, text: 'Du springer samma runda 4 gånger och kommer upp i 10 km.', mean: 'längden på rundan i km', q: 'Hur lång är rundan?', tpl: '□x = □', ans: [4, 10], extra: [2], co: [4, 0, 0, 10], a: 'Rundan är # km.', why: 'Fyra rundor på x km är 4x km, och det är 10 km.' },
  { k: 3, text: 'Streamingtjänst A kostar 50 kr i startavgift och 79 kr i månaden. Tjänst B kostar 149 kr i startavgift och 70 kr i månaden.', mean: 'antalet månader', q: 'Efter hur många månader har de kostat lika mycket?', tpl: '□x + □ = □x + □', ans: [79, 50, 70, 149], extra: [12], co: [79, 50, 70, 149], a: 'Efter # månader har de kostat lika mycket.', why: 'Efter x månader kostar A 79x + 50 och B 70x + 149. När de kostar lika mycket är uttrycken lika.' },
  { k: 3, text: 'Alva har 300 kr och sparar 50 kr i veckan. Leo har 600 kr och sparar 20 kr i veckan.', mean: 'antalet veckor', q: 'Efter hur många veckor har de lika mycket?', tpl: '□x + □ = □x + □', ans: [50, 300, 20, 600], extra: [52], co: [50, 300, 20, 600], a: 'Efter # veckor har de lika mycket.', why: 'Efter x veckor har Alva 50x + 300 kr och Leo 20x + 600 kr. Sätt uttrycken lika.' },
  { k: 3, text: 'Bowlinghall A tar 40 kr i skohyra och 60 kr per serie. Hall B tar 25 kr i skohyra och 65 kr per serie.', mean: 'antalet serier', q: 'Efter hur många serier kostar hallarna lika mycket?', tpl: '□x + □ = □x + □', ans: [60, 40, 65, 25], extra: [2], co: [60, 40, 65, 25], a: 'Efter # serier kostar de lika mycket.', why: 'x serier kostar 60x + 40 i hall A och 65x + 25 i hall B. Sätt uttrycken lika.' },
  { k: 3, text: 'Gym A kostar 400 kr i månaden. Gym B kostar 250 kr i månaden men har en startavgift på 1 200 kr.', mean: 'antalet månader', q: 'Efter hur många månader har gymmen kostat lika mycket?', tpl: '□x = □x + □', ans: [400, 250, 1200], extra: [12], co: [400, 0, 250, 1200], a: 'Efter # månader har de kostat lika mycket.', why: 'Efter x månader har gym A kostat 400x och gym B 250x + 1 200. Sätt uttrycken lika.' },
  { k: 3, text: 'Ljus A är 24 cm och brinner ner 3 cm i timmen. Ljus B är 16 cm och brinner ner 1 cm i timmen.', mean: 'antalet timmar', q: 'Efter hur många timmar är ljusen lika långa?', tpl: '□ − □x = □ − □x', ans: [24, 3, 16, 1], extra: [2], co: [-3, 24, -1, 16], a: 'Efter # timmar är ljusen lika långa.', why: 'Efter x timmar är ljus A 24 − 3x cm och ljus B 16 − 1x cm. Sätt uttrycken lika.' },
  { k: 3, text: 'En pool har 900 liter vatten och töms med 30 liter i minuten. En annan pool har 300 liter och fylls på med 20 liter i minuten.', mean: 'antalet minuter', q: 'Efter hur många minuter har poolerna lika mycket vatten?', tpl: '□ − □x = □ + □x', ans: [900, 30, 300, 20], extra: [10], co: [-30, 900, 20, 300], a: 'Efter # minuter har de lika mycket vatten.', why: 'Efter x minuter har den första 900 − 30x liter och den andra 300 + 20x liter. Sätt uttrycken lika.' },
];
function wrongValues(co, v) {
  const [a, b, c, d] = co; const out = [];
  for (const w of [(d - b), (d + b) / (a - c), (d - b) / (a + c), (d - b) / a, v + 1, v - 1, v * 2, v + 10]) {
    const r = z(w); if (!isFinite(r) || r === v || Math.round(r * 10) !== r * 10 || out.includes(r)) continue; out.push(r);
  }
  return out.slice(0, 3);
}
function startTeckna() {
  const F = frame('teckna', 'tk'); const N = 5;
  const set = [...shuffle(PROBLEMS.filter((p) => p.k === 1)).slice(0, 2), ...shuffle(PROBLEMS.filter((p) => p.k === 2)).slice(0, 1), ...shuffle(PROBLEMS.filter((p) => p.k === 3)).slice(0, 2)];
  const plan = set.map((q) => ({ p: q })); const res = [];
  let i = 0, got = 0, p, vals, fill, miss, built;
  // a problem that went wrong comes back as another problem of the same kind
  const sameKind = (q) => { const rest = PROBLEMS.filter((r) => r.k === q.k && !plan.some((sp) => sp.p === r)); return rest.length ? pick(rest) : q; };
  const slots = () => [...document.querySelectorAll('#tk-tpl .slot')];
  function paint() {
    slots().forEach((sl, j) => { const ti = fill[j]; sl.textContent = ti == null ? '' : nf(vals[ti]); sl.classList.toggle('full', ti != null);
      sl.setAttribute('aria-label', `Ruta ${j + 1}, ${ti == null ? 'tom' : nf(vals[ti])}`); });
    document.querySelectorAll('#tk-tiles .tile').forEach((tl) => tl.classList.toggle('used', fill.includes(+tl.dataset.i)));
  }
  function place(ti, j) { if (built) return; const prev = fill.indexOf(ti); if (prev >= 0) fill[prev] = null; fill[j] = ti; click(); clearFb(F.fb); paint(); }
  function show() {
    p = plan[i].p; miss = false; built = false; clearFb(F.fb); F.next.hidden = true; $('tk-lad').innerHTML = ''; $('tk-choices').innerHTML = '';
    progress('teckna-count', res, label(plan, i, N));
    $('tk-text').textContent = p.text.replace(/(\d) (\d{3})/g, '$1\u00a0$2'); $('tk-mean').innerHTML = `Låt <i>x</i> vara ${p.mean}.`;
    $('tk-q').innerHTML = (plan[i].again ? '<b>Igen</b> – ett problem av samma sort. ' : '') + 'Dra talen till rutorna så att ekvationen stämmer med texten. Du kan också trycka på ett tal.';
    const parts = p.tpl.split('□'); fill = Array(parts.length - 1).fill(null);
    $('tk-tpl').innerHTML = parts.map((pt, j) => `<span>${eqh(pt.trim())}</span>${j < parts.length - 1 ? `<button class="slot" type="button" data-j="${j}"></button>` : ''}`).join('');
    vals = shuffle([...p.ans, ...p.extra]);
    $('tk-tiles').innerHTML = vals.map((v, ti) => `<button class="tile" type="button" data-i="${ti}" aria-label="Talet ${nf(v)}">${nf(v)}</button>`).join('');
    $('tk-tiles').hidden = false; $('tk-check').parentElement.hidden = false;
    slots().forEach((sl, j) => { sl.onclick = () => { if (built || fill[j] == null) return; fill[j] = null; click(); paint(); }; });
    document.querySelectorAll('#tk-tiles .tile').forEach((tl) => {
      const ti = +tl.dataset.i;
      draggable(tl, (under) => { const sl = under?.closest?.('.slot'); if (sl) place(ti, +sl.dataset.j); },
        () => { if (fill.includes(ti)) return; const j = fill.indexOf(null); if (j >= 0) place(ti, j); });
    });
    paint();
  }
  $('tk-check').onclick = () => {
    if (built) return;
    if (fill.includes(null)) { feedback(F.fb, false, 'Fyll alla rutor först.'); return; }
    const got1 = fill.map((ti) => vals[ti]); const n = got1.length;
    const halves = p.tpl.split('=').map((h) => h.trim());
    const swapOk = halves[0] === halves[1] && got1.slice(n / 2).concat(got1.slice(0, n / 2)).every((v, j) => v === p.ans[j]);
    const parts = p.tpl.split('□');
    const eqText = parts.map((pt, j) => pt + (j < n ? nf(got1[j]) : '')).join('');
    if (got1.every((v, j) => v === p.ans[j]) || swapOk) {
      built = true; $('tk-tiles').hidden = true; $('tk-check').parentElement.hidden = true;
      feedback(F.fb, true, `Rätt! Ekvationen är <span class="tk-eq">${eqh(eqText)}</span>.`);
      const v = xval(p.co);
      $('tk-q').innerHTML = `Lös ekvationen. ${p.q}`;
      choices($('tk-choices'), [`<i>x</i> = ${sn(v)}`, ...wrongValues(p.co, v).map((w) => `<i>x</i> = ${sn(w)}`)], (first) => {
        const ok = first && !miss;
        if (!plan[i].again) { if (ok) got++; res.push(ok); comeback(plan, i, !ok, { p: sameKind(p) }); }
        progress('teckna-count', res, label(plan, i, N));
        feedback(F.fb, true, `Rätt! ${p.a.replace('#', nf(v))}`);
        $('tk-lad').innerHTML = ladder(solve(p.co));
        reveal(F.next); F.next.textContent = i < plan.length - 1 ? 'Nästa problem' : 'Se resultatet';
      }, () => { miss = true; feedback(F.fb, false, `Inte riktigt. Lös steg för steg: ${solve(p.co).slice(1).map((l) => eqh(opLabel(l.o))).join(', sedan ')} på båda sidor.`); });
    } else {
      miss = true; G.sk('hint');
      feedback(F.fb, false, `Inte riktigt. ${eqh(p.why)}`);
    }
  };
  F.next.onclick = () => { i++; if (i < plan.length) show(); else F.end(got, N, 'problem tecknade och lösta utan omtag.'); };
  show();
}

// ---------- Station 4: who catches up? two lines, x on both sides ----------
// A(x) = p + m1·x and B(x) = r + m2·x meet at x = xs
const IKAPP = [
  { a: 'Alva', b: 'Leo', xu: 'veckor', per: 'vecka', u: 'kr', ask: 'Efter hur många veckor har de lika mycket pengar?',
    gen() { const m1 = pick([40, 50, 60, 75, 100]), m2 = pick([10, 20, 25, 30]), xs = rnd(4, 10), p = pick([0, 100, 150, 200, 300]); return { p, m1, r: p + (m1 - m2) * xs, m2, xs }; },
    text: (v) => `Alva har ${nf(v.p)} kr och sparar ${v.m1} kr i veckan. Leo har ${nf(v.r)} kr och sparar ${v.m2} kr i veckan.` },
  { a: 'A', b: 'B', xu: 'månader', per: 'månad', u: 'kr', ask: 'Efter hur många månader har abonnemangen kostat lika mycket?',
    gen() { const m1 = pick([199, 249, 299]), dd = pick([20, 25, 50]), xs = rnd(3, 10), p = pick([0, 49, 99]); return { p, m1, r: p + dd * xs, m2: m1 - dd, xs }; },
    text: (v) => `Mobilabonnemang A har ${v.p ? `startavgift ${v.p} kr` : 'ingen startavgift'} och kostar ${v.m1} kr i månaden. B har startavgift ${nf(v.r)} kr och kostar ${v.m2} kr i månaden.` },
  { a: 'Noor', b: 'Sam', xu: 'sekunder', per: 'sekund', u: 'm', ask: 'Efter hur många sekunder hinner Noor ikapp Sam?',
    gen() { const m1 = rnd(5, 7), m2 = rnd(3, 4), xs = rnd(4, 12); return { p: 0, m1, r: (m1 - m2) * xs, m2, xs }; },
    text: (v) => `Sam får ${v.r} m försprång och springer ${v.m2} m/s. Noor startar vid 0 m och springer ${v.m1} m/s.` },
  { a: 'Solrosen', b: 'Tomaten', xu: 'veckor', per: 'vecka', u: 'cm', ask: 'Efter hur många veckor är plantorna lika höga?',
    gen() { const m1 = rnd(6, 10), m2 = rnd(2, 4), xs = rnd(3, 8), p = rnd(5, 15); return { p, m1, r: p + (m1 - m2) * xs, m2, xs }; },
    text: (v) => `Solrosen är ${v.p} cm och växer ${v.m1} cm i veckan. Tomatplantan är ${v.r} cm och växer ${v.m2} cm i veckan.` },
  { a: 'Ljus A', b: 'Ljus B', xu: 'timmar', per: 'timme', u: 'cm', ask: 'Efter hur många timmar är ljusen lika långa?',
    gen() { for (;;) { const m1 = rnd(3, 5), m2 = rnd(1, 2), xs = rnd(2, 6), left = rnd(m1, 9); const r = left + m2 * xs, p = r + (m1 - m2) * xs; if (p <= 40) return { p, m1: -m1, r, m2: -m2, xs }; } },
    text: (v) => `Ljus A är ${v.p} cm och brinner ner ${-v.m1} cm i timmen. Ljus B är ${v.r} cm och brinner ner ${-v.m2} cm i timmen.` },
  { a: 'Spel A', b: 'Spel B', xu: 'månader', per: 'månad', u: 'kr', ask: 'Efter hur många månader har spelen kostat lika mycket?',
    gen() { const m1 = pick([79, 99, 129]), m2 = pick([0, 19, 29]), xs = rnd(3, 10); return { p: 0, m1, r: (m1 - m2) * xs, m2, xs }; },
    text: (v) => `Spel A är gratis att ladda ner men kostar ${v.m1} kr i månaden. Spel B kostar ${nf(v.r)} kr att köpa${v.m2 ? ` och ${v.m2} kr i månaden` : ' och sedan inget mer'}.` },
];
// "300 + 50x", "24 − 3x", "6x"
const sideCF = (cst, m) => (!cst ? (m ? coef(m) : '0') : !m ? nf(cst) : `${nf(cst)} ${m < 0 ? MINUS : '+'} ${coefAbs(m)}`);
const valText = (cst, m, x) => (m ? `${cst ? nf(cst) + (m < 0 ? ` ${MINUS} ` : ' + ') : ''}${nf(m)} · ${x}` : nf(cst));
// hide: only the starting points (while the pupil predicts)
function chartSvg(v, c, xmax, xc, met, hide) {
  const L = 46, R = 304, T = 24, B = 168;
  const fA = (x) => v.p + v.m1 * x, fB = (x) => v.r + v.m2 * x;
  const top = Math.max(fA(0), fB(0), fA(xmax), fB(xmax));
  const raw = top / 4, mag = 10 ** Math.floor(Math.log10(raw)); const step = [1, 2, 2.5, 5, 10].map((q) => q * mag).find((q) => q >= raw);
  const ymax = Math.ceil(top / step) * step;
  const X = (x) => L + (R - L) * x / xmax, Y = (y) => B - (B - T) * y / ymax;
  let h = '';
  for (let y = 0; y <= ymax + 1e-9; y += step) h += `<line class="gridl" x1="${L}" x2="${R}" y1="${Y(y)}" y2="${Y(y)}"/><text class="tick" x="${L - 6}" y="${Y(y) + 4}" text-anchor="end">${nf(y)}</text>`;
  const xs = xmax > 12 ? 2 : 1;
  for (let x = 0; x <= xmax; x += xs) h += `<text class="tick" x="${X(x)}" y="${B + 16}" text-anchor="middle">${x}</text>`;
  h += `<path class="axis" d="M${L} ${T}V${B}H${R}"/><text class="tick" x="${R}" y="${B + 30}" text-anchor="end">x = ${c.xu}</text><text class="tick" x="${L - 6}" y="${T - 12}" text-anchor="end">${c.u}</text>`;
  if (hide) {
    // the names beside the points, pushed apart when the points are close
    let ya = Y(fA(0)) + 4, yb = Y(fB(0)) + 4; const gap = 15 - Math.abs(ya - yb);
    if (gap > 0) { if (ya <= yb) { ya -= gap / 2; yb += gap / 2; } else { ya += gap / 2; yb -= gap / 2; } }
    return h + `<circle class="da" cx="${X(0)}" cy="${Y(fA(0))}" r="6"/><rect class="db" x="${X(0) - 5.5}" y="${Y(fB(0)) - 5.5}" width="11" height="11"/><text class="lname a" x="${X(0) + 12}" y="${Math.min(B - 4, ya)}">${c.a}</text><text class="lname b" x="${X(0) + 12}" y="${Math.min(B - 4, yb)}">${c.b}</text><text class="tick" x="${R}" y="${T + 4}" text-anchor="end">Linjerna visas när du har gissat</text>`;
  }
  h += `<line class="la" x1="${X(0)}" y1="${Y(fA(0))}" x2="${X(xmax)}" y2="${Y(fA(xmax))}"/><line class="lb" x1="${X(0)}" y1="${Y(fB(0))}" x2="${X(xmax)}" y2="${Y(fB(xmax))}"/>`;
  // the names go where the two lines are furthest apart: the higher line's name above it, the lower's below
  const atEnd = Math.abs(fA(xmax) - fB(xmax)) >= Math.abs(fA(0) - fB(0)); const xl = atEnd ? xmax : 0;
  const aHigh = fA(xl) >= fB(xl); const anchor = atEnd ? 'end' : 'start'; const tx = atEnd ? R - 2 : L + 6;
  const ya = Y(fA(xl)) + (aHigh ? -8 : 17), yb = Y(fB(xl)) + (aHigh ? 17 : -8);
  h += `<text class="lname a" x="${tx}" y="${Math.min(B - 4, Math.max(T + 10, ya))}" text-anchor="${anchor}">${c.a}</text><text class="lname b" x="${tx}" y="${Math.min(B - 4, Math.max(T + 10, yb))}" text-anchor="${anchor}">${c.b}</text>`;
  h += `<line class="mark" x1="${X(xc)}" x2="${X(xc)}" y1="${T}" y2="${B}"/>`;
  if (met) h += `<circle class="meet" cx="${X(xc)}" cy="${Y(fA(xc))}" r="11"/>`;
  h += `<circle class="da" cx="${X(xc)}" cy="${Y(fA(xc))}" r="6"/><rect class="db" x="${X(xc) - 5.5}" y="${Y(fB(xc)) - 5.5}" width="11" height="11"/>`;
  return h;
}
function startIkapp() {
  const F = frame('ikapp', 'ik'); const N = 4; const plan = shuffle(IKAPP).slice(0, N).map((q) => ({ c: q })); const res = [];
  let i = 0, got = 0, c, v, xmax, miss, found, guess;
  const lock = (on) => { rng.disabled = on; $('ik-minus').disabled = $('ik-plus').disabled = on; };
  const rng = $('ik-range');
  const fA = (x) => v.p + v.m1 * x, fB = (x) => v.r + v.m2 * x;
  function draw() {
    const x = +rng.value;
    $('ik-svg').innerHTML = chartSvg(v, c, xmax, x, found, !guess && !found);
    $('ik-svg').setAttribute('aria-label', `Diagram: ${c.a} och ${c.b}. Vid x = ${x}: ${c.a} ${nf(fA(x))} ${c.u}, ${c.b} ${nf(fB(x))} ${c.u}.`);
    const gap = fA(x) - fB(x);
    $('ik-read').innerHTML = `<span class="ra">● <b>${c.a}</b>: ${valText(v.p, v.m1, x)} = ${nf(fA(x))} ${c.u}</span><span class="rb">■ <b>${c.b}</b>: ${valText(v.r, v.m2, x)} = ${nf(fB(x))} ${c.u}</span>`
      + `<span class="gap">x = ${x} ${c.xu}: ${gap ? `skillnad ${nf(gap)} ${c.u}` : 'lika!'}</span>`;
  }
  function show() {
    c = plan[i].c; v = c.gen(); miss = false; found = false; guess = null;
    xmax = v.xs + rnd(3, 6);
    if (v.m1 < 0) xmax = Math.min(xmax, Math.floor(v.p / -v.m1), Math.floor(v.r / -v.m2));
    rng.max = xmax; rng.value = 0;
    progress('ikapp-count', res, label(plan, i, N)); clearFb(F.fb); F.next.hidden = true; $('ik-lad').innerHTML = ''; $('ik-choices').innerHTML = '';
    $('ik-text').textContent = (plan[i].again ? 'Igen, med nya tal. ' : '') + c.text(v); $('ik-q').innerHTML = c.ask;
    // predict first (from the text and the start of the graph), then explore with the slider
    const a = Math.floor(xmax / 3), b = Math.floor(2 * xmax / 3);
    const bins = [[0, a], [a + 1, b], [b + 1, xmax]].filter(([lo, hi]) => lo <= hi);
    $('ik-pchoices').innerHTML = bins.map(([lo, hi], j) => `<button type="button" data-j="${j}">${lo === hi ? lo : `${lo}–${hi}`} ${c.xu}</button>`).join('');
    $('ik-pchoices').querySelectorAll('button').forEach((btn) => { btn.onclick = () => {
      guess = bins[+btn.dataset.j]; click(); $('ik-pred').hidden = true; lock(false); $('ik-check').parentElement.hidden = false;
      $('ik-q').innerHTML = `${c.ask} Dra reglaget och se om din gissning håller. Stanna där de är lika.`; draw(); }; });
    $('ik-pred').hidden = false; $('ik-check').parentElement.hidden = true; lock(true); draw();
  }
  rng.oninput = () => { clearFb(F.fb); draw(); };
  $('ik-minus').onclick = () => { rng.value = Math.max(0, +rng.value - 1); clearFb(F.fb); click(); draw(); };
  $('ik-plus').onclick = () => { rng.value = Math.min(xmax, +rng.value + 1); clearFb(F.fb); click(); draw(); };
  $('ik-check').onclick = () => {
    const x = +rng.value;
    if (x !== v.xs) {
      miss = true; G.sk('hint');
      feedback(F.fb, false, `Inte här: ${c.a} ${nf(fA(x))} ${c.u} och ${c.b} ${nf(fB(x))} ${c.u}. Skillnaden är ${nf(Math.abs(fA(x) - fB(x)))} ${c.u}. Prova ett ${x < v.xs ? 'större' : 'mindre'} <i>x</i> – där linjerna korsar varandra.`);
      return;
    }
    found = true; lock(true); $('ik-check').parentElement.hidden = true; draw();
    const hit = guess && v.xs >= guess[0] && v.xs <= guess[1];
    feedback(F.fb, true, `Rätt! Vid <i>x</i> = ${v.xs} har båda ${nf(fA(v.xs))} ${c.u}.${guess ? ` ${hit ? 'Din gissning höll.' : `Du gissade ${guess[0] === guess[1] ? guess[0] : `${guess[0]}–${guess[1]}`} ${c.xu} – jämför: vem började högst och vem ändrades snabbast?`}` : ''} Vilken ekvation säger att de är lika?`);
    $('ik-q').textContent = '';
    const right = `${sideCF(v.p, v.m1)} = ${sideCF(v.r, v.m2)}`;
    const wrong = [`${sideCF(v.p, v.m2)} = ${sideCF(v.r, v.m1)}`, `${sideCF(v.p, v.m1)} = ${nf(v.r)}`, `${coef(v.m1)} = ${sideCF(v.p + v.r, v.m2)}`]
      .filter((q, j, all) => q !== right && all.indexOf(q) === j).slice(0, 2);
    choices($('ik-choices'), [eqh(right), ...wrong.map(eqh)], (first) => {
      const ok = first && !miss;
      if (!plan[i].again) { if (ok) got++; res.push(ok); comeback(plan, i, !ok, { c }); }
      progress('ikapp-count', res, label(plan, i, N));
      feedback(F.fb, true, `Rätt! Uttrycket för ${c.a} = uttrycket för ${c.b}. Löst steg för steg:`);
      $('ik-lad').innerHTML = ladder(solve([v.m1, v.p, v.m2, v.r]));
      reveal(F.next); F.next.textContent = i < plan.length - 1 ? 'Nästa uppgift' : 'Se resultatet';
    }, () => { miss = true; feedback(F.fb, false, `Inte riktigt. Varje sida är ett uttryck: det man har från början och hur mycket det ändras per ${c.per}. ${c.a} börjar på ${nf(v.p)} och ändras med ${sn(v.m1)} per ${c.per}.`); });
  };
  F.next.onclick = () => { i++; if (i < plan.length) show(); else F.end(got, N, 'uppgifter rätt på första försöket.'); };
  show();
}

// ---------- Station 5: find the mistake ----------
function felTask(noErr) {
  for (;;) {
    const s0 = stegTask(pick([1, 2, 2, 3, 4])); const lines = solve(s0);
    if (lines.length < 3) continue;
    const v = xval(s0);
    if (noErr) return { lines, bad: -1, s0, v, why: '' };
    const k = rnd(1, lines.length - 1); const o = lines[k].o; const prev = lines[k - 1].s; const good = lines[k].s;
    let w = [...good], why;
    if (o.t === 'x') {
      const j = good[0] !== 0 ? 0 : 2; w[j] = prev[j] - o.k;
      if (!w[j]) continue;
      why = `${eqh(coef(prev[j]))} ${eqh(opLabel(o))} blir ${eqh(coef(good[j]))}, inte ${eqh(coef(w[j]))}.`;
    } else if (o.t === 'c') {
      const j = good[0] !== 0 ? 3 : 1;
      if (Math.random() < 0.5) { w[j] = prev[j] - o.k; why = `På andra sidan ska det också stå ${opLabel(o)}: ${sn(prev[j])} ${opLabel(o)} = ${sn(good[j])}, inte ${sn(w[j])}.`; }
      else { w[j] = prev[j]; why = `${opLabel(o)} gjordes bara på ena sidan. Samma sak måste göras på båda sidor: ${sn(prev[j])} ${opLabel(o)} = ${sn(good[j])}.`; }
    } else {
      const j = good[0] !== 0 ? 3 : 1; const m = prev[j];
      w[j] = Math.random() < 0.5 ? m - o.k : m * o.k;
      why = `${eqh(eqs(prev))} betyder att ${sn(o.k)} · <i>x</i> är ${sn(m)}. Dela med ${par(o.k)}: <i>x</i> = ${sn(m)} / ${par(o.k)} = ${sn(good[j])}.`;
    }
    if (w.every((q, j) => q === good[j])) continue;
    const rest = solve(w).slice(1); const last = rest.length ? rest[rest.length - 1].s : w;
    if (!isDone(last)) continue;
    const fv = last[0] === 1 ? last[3] : last[1];
    if (!Number.isInteger(fv) || fv === v || Math.abs(fv) > 99) continue;
    return { lines: [...lines.slice(0, k), { s: w, o }, ...rest], bad: k, s0, v, fv, why };
  }
}
function startFelet() {
  const F = frame('felet', 'fe'); const N = 6; const none = rnd(1, N - 1);
  const plan = Array.from({ length: N }, (_, k) => ({ none: k === none })); const res = [];
  let i = 0, got = 0, t, miss, over;
  function show() {
    t = felTask(plan[i].none); miss = false; over = false; clearFb(F.fb); F.next.hidden = true; $('fe-ok').disabled = false;
    progress('felet-count', res, label(plan, i, N));
    $('fe-q').innerHTML = (plan[i].again ? '<b>Igen</b> – en ny lösning att granska. ' : '') + 'En elev har löst ekvationen. Högst en rad är fel. Tryck på raden där felet görs – eller på "Allt stämmer".';
    const box = $('fe-lines'); box.innerHTML = '';
    t.lines.forEach((ln, j) => {
      const nx = t.lines[j + 1];
      const b = document.createElement('button'); b.type = 'button'; b.className = 'lnbtn';
      b.innerHTML = `<span class="n">${j + 1}</span><span class="e">${eqh(eqs(ln.s))}</span><span class="o">${nx ? '| ' + eqh(opLabel(nx.o)) : ''}</span>`;
      b.setAttribute('aria-label', `Rad ${j + 1}: ${eqs(ln.s)}`);
      b.onclick = () => answer(j, b); box.append(b);
    });
  }
  function done(ok, html) {
    over = true; const right = ok && !miss;
    if (!plan[i].again) { if (right) got++; res.push(right); comeback(plan, i, !right, { none: false }); }
    progress('felet-count', res, label(plan, i, N));
    feedback(F.fb, ok, html); $('fe-ok').disabled = true;
    reveal(F.next); F.next.textContent = i < plan.length - 1 ? 'Nästa lösning' : 'Se resultatet';
  }
  function answer(j, b) {
    if (over) return;
    if (j === t.bad) {
      b.classList.add('bad');
      const fix = document.createElement('span'); fix.className = 'fix'; fix.innerHTML = `Rätt rad: ${eqh(eqs(solve(t.s0)[j].s))}`; b.append(fix);
      done(true, `Rätt – felet görs på rad ${j + 1}. ${t.why} Rätt svar är <i>x</i> = ${sn(t.v)}.`);
      return;
    }
    miss = true; G.sk('hint');
    if (j === 0) { feedback(F.fb, false, 'Rad 1 är uppgiften – den är rätt. Gör varje steg själv och jämför med nästa rad.'); return; }
    b.classList.add('okline');
    feedback(F.fb, false, t.bad < 0 ? `Rad ${j + 1} stämmer. Sätt in svaret i första raden och kontrollera hela lösningen.` : `Rad ${j + 1} stämmer. Leta vidare – gör steget själv och jämför.`);
  }
  $('fe-ok').onclick = () => {
    if (over) return;
    if (t.bad < 0) { done(true, `Rätt – allt stämmer. ${checkLine(t.s0, t.v)}`); return; }
    miss = true; G.sk('hint');
    const [a, b, c, d] = t.s0;
    feedback(F.fb, false, `Det finns ett fel. Sätt in svaret <i>x</i> = ${sn(t.fv)} i första raden: VL = ${sn(z(a * t.fv + b))} och HL = ${sn(z(c * t.fv + d))} – sidorna blir inte lika.`);
  };
  F.next.onclick = () => { i++; if (i < plan.length) show(); else F.end(got, N, 'lösningar granskade rätt på första försöket.'); };
  show();
}

// ---------- The quiz: mixed questions; one that goes wrong is explained and comes back at the end ----------
function startQuiz() {
  const N = 8; const plan = shuffle(BANK).slice(0, N).map((q) => ({ q })); const res = [];
  let i = 0, got = 0;
  const box = $('q-choices'), fb = $('q-fb'), nx = $('q-next');
  function show() {
    const [text, ...rest] = plan[i].q; const answers = rest.slice(0, -1); const why = rest[rest.length - 1]; const again = plan[i].again;
    progress('q-count', res, label(plan, i, N));
    $('q-text').innerHTML = text; clearFb(fb); nx.hidden = true;
    choices(box, answers, (first) => {
      if (!again) { if (first) got++; res.push(first); comeback(plan, i, !first, { q: plan[i].q }); }
      progress('q-count', res, label(plan, i, N));
      feedback(fb, true, `Rätt! ${why}`); reveal(nx); nx.textContent = i < plan.length - 1 ? 'Nästa fråga' : 'Se resultatet';
    }, () => feedback(fb, false, `Inte riktigt. ${why}${again ? '' : ' Frågan kommer tillbaka senare i omgången.'}`));
  }
  nx.onclick = () => {
    if (++i < plan.length) { show(); return; }
    $('q-count').textContent = ''; $('q-text').textContent = ''; nx.hidden = true; clearFb(fb);
    finish('quiz', got, N, box, endText('quiz', got, N, got === N ? 'rätt på första försöket – full pott!' : 'rätt på första försöket.'));
  };
  show();
}

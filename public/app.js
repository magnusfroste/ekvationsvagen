/* app.js – Ekvationsvågen. Linjära ekvationer och enkla andragradsekvationer
   som en balansvåg: barnet gör samma sak på båda sidor tills x står ensamt.
   Matematik åk 7–9 (Lgr22: metoder för att lösa linjära ekvationer och enkla
   andragradsekvationer). Allt ritas i kod. Ingen talsyntes – bara mp3 via
   window.__rost. */
(function () {
  'use strict';
  var D = window.LF;
  var $ = function (s) { return document.querySelector(s); };

  var S = { niva: 0, i: 0, stjarnor: [0, 0, 0], fel: 0, klar: false, ljud: true, anim: 0, idle: null };
  var stilla = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function tala(text) {
    if (!S.ljud || !text) return;
    if (window.__rost && window.__rost(text)) return;
    console.warn('saknar mp3:', text);
  }
  function skicka(ev, extra) {
    if (window.skolappar && window.skolappar.event) window.skolappar.event(ev, extra);
  }

  /* ---------- Kotten ---------- */
  function kotten(uttryck) {
    var mun = {
      glad: 'M40 62 q20 16 40 0', tanker: 'M44 64 q16 8 32 -2',
      hejar: 'M38 60 q22 22 44 0', firar: 'M36 58 q24 26 48 0',
      nyfiken: 'M46 64 a10 10 0 0 0 20 0'
    }[uttryck] || 'M40 62 q20 16 40 0';
    var blick = uttryck === 'tanker' ? 'translate(-4,-3)' : uttryck === 'nyfiken' ? 'translate(4,2)' : '';
    return '<svg viewBox="0 0 120 120" role="img" aria-label="Kotten">' +
      '<ellipse cx="60" cy="46" rx="30" ry="34" fill="#8A5A33"/>' +
      '<ellipse cx="60" cy="40" rx="24" ry="26" fill="#A97245"/>' +
      '<path d="M30 30 q6 -18 20 -14 q-2 12 -8 18z" fill="#8A5A33"/>' +
      '<path d="M90 30 q-6 -18 -20 -14 q2 12 8 18z" fill="#8A5A33"/>' +
      '<circle cx="60" cy="86" r="20" fill="#8A5A33"/>' +
      '<circle cx="60" cy="84" r="16" fill="#A97245"/>' +
      '<g transform="' + blick + '">' +
      '<circle cx="48" cy="44" r="9" fill="#fff"/><circle cx="72" cy="44" r="9" fill="#fff"/>' +
      '<circle cx="48" cy="45" r="4.6" fill="#2C2A26"/><circle cx="72" cy="45" r="4.6" fill="#2C2A26"/>' +
      '</g>' +
      '<circle cx="36" cy="58" r="4" fill="#E7A98F" opacity=".7"/>' +
      '<circle cx="84" cy="58" r="4" fill="#E7A98F" opacity=".7"/>' +
      '<path d="' + mun + '" stroke="#5C3A20" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '</svg>';
  }

  /* ---------- canvas ---------- */
  var duk, ctx, scen, W = 0, H = 0;

  function layout() {
    if (!scen) return;
    var r = scen.getBoundingClientRect();
    if (!r.width || !r.height) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    duk.width = Math.round(W * dpr);
    duk.height = Math.round(H * dpr);
    duk.style.width = W + 'px';
    duk.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    rita();
  }

  function niva() { return D.nivaer[S.niva]; }
  function uppgift() { return niva().uppgifter[S.i]; }
  function nu() { return S.lage; }

  function text(t, x, y, storlek, farg, just) {
    ctx.fillStyle = farg || '#2C2A26';
    ctx.font = '700 ' + Math.round(storlek) + 'px system-ui, sans-serif';
    ctx.textAlign = just || 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(t, x, y);
  }

  /* en bricka: x-bricka (grön) eller talbricka (ockra) */
  function bricka(cx, cy, etikett, art, fs, skala) {
    skala = skala == null ? 1 : skala;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(skala, skala);
    ctx.font = '700 ' + Math.round(fs) + 'px system-ui, sans-serif';
    var bredd = ctx.measureText(etikett).width + fs * 1.0;
    var hojd = fs * 1.7;
    var fyll = art === 'x' ? '#DCEAE4' : '#F6E3D6';
    var linje = art === 'x' ? '#2F6F5E' : '#B4643F';
    ctx.fillStyle = fyll;
    ctx.strokeStyle = linje;
    ctx.lineWidth = Math.max(2, fs * 0.09);
    ctx.beginPath();
    ctx.roundRect(-bredd / 2, -hojd / 2, bredd, hojd, fs * 0.34);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = linje;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(etikett, 0, fs * 0.04);
    ctx.restore();
    return bredd;
  }

  function breddAv(etikett, fs) {
    ctx.font = '700 ' + Math.round(fs) + 'px system-ui, sans-serif';
    return ctx.measureText(etikett).width + fs * 1.0;
  }

  /* brickorna på en vågskål */
  function brickor(sida, st, cx, cy, fs, skala) {
    var lista = [];
    if (st.sq) {
      lista.push({ t: 'x²', art: 'x' });
    } else {
      if (sida === 'vanster') {
        if (st.a > 0) lista.push({ t: st.a === 1 ? 'x' : st.a + 'x', art: 'x' });
        if (st.b !== 0) lista.push({ t: (st.b > 0 ? '+' : '−') + Math.abs(st.b), art: 'tal' });
      } else {
        if (st.c > 0) lista.push({ t: st.c === 1 ? 'x' : st.c + 'x', art: 'x' });
        if (st.d !== 0 || (st.c === 0 && st.a !== 1)) lista.push({ t: (st.d > 0 ? '+' : '−') + Math.abs(st.d), art: 'tal' });
      }
    }
    if (!lista.length) return;
    var mellan = fs * 0.45;
    var summa = 0;
    lista.forEach(function (b, k) { summa += breddAv(b.t, fs) + (k ? mellan : 0); });
    var x = cx - summa / 2;
    lista.forEach(function (b) {
      var w = breddAv(b.t, fs);
      bricka(x + w / 2, cy, b.t, b.art, fs, skala);
      x += w + mellan;
    });
  }

  function ekvationsText(st) {
    function sida(k, n) {
      var ut = [];
      if (st.sq) ut.push('x²');
      else {
        if (k > 0) ut.push(k === 1 ? 'x' : k + 'x');
        if (n !== 0 || k === 0) ut.push((n < 0 ? '−' : k > 0 ? '+' : '') + Math.abs(n));
      }
      return ut.join(' ');
    }
    return sida(st.a, st.b) + ' = ' + sida(st.c, st.d);
  }

  function rita() {
    if (!ctx || !W || !H) return;
    ctx.clearRect(0, 0, W, H);

    var st = S.lage || uppgift().st;
    var cx = W / 2;
    var py = H * 0.26;
    var bas = H * 0.90;
    /* balken får aldrig bli så lång att skålarna hamnar utanför duken */
    var L = Math.min(W * 0.30, H * 0.52, (W / 2 - W * 0.03) / 1.775);
    var panY = py + H * 0.24;
    var panW = Math.min(L * 1.55, W * 0.44);
    var fs = Math.max(13, Math.min(28, Math.min(W, H) * 0.085));

    /* animerad skala vid ett lyckat drag */
    var k = 1;
    if (S.anim && !stilla) {
      var t = (Date.now() - S.anim) / 280;
      if (t < 1) k = 0.82 + 0.18 * Math.min(1, t) + Math.sin(Math.min(1, t) * Math.PI) * 0.08;
    }

    /* stativ */
    ctx.strokeStyle = '#B9A78F';
    ctx.lineWidth = Math.max(3, W * 0.008);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, py);
    ctx.lineTo(cx, bas - H * 0.03);
    ctx.stroke();
    ctx.fillStyle = '#B9A78F';
    ctx.beginPath();
    ctx.roundRect(cx - W * 0.10, bas - H * 0.045, W * 0.20, H * 0.035, H * 0.014);
    ctx.fill();

    /* balk */
    ctx.strokeStyle = '#A97245';
    ctx.lineWidth = Math.max(6, H * 0.022);
    ctx.beginPath();
    ctx.moveTo(cx - L, py);
    ctx.lineTo(cx + L, py);
    ctx.stroke();

    /* pivå */
    ctx.fillStyle = '#8A5A33';
    ctx.beginPath();
    ctx.arc(cx, py, Math.max(6, H * 0.026), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FBF3EA';
    ctx.beginPath();
    ctx.arc(cx, py, Math.max(3, H * 0.012), 0, Math.PI * 2);
    ctx.fill();

    /* skålar med linor */
    [-1, 1].forEach(function (sida) {
      var px = cx + sida * L;
      ctx.strokeStyle = '#C4B39B';
      ctx.lineWidth = Math.max(2, W * 0.0035);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - panW * 0.42, panY);
      ctx.moveTo(px, py);
      ctx.lineTo(px + panW * 0.42, panY);
      ctx.stroke();

      ctx.fillStyle = '#F4E8D8';
      ctx.strokeStyle = '#C4B39B';
      ctx.lineWidth = Math.max(2, W * 0.0035);
      ctx.beginPath();
      ctx.moveTo(px - panW / 2, panY);
      ctx.lineTo(px + panW / 2, panY);
      ctx.quadraticCurveTo(px + panW / 2, panY + H * 0.075, px, panY + H * 0.075);
      ctx.quadraticCurveTo(px - panW / 2, panY + H * 0.075, px - panW / 2, panY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      brickor(sida < 0 ? 'vanster' : 'hoger', st, px, panY - fs * 1.25, fs, k);
    });

    /* ekvationen i klartext under vågen */
    text(ekvationsText(st), cx, bas - H * 0.11, Math.max(15, Math.min(30, H * 0.072)), '#6E6152');

    if (S.klar && !st.sq && st.a === 1 && st.c === 0) {
      text('x = ' + st.d, cx, bas - H * 0.005, Math.max(17, Math.min(34, H * 0.082)), '#2F6F5E');
    } else if (S.klar && st.sq) {
      text('x² = ' + st.d, cx, bas - H * 0.005, Math.max(17, Math.min(34, H * 0.082)), '#6E6152');
    }
  }

  /* ---------- spel ---------- */
  function visaPrickar() {
    var box = $('#prickar');
    box.innerHTML = '';
    niva().uppgifter.forEach(function (_, k) {
      var i = document.createElement('i');
      if (k < S.i || (k === S.i && S.klar)) i.className = 'gjord';
      else if (k === S.i) i.className = 'nu';
      box.appendChild(i);
    });
  }

  function ritaKort() {
    var rad = $('#kort');
    rad.innerHTML = '';
    var st = S.lage;
    if (D.klart(st)) return;
    var rattE = D.etikett(D.ratt(st));
    D.kort(st).forEach(function (op) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = D.etikett(op);
      b.setAttribute('aria-label', 'Gör ' + b.textContent + ' på båda sidor');
      if (b.textContent === rattE) b.dataset.ratt = '1';
      b.addEventListener('click', function () { tryck(op, b); });
      rad.appendChild(b);
    });
  }

  function startaBild(tyst) {
    var u = uppgift();
    S.fel = 0; S.klar = false;
    S.lage = JSON.parse(JSON.stringify(u.st));
    $('#svarText').textContent = D.FRASER.uppdrag;
    $('#svarText').className = 'svar';
    var kk = $('#kotte');
    kk.innerHTML = kotten('tanker');
    kk.className = 'kotte liten';
    ritaKort();
    visaPrickar();
    layout();
    if (!tyst) tala(D.FRASER.uppdrag);
    passa();
  }

  /* pulsera rätt kort om barnet tvekar länge */
  function passa() {
    if (S.idle) clearTimeout(S.idle);
    S.idle = setTimeout(function () {
      if (S.klar) return;
      var b = document.querySelector('#kort button[data-ratt="1"]');
      if (b) b.classList.add('pulse');
    }, 9000);
  }

  function tryck(op, knapp) {
    if (S.klar) return;
    if (S.idle) clearTimeout(S.idle);
    var st = S.lage;
    var ratt = D.ratt(st);
    if (D.etikett(op) === D.etikett(ratt)) {
      S.lage = D.ny(st, op);
      S.anim = Date.now();
      knapp.classList.add('ratt');
      Array.prototype.forEach.call(document.querySelectorAll('#kort button'), function (b) {
        b.classList.remove('pulse');
        b.disabled = true;
      });
      var mening = D.mening(st);
      tala(mening);
      if (D.klart(S.lage)) {
        S.klar = true;
        if (S.fel === 0) {
          S.stjarnor[S.niva] += 1;
          $('#stjarnText').textContent = S.stjarnor[S.niva];
        }
        $('#svarText').textContent = uppgift().bra;
        $('#svarText').className = 'svar ratt';
        var kk = $('#kotte');
        kk.innerHTML = kotten('firar'); kk.className = 'kotte liten hopp';
        tala(uppgift().bra);
        skicka('round_done', Math.round(((S.niva * 5 + S.i + 1) / D.ANTAL) * 100));
        visaPrickar();
        layout();
        setTimeout(function () { if (S.klar) stegaVidare(); }, 3600);
      } else {
        $('#svarText').textContent = mening;
        $('#svarText').className = 'svar';
        layout();
        setTimeout(function () {
          if (S.klar) return;
          ritaKort();
          passa();
        }, 320);
      }
      return;
    }

    /* fel drag: balansen hade hållits, men x blir inte ensamt */
    S.fel += 1;
    knapp.classList.add('felval');
    setTimeout(function () { knapp.classList.remove('felval'); }, 600);
    if (S.fel === 1) {
      $('#svarText').textContent = niva().fel1;
      $('#svarText').className = 'svar';
      tala(niva().fel1);
      passa();
      return;
    }
    var hint = D.mening(st);
    $('#svarText').textContent = hint;
    $('#svarText').className = 'svar';
    tala(hint);
    skicka('hint');
    var r = document.querySelector('#kort button[data-ratt="1"]');
    if (r) r.classList.add('pulse');
  }

  function stegaVidare() {
    S.i += 1;
    if (S.i >= niva().uppgifter.length) return klartNiva();
    startaBild();
  }

  function klartNiva() {
    var sista = S.niva === D.nivaer.length - 1;
    $('#ruta').hidden = false;
    $('#rutaKotte').innerHTML = kotten(sista ? 'firar' : 'hejar');
    $('#rutaText').textContent = sista ? D.FRASER.klar : D.FRASER.klarniva;
    var summa = S.stjarnor.reduce(function (a, b) { return a + b; }, 0);
    $('#rutaSiffra').textContent = 'Du har ' + summa + ' av ' + D.ANTAL + ' stjärnor';
    $('#rutaKnapp').textContent = sista ? '↺' : '▶';
    tala(sista ? D.FRASER.klar : D.FRASER.klarniva);
  }

  function startaNiva(nr, tyst) {
    S.niva = nr; S.i = 0;
    skicka('level', nr + 1);
    $('#nivaKnapp').textContent = niva().namn;
    $('#ruta').hidden = true;
    $('#stjarnText').textContent = S.stjarnor[nr];
    startaBild(tyst);
    if (!tyst) tala(niva().intro);
  }

  function starta() {
    $('#startskarm').hidden = true;
    $('#hud').hidden = false;
    $('#spel').hidden = false;
    startaNiva(0);
    layout();
    tala(D.FRASER.start);
    skicka('round_start');
  }

  function init() {
    duk = $('#duk'); ctx = duk.getContext('2d'); scen = $('#scen');
    $('#startkotte').innerHTML = kotten('glad');
    $('#spela').addEventListener('click', starta);
    $('#ljud').addEventListener('click', function () {
      S.ljud = !S.ljud;
      this.textContent = S.ljud ? '🔊' : '🔇';
      this.setAttribute('aria-pressed', S.ljud ? 'true' : 'false');
      this.setAttribute('aria-label', S.ljud ? 'Stäng av ljudet' : 'Sätt på ljudet');
      if (!S.ljud) { if (window.__rostStopp) window.__rostStopp(); skicka('sound_off'); }
    });
    $('#rutaKnapp').addEventListener('click', function () {
      var sista = S.niva === D.nivaer.length - 1;
      if (sista) { S.stjarnor = [0, 0, 0]; startaNiva(0); }
      else startaNiva(S.niva + 1);
    });
    $('#nivaKnapp').addEventListener('click', function () {
      startaNiva((S.niva + 1) % D.nivaer.length);
    });
    window.addEventListener('resize', layout);
    window.__game = {
      S: S, startaNiva: startaNiva, tryck: tryck, rita: rita,
      niva: niva, uppgift: uppgift, layout: layout
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
    layout();
    setInterval(function () { if (S.anim && Date.now() - S.anim < 400) rita(); }, 90);
  }
  document.addEventListener('DOMContentLoaded', init);
})();

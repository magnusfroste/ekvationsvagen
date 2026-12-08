/* data.js – Ekvationsvågen. Uppgifterna är ekvationer av formen
   a·x + b = c·x + d med heltal, plus två enkla andragradsekvationer.
   Alla tal är valda så att varje steg går jämnt ut; appen räknar själv fram
   vilket drag som är rätt, så inget facit kan hamna i otakt med uppgiften. */
(function (rot) {
  'use strict';

  var ANTAL = 15;

  /* ---------- räkning på ekvationen ---------- */
  /* st = {a, b, c, d}  =>  a·x + b = c·x + d
     st = {sq: 1, d}    =>  x² = d                                        */

  function byt(s) { return { a: s.c, b: s.d, c: s.a, d: s.b }; }

  /* alla ekvationer normaliseras: x ska stå på vänstra sidan, med störst koefficient */
  function norm(s) {
    if (s.sq) return s;
    var t = { a: s.a, b: s.b, c: s.c, d: s.d };
    if (t.c > t.a) t = byt(t);
    return t;
  }

  function ny(s, op) {
    if (s.sq) {
      if (op.t === 'rot') {
        var r = Math.sqrt(s.d);
        if (!Number.isInteger(r)) return null;
        return { a: 1, b: 0, c: 0, d: r };
      }
      /* talen på en x²-ekvation går att räkna på som vilka tal som helst */
      var q = { sq: s.sq, d: s.d };
      if (op.t === '-') q.d -= op.v;
      else if (op.t === '+') q.d += op.v;
      else if (op.t === '/') { q.sq /= op.v; q.d /= op.v; }
      else if (op.t === '*') { q.sq *= op.v; q.d *= op.v; }
      else return null;
      return q;
    }
    var t = { a: s.a, b: s.b, c: s.c, d: s.d };
    if (op.t === '-') { t.b -= op.v; t.d -= op.v; }
    else if (op.t === '+') { t.b += op.v; t.d += op.v; }
    else if (op.t === '/') { t.a /= op.v; t.b /= op.v; t.c /= op.v; t.d /= op.v; }
    else if (op.t === '*') { t.a *= op.v; t.b *= op.v; t.c *= op.v; t.d *= op.v; }
    else if (op.t === '-x') { t.a -= op.v; t.c -= op.v; }
    else if (op.t === '+x') { t.a += op.v; t.c += op.v; }
    else return null;
    return t;
  }

  function giltig(s, op) {
    var t = ny(s, op);
    if (!t) return false;
    if (t.sq) {
      return Number.isInteger(t.sq) && t.sq >= 1 && Number.isInteger(t.d) &&
        !(op.t === 'rot' && t.a === 1 && t.c === 0);
    }
    if (!Number.isInteger(t.a) || !Number.isInteger(t.b) ||
        !Number.isInteger(t.c) || !Number.isInteger(t.d)) return false;
    /* x måste finnas kvar på vänster sida och aldrig med negativt antal */
    if (t.a < 1 || t.c < 0) return false;
    return true;
  }

  function klart(s) {
    return !s.sq && s.a === 1 && s.b === 0 && s.c === 0;
  }

  /* det drag som gör x ensamt, givet läget just nu */
  function ratt(s) {
    if (s.sq) return { t: 'rot' };
    if (s.c > 0) return { t: '-x', v: s.c };
    if (s.b > 0) return { t: '-', v: s.b };
    if (s.b < 0) return { t: '+', v: -s.b };
    return { t: '/', v: s.a };
  }

  function etikett(op) {
    if (op.t === 'rot') return '√';
    if (op.t === '-') return '−' + op.v;
    if (op.t === '+') return '+' + op.v;
    if (op.t === '/') return '÷' + op.v;
    if (op.t === '*') return '×' + op.v;
    if (op.t === '-x') return op.v === 1 ? '−x' : '−' + op.v + 'x';
    if (op.t === '+x') return op.v === 1 ? '+x' : '+' + op.v + 'x';
    return '?';
  }

  /* fyra kort: rätt drag först, sedan tre som håller balansen men inte hjälper */
  function kort(s) {
    var r = ratt(s);
    var ut = [r];
    var v = r.v || 0;
    var prov;
    if (r.t === 'rot') {
      prov = [{ t: '*', v: 2 }, { t: '+', v: 7 }, { t: '-', v: 7 }, { t: '/', v: 7 }];
    } else if (r.t === '-x') {
      prov = [{ t: '+x', v: v }, { t: '-', v: v }, { t: '+', v: v }, { t: '-x', v: v + 1 }];
    } else {
      prov = [{ t: '+', v: v }, { t: '-', v: v }, { t: '/', v: v }, { t: '*', v: v }];
    }
    prov.forEach(function (op) {
      if (ut.length >= 4) return;
      if (etikett(op) === etikett(r)) return;
      if (!giltig(s, op)) return;
      if (ny(s, op).a === s.a && ny(s, op).b === s.b && ny(s, op).c === s.c && ny(s, op).d === s.d) return;
      if (ut.some(function (o) { return etikett(o) === etikett(op); })) return;
      ut.push(op);
    });
    [{ t: '-', v: 1 }, { t: '+', v: 1 }, { t: '-', v: 2 }, { t: '+', v: 2 }].forEach(function (op) {
      if (ut.length >= 4) return;
      if (!giltig(s, op)) return;
      if (ut.some(function (o) { return etikett(o) === etikett(op); })) return;
      ut.push(op);
    });
    return ut;
  }

  /* den mening som hör till draget – används både som ledtråd och som förklaring */
  function mening(s) {
    var r = ratt(s);
    if (r.t === 'rot') return 'Dra kvadratroten ur båda sidor.';
    if (r.t === '-x') return r.v === 1 ? 'Ta bort x från båda sidor.' : 'Ta bort ' + r.v + ' x från båda sidor.';
    if (r.t === '-') return 'Ta bort ' + r.v + ' från båda sidor.';
    if (r.t === '+') return 'Lägg till ' + r.v + ' på båda sidor.';
    if (r.t === '/') return 'Dela båda sidor med ' + r.v + '.';
    return '';
  }

  /* ---------- uppgifterna ---------- */
  function up(a, b, c, d) { return norm({ a: a, b: b, c: c, d: d }); }
  function sq(d) { return { sq: 1, d: d }; }

  var nivaer = [
    {
      namn: 'Ett steg',
      intro: 'Nivå ett. Ett enda drag räcker. Gör x ensamt!',
      fel1: 'Balansen hålls, men x blir inte ensamt. Prova ett annat kort.',
      uppgifter: [
        { st: up(1, 7, 0, 12), svar: 5, bra: 'Du tar bort 7 från båda sidor. Kvar är x = 5.' },
        { st: up(1, -4, 0, 9), svar: 13, bra: 'Du lägger till 4 på båda sidor. Kvar är x = 13.' },
        { st: up(1, 3, 0, 10), svar: 7, bra: 'Du tar bort 3 från båda sidor. Kvar är x = 7.' },
        { st: up(1, -8, 0, 6), svar: 14, bra: 'Du lägger till 8 på båda sidor. Kvar är x = 14.' },
        { st: up(1, 15, 0, 21), svar: 6, bra: 'Du tar bort 15 från båda sidor. Kvar är x = 6.' }
      ]
    },
    {
      namn: 'Två steg',
      intro: 'Nivå två. Oftast behövs två drag. Gör x ensamt!',
      fel1: 'Balansen hålls, men x blir inte ensamt. Prova ett annat kort.',
      uppgifter: [
        { st: up(3, 0, 0, 21), svar: 7, bra: 'Du delar båda sidor med 3. Kvar är x = 7.' },
        { st: up(2, 5, 0, 17), svar: 6, bra: 'Du tar bort 5 och delar med 2. Kvar är x = 6.' },
        { st: up(4, -3, 0, 25), svar: 7, bra: 'Du lägger till 3 och delar med 4. Kvar är x = 7.' },
        { st: up(5, 2, 0, 32), svar: 6, bra: 'Du tar bort 2 och delar med 5. Kvar är x = 6.' },
        { st: up(6, 0, 0, 42), svar: 7, bra: 'Du delar båda sidor med 6. Kvar är x = 7.' }
      ]
    },
    {
      namn: 'X på båda sidor',
      intro: 'Nivå tre. Nu finns x på båda sidor. Börja med att ta bort x från ena sidan.',
      fel1: 'Balansen hålls, men x blir inte ensamt. Prova ett annat kort.',
      uppgifter: [
        { st: up(5, -3, 2, 9), svar: 4, bra: 'Du tar bort 2 x, lägger till 3 och delar med 3. Kvar är x = 4.' },
        { st: up(4, 6, 1, 18), svar: 4, bra: 'Du tar bort 1 x, tar bort 6 och delar med 3. Kvar är x = 4.' },
        { st: up(3, 10, 7, -2), svar: 3, bra: 'Du tar bort 3 x, lägger till 2 och delar med 4. Kvar är x = 3.' },
        { st: sq(49), svar: 7, bra: 'Du drar kvadratroten ur båda sidor. Kvar är x = 7. Tänk på att x också kan vara minus 7.' },
        { st: up(2, 8, 6, -4), svar: 3, bra: 'Du tar bort 2 x, lägger till 4 och delar med 4. Kvar är x = 3.' }
      ]
    }
  ];

  var LF = {
    ANTAL: ANTAL,
    nivaer: nivaer,
    FRASER: {
      start: 'Välkommen till Ekvationsvågen. Vikten ska väga lika på båda sidor. Gör x ensamt!',
      uppdrag: 'Tryck på det kort som gör x ensamt.',
      klar: 'Alla nivåer är klara! Du kan lösa ekvationer och du har hållit balansen hela vägen.',
      klarniva: 'Snyggt! Alla fem uppgifter är klara. Nu går vi vidare.',
      stjarna: 'Stjärna! Hela nivån utan ett enda fel.'
    },
    ratt: ratt, giltig: giltig, ny: ny, klart: klart, kort: kort,
    etikett: etikett, mening: mening, norm: norm
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = LF;
  rot.LF = LF;
})(typeof globalThis !== 'undefined' ? globalThis : this);

# Ekvationsvågen (lokal build – EJ publicerad)

Balansvågsspel för linjära ekvationer och enkla andragradsekvationer, Matematik åk 7–9.
Byggt 2026-12-08 i cron-jobbet "Skolappar – ny app (varje timme)".

**Varför den inte publicerades:** kunskapsområdet var redan täckt i katalogen. En sökning i
`list_apps` (admin, limit 200) visar tre godkända appar på samma idé:

| App | URL | Titel | Röst |
|---|---|---|---|
| ekvationsvagen | https://ekvationsvagen.skolappar.org/ | Ekvationsvågen – lös ekvationer steg för steg (skapad 2026-12-04) | ingen mp3, 0 `speechSynthesis` |
| balansvagen | https://balansvagen.skolappar.org/ | Balansvågen — väg lika mycket | ljud/lines.js + rosten.js |
| vaglika | https://vaglika.skolappar.org/ | Väg lika – Kotten och balansvågen, matematik åk 1–3 | ljud/lines.js + rosten.js |

En fjärde rad med samma mekanik hade blivit en dubblett som granskningen ändå avliser.
Appen ligger därför kvar här, färdig och grön i `node verify.cjs`, som ett underlag för att
**ersätta** ekvationsvagen (den är godkänd men helt tyst – ingen mp3 alls) om Magnus vill det.
Ett sådant byte är en granskad ändring av en publicerad app, inte en ny rad.

## Vad som är gjort och verifierat
- `node verify.cjs` → "Allt grönt." (15 uppgifter, 3 nivåer, 43 repliker med mp3 > 400 B,
  inga `speechSynthesis`, ikoner 512×512, kort.png 1200×900)
- Hela sessionen 15/15 stjärnor spelad med äkta touch lokalt (nivå 1–3), felvägen prövad
- 0 px scroll i 1024×768, 768×1024, 390×844, 1440×900
- 43 mp3 begärda i `performance.getEntriesByType('resource')`-loggen vid en nivåstart + ett steg
- `public/kort.png` 1200×900, `ljud/rosten.js` + `ljud/lines.js` på plats

Kör lokalt: `cd public && python3 -m http.server 8788`.

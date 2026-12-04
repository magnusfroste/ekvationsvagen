# Ekvationsvågen

Ekvationer för åk 7–9: likhetstecknet som en våg i balans, att lösa linjära ekvationer steg för steg,
att teckna ekvationer från vardagsproblem och ekvationer med x på båda sidor. Ren HTML, CSS och
JavaScript utan byggsteg och utan paket. Byggd på Skolappars startmall "stationer" (`core.js` är
motorn, innehållet ligger i `app.js`).

## Stationerna
1. **Vågen** – x-paket och vikter på 1 i två skålar. Ta bort samma sak från båda skålarna (knappar,
   eller dra bort saker från vågen); tar man bara från en skål tippar vågen. Till sist delas båda
   sidor i lika många delar. Stegen skrivs som en algebraisk lösning bredvid.
2. **Steg för steg** – välj nästa operation (− 2x, + 7, ÷ 3 …) tills x står ensamt. Fel val får en
   förklaring som pekar på felet (fel tecken, dela för tidigt, 3x betyder 3 · x). Negativa tal och
   x på båda sidor.
3. **Teckna ekvationen** – dra talen ur ett vardagsproblem (smoothies, gymkort, abonnemang, ljus som
   brinner) till rutorna i ekvationen, lös den sedan. 16 problem, fem per omgång.
4. **Vem hinner ikapp?** – två linjer i ett diagram (sparande, abonnemang, löpning, plantor, ljus,
   spel). Dra reglaget till punkten där de är lika, välj ekvationen och se den lösas.
5. **Hitta felet** – en elevs lösning med högst ett fel (tecken, bara ena sidan, fel division). Tryck
   på raden med felet; "Allt stämmer" om den är rätt. Ledtråden är kontroll genom insättning.
6. **Quiz** – åtta frågor ur en bank med 25.

Uppgifterna slumpas (stationerna 1, 2, 4 och 5 genereras). Stjärnor ges för rätt utan omtag.

## Hur appen lär ut (version 1.1)
- **Gissa först, prova sedan.** Första vågen börjar med en förutsägelse: vad händer om man tar en vikt
  bara från vänster skål? Sedan provar eleven och ser vågen tippa. I "Vem hinner ikapp?" gissar eleven
  ungefär när de är lika (bara startpunkterna syns) innan linjerna visas och reglaget går att dra.
- **Exempel, ledtråd, själv.** "Steg för steg" börjar med ett löst exempel som visas ett steg i taget
  med en förklaring per steg. Sedan har eleven en knapp "Ledtråd" som pekar åt rätt håll utan att ge svaret.
- **Det som gick fel kommer tillbaka.** En uppgift som inte blev rätt på första försöket kommer igen i
  slutet av omgången (nya tal eller ett problem av samma sort; i quizet samma fråga). Den räknas inte
  om – poängen är rätt på första försöket. I quizet förklaras ett fel svar direkt.
- **Synlig framgång.** Rubriken visar ✔/✘ för varje uppgift och "3 i rad". En station är klar vid
  alla rätt utom en på första försöket.
- **Avslut.** Varje station slutar med "Det här kan du nu" (kopplat till Lgr22-punkten) och en fråga
  att prata om i klassen.

## Lgr22 (matematik, åk 7–9)
- **MA.7-9.2.1** Matematiska likheter samt hur likhetstecknet används för att teckna ekvationer och funktioner.
- **MA.7-9.2.2** Variablers användning i algebraiska uttryck, formler, ekvationer och funktioner.
- **MA.7-9.2.3** Metoder för att lösa linjära ekvationer och enkla andragradsekvationer (här: linjära).
- **MA.7-9.6.3** Enkla matematiska modeller och hur de kan användas i olika situationer.

Samma lista finns i `curriculum.json` och på skärmen "För läraren".

## Speldata
`window.skolappar?.event(...)`: `round_start` och `level` (stationens nummer 1–6) när en omgång
börjar, `hint` vid ett fel, `round_done` med procent, `sound_off`. Inget annat lämnar enheten;
stjärnor sparas i `localStorage`. Ingen talsyntes; ljuden görs med Web Audio.

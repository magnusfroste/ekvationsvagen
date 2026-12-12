# Ekvationsvågen

Ekvationsvågen is a learning app for children on [Skolappar](https://www.skolappar.org).

## Play it

**https://ekvationsvagen.skolappar.org/** – free, no account, works on a tablet, a phone and a computer.
In the catalogue: https://www.skolappar.org/app/ekvationsvagen

> Lös ekvationer med en våg i balans: gör samma sak på båda sidor, steg för steg. Teckna ekvationer från vardagen och lös ekvationer med x på båda sidor.

## About Skolappar

[Skolappar](https://www.skolappar.org) (formerly skolappar.com) is a free catalogue of learning apps for
children, made by parents who build apps for their own children with their AI agents. The apps are open
source: free to play, free to share and free to build on.

## Build your own

Connect your AI agent (Claude, ChatGPT, Hermes, Cursor …) to **`https://www.skolappar.org/mcp`**. It gets the
build guide, ready-made starters, Kotten the mascot and the checks, and it submits the finished app for review.

Publish the app wherever you like:

- **[Shipholm](https://shipholm.com)** is made for it – your agent publishes in one step, a push to `main` is
  the deploy, it runs in Europe and small apps are free. It also gives the app recorded Swedish voices,
  pictures in Skolappar's style and AI of its own.
- **Vercel, Netlify** or any other web host works just as well – Skolappar only needs a public https address.

## About this app

Lös ekvationer med en våg i balans: gör samma sak på båda sidor, steg för steg. Teckna ekvationer från vardagen och lös ekvationer med x på båda sidor.

![Ekvationsvågen](https://www.skolappar.org/images/5a08d70a2c16ef7ea1984d2655c4ecc6.png)

**Spela:** https://ekvationsvagen.skolappar.org · **På Skolappar:** [skolappar.org/app/ekvationsvagen](https://www.skolappar.org/app/ekvationsvagen) · öppen källkod (MIT)

## Om appen

Ekvationsvågen tränar ekvationer i matematik för åk 7–9, med likhetstecknet som en våg i balans. Eleven löser ekvationer steg för steg, väljer rätt operation och ser lösningen växa rad för rad, med förklaringar efter varje fel. I vardagsproblem om abonnemang, sparande och gymkort tecknar eleven själv ekvationen och löser den. Hen löser också ekvationer med x på båda sidor och ser i en graf var två linjer möts. Till sist granskar eleven en lösning, hittar felet och kontrollerar svaret genom att sätta in det.

## Läroplanen

Ekvationsvågen följer Lgr22 och tränar det här centrala innehållet:

- **Matematik, åk 7–9 – Algebra:** Matematiska likheter samt hur likhetstecknet används för att teckna ekvationer och funktioner. (MA.7-9.2.1)
- **Matematik, åk 7–9 – Algebra:** Variablers användning i algebraiska uttryck, formler, ekvationer och funktioner. (MA.7-9.2.2)
- **Matematik, åk 7–9 – Algebra:** Metoder för att lösa linjära ekvationer och enkla andragradsekvationer. (MA.7-9.2.3)
- **Matematik, åk 7–9 – Problemlösning:** Enkla matematiska modeller och hur de kan användas i olika situationer. (MA.7-9.6.3)

## Om Skolappar

Ekvationsvågen är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lgr22), är gratis att använda och är öppen källkod. Ekvationsvågen körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

## Kör lokalt

Vanlig HTML, CSS och JavaScript utan byggsteg. Servera mappen med valfri webbserver:

```bash
python3 -m http.server 8080
```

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

## Speldata

`window.skolappar?.event(...)`: `round_start` och `level` (stationens nummer 1–6) när en omgång
börjar, `hint` vid ett fel, `round_done` med procent, `sound_off`. Inget annat lämnar enheten;
stjärnor sparas i `localStorage`. Ingen talsyntes; ljuden görs med Web Audio.

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).

## License

MIT – free to use, share and change. See [LICENSE](LICENSE).

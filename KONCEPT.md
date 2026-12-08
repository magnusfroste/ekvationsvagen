# Ekvationsvågen – koncept

**Mål (en sak):** barnet tränar att lösa ekvationer genom att göra samma räkneoperation på båda
sidor om likhetstecknet – och att välja den operation som gör x ensamt.

**Målgrupp:** Matematik åk 7–9 (12–15 år). Touch först, sedan mus/tangentbord.

**Kärnmekanik:** en balansvåg visas på canvas. Vänster skål har x-brickor och talbrickor, höger
skål har tal. Under vågen står ekvationen i klartext. Fyra kort erbjuds ("−7", "+7", "×7", "−1");
ett av dem gör x ensamt. Rätt kort ⇒ vågen tippar aldrig, brickorna animeras, nästa steg. Fel kort
⇒ vågen skakar till, en mening förklarar varför, och efter två fel pulsar rätt kort.

**5-minuterssession:** 3 nivåer × 5 uppgifter = 15 uppgifter.
1. Ett steg (`x + 7 = 12`, `x − 4 = 9`).
2. Två steg (`2x + 5 = 17`, `6x = 42`).
3. x på båda sidor (`5x − 3 = 2x + 9`) och enkla andragradsekvationer (`x² = 49`).

**Belöning barnet kan berätta om:** en stjärna per uppgift som klarats utan fel, max 15, och en
slutskärm som säger hur många stjärnor barnet har – inget som tar slut, ingen tid.

**Vad barnet lär:** att en ekvation är en balans; att subtrahera/addera samma tal på båda sidor;
att dividera med koefficienten; att flytta x-termer till en sida; att dra kvadratroten ur båda led.

**Lgr22 (verbatim ur Skolverkets kursplan, Matematik 7–9):**
- `MA.7-9.2.3` – "Metoder för att lösa linjära ekvationer och enkla andragradsekvationer."
- `MA.7-9.2.1` – "Matematiska likheter samt hur likhetstecknet används för att teckna ekvationer och funktioner."
- `MA.7-9.2.2` – "Variablers användning i algebraiska uttryck, formler, ekvationer och funktioner."

**Varför iPad:** en enda skärm, fyra stora kort (≥64 px höga), ingen scroll, ingen text som barnet
måste läsa för att förstå – uppdraget sägs i hörlurar och står samtidigt kort under vågen.

## Testplan (mätbara krav)

| Krav | Mätning | Utfall |
|---|---|---|
| Allt ryms | `scrollHeight-innerHeight` och `scrollWidth-innerWidth` = 0 vid 1024×768, 768×1024, 390×844, 1440×900, start- och spelskärm | 0/0 i alla åtta mätningar |
| Bara fingrar | hela sessionen med `Input.dispatchTouchEvent` | 15/15 uppgifter, 15/15 stjärnor |
| Alla kort giltiga | varje kort körs genom `giltig()`; rätt kort finns alltid bland de fyra | 15 uppgifter × 4 kort, 0 fel |
| Rätt svar | `svar` i data jämförs med lösningen steg för steg | 0 avvikelser |
| Återkoppling | fel ⇒ förklarande mening, balansen hålls, ny chans; två fel ⇒ rätt kort pulsar | verifierat |
| Ingen talsyntes | `grep speechSynthesis` i all kod | 0 träffar |
| Rösten finns | varje replik appen kan säga har en mp3; mp3 begärs vid spel | 43/43, 5 mp3-anrop vid nivåstart + första steget |
| Ingen inloggning/reklam/länk ut | granskning av DOM | inga |
| Korrekt fakta | ekvationerna genereras ur `{a,b,c,d}` och varje steg kontrolleras numeriskt | 15/15 lösbara |

## Validering
Konceptet är byggt enligt `childrens-game-design` och `skolappar-catalog-mcp`. Ingen separat
granskaragent anropades i den här körningen (delegate_task fanns inte i verktygsuppsättningen);
i stället är varje uppgift maskinellt verifierad i `verify.cjs` och hela sessionen är spelad med
touch i webbläsare.

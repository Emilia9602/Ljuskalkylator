# Beräkningslogik – Ljuskalkylatorn

## 1. Syfte

Det här dokumentet beskriver hur Ljuskalkylatorns beräkningar ska fungera. Det omfattar ingrediensmängder, vaxblandningar, doftfördelning, färgämnen, behållarvolym, materialkostnader och rekommenderade försäljningspriser.

Alla beräkningar ska uppdateras automatiskt när användaren ändrar värden som påverkar resultatet.

Beräkningarna ska göras separat för varje ljusstorlek. Ändringar i en storlek får inte påverka ingrediensinställningarna i andra storlekar.

## 2. Grundläggande beräkningsregler

- Alla ingrediensberäkningar görs internt i gram.
- Vaxmängder visas i gram.
- Doftoljor och färgämnen visas normalt i milliliter.
- Vekar och behållare visas i antal.
- Omvandling mellan gram och milliliter ska göras med materialets densitet.
- Full precision ska behållas internt. Avrundning görs endast när värden visas.
- Saknade uppgifter får aldrig automatiskt behandlas som noll.
- Beräkningar ska göras separat för varje ljusstorlek.

### 2.1 Automatisk omräkning

När användaren ändrar en ingrediens eller en inställning ska alla beroende värden räknas om automatiskt.

Exempelvis ska en ändring av doftmängd kunna påverka vaxmängd, färdig vikt, ingrediensåtgång, materialkostnad och rekommenderat försäljningspris.

Värden och inställningar som inte påverkas av ändringen ska behållas.

## 3. Färdig vikt och ingrediensmängder

Den angivna färdiga vikten ska alltid inkludera:

- Vax.
- Doftolja.
- Färgämnen.

Användaren ska kunna ange färdig vikt för ett helt ljus eller för en enskild del, exempelvis ett lager eller en dekoration.

När färdig vikt anges ska kalkylatorn räkna baklänges för att beräkna hur mycket vax som behövs efter att doftolja och färgämnen har räknats in.

### 3.1 Flera lager och dekorationer

Varje ljusstorlek ska kunna delas upp i valfritt antal lager och dekorationer.

Varje del ska ha:
- Eget namn.
- Egen färdig vikt eller andel av ljusets färdiga vikt.
- Egna vaxtyper och proportioner.
- Egna färgämnen och mängder.
- Egen doftfördelning.

Den sammanlagda vikten av alla delar ska motsvara ljusets färdiga vikt.

## 4. Vaxberäkningar

Användaren ska kunna välja en eller flera vaxtyper för varje lager eller dekoration.

Vaxproportionerna anges i procent och ska tillsammans motsvara 100 % av delens totala vaxmängd.

Varje vaxtyp ska beräknas separat utifrån sin andel.

**Formel:**

`Mängd vaxtyp = Delens totala vaxmängd × vaxtypens andel`

Exempel:

Om en del innehåller 100 g vax och blandningen består av 70 % sojavax och 30 % paraffinvax blir mängderna:

- Sojavax: 70 g.
- Paraffinvax: 30 g.

Varje del ska kunna ha en egen vaxblandning. Ändringar i en dels vaxproportioner ska inte påverka andra delar.

## 5. Doftberäkningar

Ett recept får innehålla högst en doftolja.

Doftprocenten anges i förhållande till den totala vaxmängden för respektive ljusstorlek.

Varje ljusstorlek har sin egen doftprocent och doftfördelning. Ändringar i en storlek får inte påverka doftberäkningarna i andra storlekar.

### 5.1 Total doftmängd

**Formel:**

`Total doftmängd = Total vaxmängd × doftprocent`

Doftprocenten ska anges som procent av vaxmängden, inte av den färdiga ljusvikten.

### 5.2 Fördelning mellan lager och dekorationer

Doften ska kunna fördelas mellan receptets olika delar.

Användaren ska kunna välja mellan:

- Fast mängd i gram.
- Procentuell fördelning av återstående doftmängd.
- Automatisk fördelning.

Fasta gramvärden reserveras först. Den återstående doftmängden fördelas därefter mellan de delar som använder procentuell eller automatisk fördelning.

Om en del har fast doftmängd påverkas den inte när den totala doftprocenten ändras. De automatiska och procentuella mängderna räknas däremot om.

### 5.3 Automatisk fördelning

Om ingen fördelning har angetts ska doften automatiskt fördelas lika mellan alla delar.

Användaren ska kunna justera fördelningen manuellt.

När manuella fördelningsandelar kombineras med automatiska delar ska de manuella delarnas inbördes proportioner bevaras. Automatiska delar ska fördelas lika sinsemellan. De slutliga andelarna ska räknas om så att hela den återstående doftmängden fördelas.

Om en del läggs till ska den ingå i fördelningen. Om en del tas bort ska dess andel fördelas om mellan kvarvarande delar.

Om en dels färdiga vikt ändras ska doftmängderna räknas om utan att den manuella fördelningskvoten ändras.

Om användaren ändrar ett automatiskt beräknat gramvärde manuellt ska värdet övergå till en fast mängd.

Användaren ska kunna återställa en del till automatisk fördelning. Då tas dess fasta gramvärde eller manuella procentinställning bort och delen ingår på nytt i den automatiska fördelningen.

### 5.4 Ändrad doftprocent

När den totala doftprocenten ändras ska:
- Total doftmängd räknas om.
- Fasta gramvärden behållas.
- Återstående doftmängd räknas om.
- Manuella fördelningsproportioner behållas.
- Automatiska mängder räknas om.

Om doftprocenten sätts till 0 ska doftmängden bli 0. Tidigare fördelningsinställningar ska sparas så att de kan användas igen om doftprocenten aktiveras på nytt.

### 5.5 Validering av doftfördelning

Kalkylatorn ska kontrollera att den totala doftmängden är korrekt fördelad.

Om fasta gramvärden överstiger den totala doftmängden ska ett tydligt fel visas med hur många gram fördelningen överskrider tillgänglig mängd.

Om en del av doften saknar fördelning ska en varning visas med hur mycket som återstår.

Manuella värden får aldrig ändras automatiskt för att dölja ett fel.

Om fördelningen är ogiltig ska kalkylatorn inte visa den som en färdig och korrekt fördelning.

## 6. Färgämnen

Varje lager och dekoration ska kunna innehålla flera olika färgämnen.

Färgämnen ska kunna anges i:
- Gram.
- Procent av delens vaxmängd.

Flera färgämnen får kombineras i samma del, både med fasta gramvärden och procentuella mängder.

Procentuella färgmängder beräknas alltid utifrån den aktuella delens vaxmängd, inte hela receptets vaxmängd.

Fasta gramvärden ska behållas när andra ingredienser ändras.

När vaxmängden ändras ska procentuella färgmängder räknas om.

Varje färgämne ska summeras separat för:
- Enskilt lager eller dekoration.
- Varje ljusstorlek.
- Hela receptet.
- Hela produktionsomgången.

## 7. Matematiska formler för ingrediensberäkning

Eftersom färdig vikt inkluderar vax, doftolja och färgämnen måste kalkylatorn räkna baklänges för att få fram rätt vaxmängd.

Beräkningen ska ta hänsyn till att doftmängden beror på den totala vaxmängden.

### 7.1 Variabler

För varje lager eller dekoration används följande variabler:

- `W_i` = delens färdiga vikt.
- `V_i` = delens totala vaxmängd.
- `D_i` = summan av färgämnen som anges i fasta gram.
- `d_i` = summan av procentuella färgämnen, angiven som decimal.
- `G_i` = fast doftmängd i gram för delen.
- `q_i` = delens andel av den återstående doftmängden.
- `p` = total doftprocent för ljusstorleken, angiven som decimal.
- `S` = total vaxmängd för ljusstorleken.
- `F` = total doftmängd.
- `G` = summan av alla fasta doftmängder.
- `R` = återstående doftmängd efter fasta gramvärden.

### 7.2 Total doftmängd

`F = p × S`

`R = F - G`

### 7.3 Doftmängd per del

För en del med fast doftmängd används `G_i`.

För en del med procentuell eller automatisk fördelning används:

`Doftmängd_i = q_i × R`

För en doftfri del används 0 g.

Fördelningsandelarna `q_i` ska tillsammans motsvara 1 för de delar som tar emot den återstående doften.

### 7.4 Färdig vikt per del

Formeln för varje del är:

`W_i = V_i × (1 + d_i) + D_i + G_i + q_i × R`

Vaxmängden kan därmed beräknas som:

`V_i = (W_i - D_i - G_i - q_i × R) / (1 + d_i)`

Eftersom den återstående doften beror på den totala vaxmängden måste kalkylatorn lösa beräkningen för hela ljusstorleken.

### 7.5 Formel för total vaxmängd

För att beräkna total vaxmängd definieras:

`A = Σ((W_i - D_i - G_i + q_i × G) / (1 + d_i))`

`B = Σ(q_i / (1 + d_i))`

Då blir:

`S = A / (1 + p × B)`

Därefter beräknas:

`F = p × S`

`R = F - G`

Varje dels vaxmängd beräknas sedan med:

`V_i = (W_i - D_i - G_i - q_i × R) / (1 + d_i)`

Denna formel tar hänsyn till fasta doftmängder, procentuell fördelning och automatisk fördelning samtidigt.

Om alla delar använder fasta doftmängder finns ingen återstående doft att fördela. Då ska kalkylatorn kontrollera att summan av de fasta mängderna motsvarar den totala doftmängden.

Om doftprocenten är 0 ska doftinställningarna vara inaktiva i beräkningen.

### 7.6 Kontroll av resultatet

Efter beräkningen ska kalkylatorn kontrollera att:

- Summan av alla delars vaxmängder motsvarar den totala vaxmängden.
- Summan av alla doftmängder motsvarar den totala doftmängden.
- Varje dels färdiga vikt stämmer med dess angivna vikt.
- Summan av färdiga vikter motsvarar ljusstorlekens totala färdiga vikt.

## 8. Flera ljusstorlekar och produktionsantal

Ett recept ska kunna innehålla flera ljusstorlekar.

Varje storlek ska ha egna inställningar för:
- Antal ljus.
- Färdig vikt.
- Lager och dekorationer.
- Vaxtyper och proportioner.
- Doftprocent och doftfördelning.
- Färgämnen.
- Behållare och fyllnadsgrad.
- Vekar.
- Materialkostnader och försäljningspris.

Ändringar i en storlek ska inte ändra inställningarna för andra storlekar.

### 8.1 Antal och vikt per ljus

Användaren ska kunna ange antal ljus och färdig vikt per ljus för varje storlek.

När antalet ändras ska den totala materialåtgången och kostnaden räknas om.

Receptets mängder per ljus ska inte ändras när antalet ljus ändras.

### 8.2 Total färdig vikt för hela receptet

Användaren ska även kunna ange en total färdig vikt som ska fördelas mellan flera ljusstorlekar.

Fördelningen ska initialt baseras på respektive storleks kapacitet.

Kapaciteten beräknas som:

`Kapacitet_i = antal_i × behållarvolym_i × fyllnadsgrad_i`

Vikten fördelas proportionellt efter kapaciteten.

Färdig vikt per ljus för en storlek beräknas enligt:

`Vikt per ljus_i = total färdig vikt × (behållarvolym_i × fyllnadsgrad_i) / summan av alla storlekars kapacitet`

Användaren ska därefter kunna justera fördelningen manuellt.

Om den totala vikten ändras efter en manuell fördelning ska proportionerna mellan storlekarna behållas och vikterna skalas om.

Om antalet ljus ändras ska den manuella viktfördelningen behållas så långt det är möjligt. Kalkylatorn ska varna om fördelningen inte längre verkar rimlig i förhållande till behållarnas kapacitet.

## 9. Densitet och volymberäkning

Alla ingrediensberäkningar görs i gram. Volymberäkningar görs med materialens densitet.

Densitet anges i gram per milliliter (g/ml).

### 9.1 Omvandling mellan gram och milliliter

`Volym (ml) = vikt (g) / densitet (g/ml)`

`Vikt (g) = volym (ml) × densitet (g/ml)`

Material som saknar densitet ska inte få ett uppskattat standardvärde.

Om densitet saknas ska beräkningar som kräver den markeras som ofullständiga. Receptet ska fortfarande kunna sparas som utkast.

### 9.2 Densitet för vaxblandningar

När flera vaxtyper blandas ska blandningens densitet beräknas med hänsyn till respektive vaxtyps viktandel.

Formel:

`1 / densitet_blandning = Σ(vaxandel_i / densitet_i)`

Detta motsvarar en viktbaserad beräkning där volymerna antas vara additiva.

Modellen är en beräkningsmässig uppskattning och bör jämföras med faktiska blandningar under praktiska tester.

### 9.3 Färdig volym

Den färdiga blandningens volym ska beräknas utifrån:
- Varje vaxtyps mängd och densitet.
- Doftoljans mängd och densitet.
- Varje färgämnes mängd och densitet.

Den totala volymen beräknas genom att summera ingrediensernas respektive volymer.

Om ett material saknar densitet ska volymberäkningen markeras som ofullständig.

### 9.4 Behållare och fyllnadsgrad

Varje ljusstorlek ska ha en vald behållare med en registrerad volym i milliliter.

Fyllnadsgraden anges separat i procent.

**Formel:**

`Användbar volym = behållarens volym × fyllnadsgrad`

Exempel:

En behållare på 200 ml med 90 % fyllnadsgrad ger:

`200 × 0,90 = 180 ml`

Kalkylatorn ska jämföra den färdiga blandningens volym med behållarens användbara volym.

Om volymen överskrider behållarens användbara volym ska en varning visas. Vikten ska inte automatiskt ändras.

Om behållaren byts ska den nya volymen användas i kontrollen, men den befintliga färdiga vikten ska behållas.

### 9.5 Ändring av densitet i materialregistret

Ändringar av densitet i materialregistret ska inte automatiskt påverka befintliga recept.

Användaren ska själv välja att uppdatera materialuppgifterna i ett recept.

När uppdateringen godkänns ska berörda volymberäkningar räknas om. Ingrediensmängder i gram och proportioner ska behållas.

## 10. Materialöversikt och materialåtgång

Kalkylatorn ska visa en sammanställning av alla material som används i receptet.

Materialen ska grupperas efter materialtyp:

- Vax.
- Doftolja.
- Färgämnen.
- Vekar.
- Behållare.

Samma material ska summeras även om det används i flera olika lager eller dekorationer.

Användaren ska kunna se:
- Mängd per ljus.
- Mängd per ljusstorlek.
- Total mängd för hela produktionsomgången.
- Vilka lager och dekorationer materialet används i.

Mängder ska visas i lämplig enhet. Vax visas i gram, doftoljor och färgämnen normalt i milliliter och vekar och behållare i styck.

En mer detaljerad vy får även visa både gram och milliliter för doftoljor och färgämnen.

Material som saknar pris ska fortfarande visas med sina mängder.

## 11. Materialkostnader

Materialkostnaden ska endast omfatta de material som används i receptet:

- Vax.
- Doftolja.
- Färgämnen.
- Vekar.
- Behållare.

Arbetstid, etiketter, förpackningar, fraktmaterial och andra egna kostnadsposter ingår inte i projektets beräkningar.

### 11.1 Kostnad per material

Materialkostnaden beräknas utifrån materialets registrerade inköpspris och inköpsmängd.

Kalkylatorn ska kunna hantera material som köps i gram, milliliter eller styck.

Om ett material köps i milliliter men används i gram ska mängden omvandlas med materialets densitet innan kostnaden beräknas.

### 11.2 Kostnadssammanställning

Kalkylatorn ska visa:
- Kostnad per material.
- Kostnad per lager och dekoration.
- Materialkostnad per ljus.
- Materialkostnad per ljusstorlek.
- Total materialkostnad för hela receptet.

Samma material ska summeras utan att dubbelräknas.

### 11.3 Ofullständiga materialuppgifter

Om ett material saknar pris ska kalkylatorn:
- Visa materialet och dess mängd.
- Visa kända materialkostnader.
- Markera att den totala materialkostnaden är ofullständig.

Saknade priser får inte automatiskt behandlas som 0 kr.

## 12. Sparade materialpriser och uppdateringar

När ett recept sparas ska det behålla de materialpriser som användes vid sparandet.

Ändringar i materialregistret ska inte automatiskt påverka befintliga recept.

Användaren ska själv kunna välja att uppdatera materialuppgifterna i ett sparat recept.

Innan uppdateringen genomförs ska kalkylatorn visa:
- Tidigare materialpris.
- Nytt materialpris.
- Skillnaden i materialkostnad.
- Hur receptets totala materialkostnad påverkas.

Användaren ska kunna godkänna eller avbryta uppdateringen.

När uppdateringen godkänns ska:
- Materialkostnader räknas om.
- Rekommenderade försäljningspriser räknas om.
- Ingrediensmängder och proportioner behållas.
- Manuellt angivna försäljningspriser behållas.

## 13. Försäljningspris och prissättning

Försäljningspriser ska beräknas separat för varje ljusstorlek.

Användaren ska kunna välja mellan:
- Påslag.
- Marginal.

### 13.1 Beräkning med påslag

`Försäljningspris exkl. moms = materialkostnad × (1 + påslag)`

Exempel:

Materialkostnad: 40 kr.

Påslag: 100 %.

`40 × 2 = 80 kr exkl. moms`

### 13.2 Beräkning med marginal

`Försäljningspris exkl. moms = materialkostnad / (1 - marginal)`

Marginalen måste vara lägre än 100 %.

### 13.3 Moms

Moms ska beräknas separat.

`Pris inkl. moms = pris exkl. moms × (1 + momsprocent)`

Användaren ska kunna se både rekommenderat försäljningspris inklusive och exklusive moms.

### 13.4 Manuellt försäljningspris

Användaren ska kunna ange ett eget försäljningspris antingen inklusive eller exklusive moms.

Det andra priset ska räknas om automatiskt utifrån aktuell momssats.

Om momssatsen ändras ska det manuellt angivna priset behållas och det andra priset räknas om.

Manuella försäljningspriser ska inte skrivas över när materialpriser uppdateras.

### 13.5 Belopp kvar efter materialkostnad

Kalkylatorn ska visa hur mycket som återstår efter att materialkostnaden har dragits av.

**Formel:**

`Belopp kvar = försäljningspris exkl. moms - materialkostnad`

Procentandelen beräknas i förhållande till försäljningspriset exklusive moms:

`Andel kvar (%) = belopp kvar / försäljningspris exkl. moms × 100`

Beloppet ska benämnas **belopp kvar efter materialkostnad**, inte vinst eller nettovinst, eftersom andra kostnader inte ingår i kalkylatorn.

Beloppet ska visas i kronor och procent.

## 14. Validering och felhantering

Kalkylatorn ska kontrollera inmatade värden innan de används i beräkningarna.

Exempel på kontroller:

- Vaxproportioner ska tillsammans vara 100 %.
- Antal ljus ska vara ett positivt heltal.
- Färdig vikt ska vara större än 0.
- Ingrediensmängder får inte vara negativa.
- Densitet måste vara större än 0.
- Påslag får inte vara negativt.
- Marginal måste vara lägre än 100 %.
- Momsprocent får inte vara negativ.
- Doftfördelningen får inte överstiga tillgänglig doftmängd.
- Doftfördelningen ska varna om en del av doften saknar fördelning.

Fel och varningar ska vara tydliga och förklara vad användaren behöver korrigera.

Ett recept ska kunna sparas som utkast även om vissa uppgifter saknas eller vissa beräkningar ännu inte kan slutföras.
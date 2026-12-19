# Beräkningslogik – Ljuskalkylatorn

## 1. Syfte

Det här dokumentet beskriver hur Ljuskalkylatorns beräkningar ska fungera. Det omfattar ingrediensmängder, vaxblandningar, doftfördelning, färgämnen, behållarvolym, materialåtgång, materialkostnader och rekommenderade försäljningspriser.

Alla beräkningar ska uppdateras automatiskt när användaren ändrar värden som påverkar resultatet.

Beräkningarna ska göras separat för varje ljusstorlek. Ändringar i en storlek får inte påverka ingrediensinställningarna i andra storlekar.

## 2. Grundläggande beräkningsregler

- Alla ingrediensberäkningar görs internt i gram.
- Vaxmängder visas i gram.
- Doftoljor och färgämnen visas normalt i milliliter när densitet finns.
- Vekar och behållare visas i antal.
- Omvandling mellan gram och milliliter görs med materialets registrerade densitet.
- Full precision behålls internt. Avrundning görs endast när värden visas.
- Saknade uppgifter får aldrig automatiskt behandlas som noll.
- Beräkningar görs separat för varje ljusstorlek.
- Värden och inställningar som inte påverkas av en ändring ska behållas.

### 2.1 Automatisk omräkning

När användaren ändrar en ingrediens eller inställning ska alla beroende värden räknas om automatiskt.

Exempelvis kan en ändring av doftprocent påverka vaxmängd, färdig vikt, ingrediensåtgång, materialkostnad och rekommenderat försäljningspris.

En ändring ska däremot inte skriva över manuella värden eller inställningar som inte ska påverkas av den aktuella ändringen.

## 3. Färdig vikt och ingrediensmängder

Den angivna färdiga vikten ska alltid inkludera:

- Vax.
- Doftolja.
- Färgämnen.

Användaren anger färdig vikt per ljus. Vikten kan anges för ett helt ljus eller för en enskild del, exempelvis ett lager eller en dekoration.

När färdig vikt anges ska kalkylatorn räkna baklänges för att beräkna hur mycket vax som behövs efter att doftolja och färgämnen har räknats in.

### 3.1 Flera lager och dekorationer

Varje ljusstorlek ska kunna delas upp i valfritt antal lager och dekorationer.

Varje del ska ha:

- Eget namn.
- Typ: lager eller dekoration.
- Egen färdig vikt eller andel av ljusets färdiga vikt.
- Egna vaxtyper och proportioner.
- Egna färgämnen och mängder.
- Egen doftfördelning.

Den sammanlagda färdiga vikten för alla delar ska motsvara ljusets färdiga vikt.

## 4. Vaxberäkningar

Användaren ska kunna välja en eller flera vaxtyper för varje lager eller dekoration.

Vaxproportionerna anges i procent och ska tillsammans motsvara 100 % av delens totala vaxmängd.

Varje vaxtyp beräknas separat utifrån sin andel.

**Formel:**

`Mängd vaxtyp = delens totala vaxmängd × vaxtypens andel`

Exempel:

Om en del innehåller 100 g vax och blandningen består av 70 % sojavax och 30 % paraffinvax blir mängderna:

- Sojavax: 70 g.
- Paraffinvax: 30 g.

Varje del ska kunna ha en egen vaxblandning. Ändringar i en dels vaxproportioner får inte påverka andra delar.

## 5. Doftberäkningar

Ett recept får innehålla högst en doftolja.

Doftprocenten anges i förhållande till den totala vaxmängden för respektive ljusstorlek.

Varje ljusstorlek har sin egen doftprocent och doftfördelning. Ändringar i en storlek får inte påverka doftberäkningarna i andra storlekar.

Användaren ska kunna växla mellan doftfritt och med doft. När receptet växlar till doftfritt ska tidigare doftinställningar bevaras, så att de kan återställas om doft aktiveras igen.

### 5.1 Total doftmängd

**Formel:**

`Total doftmängd = total vaxmängd × doftprocent`

Doftprocenten anges som procent av den totala vaxmängden, inte av den färdiga ljusvikten.

### 5.2 Fördelning mellan lager och dekorationer

Användaren ska kunna välja mellan tre fördelningsmetoder för varje del:

- **Fast mängd (g):** en bestämd mängd doft i gram.
- **Procent (%):** delens andel av hela ljusstorlekens totala doftmängd.
- **Auto:** den återstående doftmängden fördelas automatiskt utifrån delarnas färdiga vikt.

Procentuell fördelning avser alltså hela doftmängden, inte enbart den mängd som återstår efter fasta gramvärden.

Fasta gramvärden behålls när den totala doftprocenten ändras. Procentuella och automatiska mängder räknas om utifrån de nya förutsättningarna.

### 5.3 Automatisk fördelning

Auto fördelar den återstående doftmängden mellan de delar som använder automatisk fördelning.

Fördelningen baseras på respektive dels färdiga vikt. Delar med större färdig vikt får därmed en större andel av den automatiska doftmängden.

Om en del läggs till ska den ingå i den automatiska fördelningen. Om en del tas bort ska dess andel fördelas om mellan kvarvarande automatiska delar.

Om en dels färdiga vikt ändras ska dess automatiska doftmängd räknas om. Manuella fördelningsinställningar ska behållas.

Om användaren manuellt ändrar ett automatiskt beräknat gramvärde ska fördelningsmetoden övergå till fast mängd.

Användaren ska kunna återställa en del till Auto. Då tas dess manuella inställning bort och delen ingår på nytt i den automatiska fördelningen.

### 5.4 Ändrad doftprocent

När den totala doftprocenten ändras ska:

- Den totala doftmängden räknas om.
- Fasta gramvärden behållas.
- Procentuella mängder räknas om utifrån hela den nya doftmängden.
- Automatiska mängder räknas om utifrån den återstående mängden och delarnas färdiga vikt.
- Tidigare fördelningsinställningar behållas.

Om doftprocenten sätts till 0 ska doftmängden bli 0. Tidigare fördelningsinställningar ska sparas så att de kan användas igen.

### 5.5 Validering av doftfördelning

Kalkylatorn ska kontrollera att doftmängden är korrekt fördelad.

- Summan av fasta gramvärden och procentuella mängder får inte överstiga den totala doftmängden.
- Om den manuella fördelningen lämnar doft kvar ska Auto kunna fördela den återstående mängden.
- Om doft saknar fördelning ska användaren få en tydlig varning med hur många gram som återstår.
- Om fördelningen överskrider tillgänglig doftmängd ska ett tydligt fel visas med hur många gram den överskrider.
- Manuella värden får aldrig ändras automatiskt för att dölja ett fel.
- En ogiltig fördelning får inte visas som färdig eller korrekt.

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
- `P_i` = procentuell andel av hela doftmängden för delen, angiven som decimal.
- `A_i` = automatisk andel av den återstående doftmängden.
- `p` = total doftprocent för ljusstorleken, angiven som decimal.
- `S` = total vaxmängd för ljusstorleken.
- `F` = total doftmängd.

### 7.2 Total doftmängd

`F = p × S`

### 7.3 Doftmängd per del

Doftmängden beräknas utifrån delens valda fördelningsmetod.

För fast mängd:

`Doftmängd_i = G_i`

För procentuell fördelning:

`Doftmängd_i = P_i × F`

För automatisk fördelning:

`R = F - summan av fasta och procentuella doftmängder`

`Doftmängd_i = A_i × R`

De automatiska andelarna ska tillsammans motsvara 1. Varje automatisk andel bestäms av delens färdiga vikt i förhållande till den sammanlagda färdiga vikten för alla delar med Auto.

Om ingen del använder Auto ska kalkylatorn kontrollera att den manuella fördelningen motsvarar den totala doftmängden.

### 7.4 Färdig vikt per del

Formeln för varje del är:

`W_i = V_i × (1 + d_i) + D_i + Doftmängd_i`

Vaxmängden beräknas därmed som:

`V_i = (W_i - D_i - Doftmängd_i) / (1 + d_i)`

Eftersom doftmängden beror på den totala vaxmängden måste kalkylatorn lösa beräkningen för hela ljusstorleken.

Beräkningen ska ta hänsyn till samtliga delar och deras valda fördelningsmetoder. Den ska inte använda en förenklad formel som förutsätter att alla delar fördelar doft på samma sätt.

### 7.5 Kontroll av resultatet

Efter beräkningen ska kalkylatorn kontrollera att:

- Summan av alla delars vaxmängder motsvarar den totala vaxmängden.
- Summan av alla doftmängder motsvarar den totala doftmängden när fördelningen är komplett.
- Varje dels färdiga vikt stämmer med dess angivna vikt.
- Summan av delarnas färdiga vikter motsvarar ljusstorlekens totala färdiga vikt.
- Ingen del har fått en negativ ingrediensmängd.

Om beräkningen inte kan slutföras ska resultatet markeras som ofullständigt eller ogiltigt. Felaktiga värden får inte visas som färdiga beräkningsresultat.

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
- Materialåtgång och materialkostnader.
- Försäljningspris och prisinställningar.

Ändringar i en storlek får inte ändra inställningarna för andra storlekar.

### 8.1 Antal och vikt per ljus

Användaren ska kunna ange antal ljus och färdig vikt per ljus för varje storlek.

När antalet ändras ska den totala materialåtgången och kostnaden räknas om.

Ingrediensmängderna per ljus ska inte ändras när antalet ljus ändras.

### 8.2 Total vikt och fördelning mellan storlekar

Användaren ska kunna ange en total färdig vikt som fördelas mellan receptets olika ljusstorlekar.

Den initiala fördelningen ska baseras på respektive storleks kapacitet.

Kapaciteten beräknas som:

`Kapacitet_i = antal_i × behållarvolym_i × fyllnadsgrad_i`

Vikten fördelas proportionellt efter kapaciteten.

När användaren ändrar den totala vikten efter att ha gjort en manuell fördelning ska proportionerna mellan storlekarna behållas och vikterna skalas om.

Om användaren ändrar vikten för en enskild storlek ska den storlekens manuella vikt behållas. Övriga storlekar justeras enligt den befintliga fördelningslogiken.

Om antalet ljus ändras ska manuellt angivna vikter per ljus behållas så långt det är möjligt. Om fördelningen inte längre går att förena med den angivna totalvikten ska kalkylatorn visa skillnaden eller ett tydligt fel.

En ändring av behållare eller fyllnadsgrad får inte automatiskt ändra användarens angivna färdiga vikt. Den ska endast påverka kapacitets- och volymkontroller.

Kalkylatorn ska varna om en viktfördelning verkar orimlig i förhållande till behållarnas kapacitet.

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

**Formel:**

`1 / densitet_blandning = Σ(vaxandel_i / densitet_i)`

Detta motsvarar en viktbaserad beräkning där volymerna antas vara additiva.

Modellen är en beräkningsmässig uppskattning och bör jämföras med faktiska blandningar under praktiska tester.

Om någon ingående vaxtyp saknar densitet ska blandningens densitet och volym markeras som ofullständiga.

### 9.3 Färdig volym

Den färdiga blandningens volym ska beräknas utifrån:

- Varje vaxtyps mängd och densitet.
- Doftoljans mängd och densitet.
- Varje färgämnes mängd och densitet.

Den totala volymen beräknas genom att summera ingrediensernas respektive volymer.

Om ett material saknar densitet ska volymberäkningen markeras som ofullständig. Kalkylatorn får inte uppskatta eller anta densiteten.

### 9.4 Behållare och fyllnadsgrad

Varje ljusstorlek ska kunna kopplas till en behållare med en registrerad volym i milliliter.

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
- Total mängd för hela receptet eller produktionsomgången.
- Vilka lager och dekorationer materialet används i.

Mängder ska visas i lämplig enhet:

- Vax i gram.
- Doftoljor och färgämnen normalt i milliliter när densitet finns.
- Vekar och behållare i styck.

En mer detaljerad vy får även visa både gram och milliliter för doftoljor och färgämnen.

Samma material ska summeras utan dubbelräkning. Om material används i flera delar ska den totala mängden visas tillsammans med information om var materialet används.

Material som saknar pris eller densitet ska fortfarande visas med sina beräknade mängder där det är möjligt.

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

Om ett material köps i gram kan kostnaden beräknas utifrån gram även om densitet saknas. Volymberäkningen kan däremot fortfarande vara ofullständig.

Om ett material köps i milliliter men används i gram krävs densitet för att beräkna inköpsvolymen och kostnaden.

### 11.2 Kostnadssammanställning

Kalkylatorn ska visa:

- Kostnad per material.
- Kostnad per lager och dekoration.
- Materialkostnad per ljus.
- Materialkostnad per ljusstorlek.
- Total materialkostnad för hela receptet eller produktionsomgången.

Samma material ska summeras utan att dubbelräknas.

Beräkningar ska göras med full precision och avrundas först vid visning.

### 11.3 Ofullständiga materialuppgifter

Om ett material saknar inköpspris ska kalkylatorn:

- Visa materialet och dess mängd.
- Visa kända materialkostnader.
- Markera att den totala materialkostnaden är ofullständig.
- Visa den kända kostnaden som ett lägsta belopp, exempelvis `Minst 50 kr – ofullständig`.

Saknade priser får aldrig automatiskt behandlas som 0 kr.

Ett material ska kunna sparas i materialregistret utan registrerat inköpspris. Det ska då visas som `Pris saknas`.

Om ett material används i ett recept och pris saknas ska materialkostnaden markeras som ofullständig. Användaren ska kunna komplettera priset senare.

### 11.4 Ofullständig materialkostnad

Om materialkostnaden är ofullständig får kalkylatorn inte visa ett vanligt belopp kvar som om alla kostnader vore kända.

I stället ska beloppet markeras som ofullständigt eller visas som ett högsta möjligt belopp, exempelvis `Högst 80 kr`, beroende på hur mycket av materialkostnaden som saknas.

## 12. Sparade materialuppgifter och uppdateringar

När ett recept sparas ska det behålla de materialuppgifter och materialpriser som användes vid sparandet.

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
- Belopp kvar efter materialkostnad räknas om.
- Ingrediensmängder och proportioner behållas.
- Manuellt angivna försäljningspriser behållas.

Materialuppgifter som saknar pris eller densitet ska fortsätta markeras som ofullständiga efter uppdateringen.

## 13. Försäljningspris och prissättning

Försäljningspriser ska beräknas separat för varje ljusstorlek.

Varje storlek ska ha egna inställningar för:

- Beräkningsmetod.
- Påslag eller marginal.
- Momsprocent.
- Manuellt angivet försäljningspris.

Inställningarna ska kunna förifyllas från användarens standardinställningar, men ska kunna ändras individuellt för varje storlek.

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

Manuellt angivna försäljningspriser ska inte skrivas över när materialpriser uppdateras.

Om användaren byter beräkningsmetod eller ändrar påslag eller marginal ska det manuellt angivna priset behållas.

### 13.5 Belopp kvar efter materialkostnad

Kalkylatorn ska visa hur mycket som återstår efter att materialkostnaden har dragits av.

**Formel:**

`Belopp kvar = försäljningspris exkl. moms - materialkostnad`

Procentandelen beräknas i förhållande till försäljningspriset exklusive moms:

`Andel kvar (%) = belopp kvar / försäljningspris exkl. moms × 100`

Beloppet ska benämnas **Belopp kvar efter materialkostnad**, inte vinst eller nettovinst, eftersom andra kostnader inte ingår i kalkylatorns beräkningar.

Beloppet ska visas i kronor och procent.

Om materialkostnaden är ofullständig ska beloppet också markeras som ofullständigt eller visas som ett högsta möjligt belopp.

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
- Beräkningar som kräver densitet ska markeras som ofullständiga om densitet saknas.
- Materialkostnader ska markeras som ofullständiga om inköpspris saknas.
- Volymen ska jämföras med behållarens användbara volym när tillräckliga materialuppgifter finns.

Fel och varningar ska vara tydliga och förklara vad användaren behöver korrigera.

Fel ska visas efter att användaren försökt spara eller bekräfta receptet. Ett recept ska kunna sparas som utkast även om vissa uppgifter saknas eller vissa beräkningar ännu inte kan slutföras.

Ofullständiga beräkningar får inte visas som färdiga eller korrekta resultat.
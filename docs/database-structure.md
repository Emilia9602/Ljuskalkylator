# Databasstruktur – Ljuskalkylatorn

**Uppdaterad specifikation**

Det här dokumentet beskriver den planerade databasstrukturen för ljuskalkylatorn. Strukturen ska stödja recept, material, beräkningar, kostnader, prissättning, mallar och inställningar.

Databasen ska byggas stegvis i Supabase i takt med att funktionerna implementeras. Dokumentet är den övergripande planen, inte en instruktion att skapa samtliga tabeller direkt.

---

## 1. Grundprinciper

- Supabase används som databas.
- React och TypeScript används i frontend.
- Alla material samlas i ett gemensamt materialregister.
- Recept ska kunna sparas som utkast även om de är ofullständiga.
- Beräkningar ska använda receptets sparade materialuppgifter, inte automatiskt hämta dagens materialpriser.
- Beräknade värden ska i första hand räknas fram från sparade indata och materialögonblicksbilder. De ska inte lagras som en separat källa till sanningen.
- Beräkningar ska inte automatiskt ändra manuellt angivna värden.
- Material som används i sparade recept ska kunna arkiveras, men inte raderas permanent.
- Alla recept och material ska kunna hanteras utan att beräkningslogiken blir beroende av behörighetssystemet.

### Beräkningsprinciper

- Beräkningar sker internt i gram.
- Milliliter räknas fram med hjälp av materialets densitet.
- Full precision behålls internt. Avrundning sker endast vid visning.
- Saknade uppgifter får aldrig behandlas som noll.
- Kostnader och volymer ska kunna visas som ofullständiga när nödvändiga uppgifter saknas.
- Materialkostnader omfattar vax, doftolja, färgämnen, vekar och behållare. Arbete, etiketter, förpackningar och frakt ingår inte.

---

# 2. Databasens tabeller

Den planerade strukturen innehåller följande tabeller:

1. `recipes`
2. `recipe_sizes`
3. `recipe_parts`
4. `recipe_part_waxes`
5. `recipe_part_dyes`
6. `recipe_size_materials`
7. `materials`
8. `recipe_material_snapshots`
9. `part_templates`
10. `template_ingredients`
11. `settings`
12. `setting_wax_ratios`
13. `user_roles`

Supabase Auth hanterar användarnas autentisering. `user_roles` används för att kontrollera vilken behörighet en autentiserad användare har.

---

## 2.1 `recipes` – Recept

Innehåller receptets grundinformation.

| Kolumn | Typ | Beskrivning |
|---|---|---|
| `id` | uuid | Primärnyckel |
| `name` | text | Receptnamn |
| `notes` | text, nullable | Anteckningar |
| `status` | text | `draft`, `untested` eller `approved` |
| `calculation_mode` | text | `perCandle` eller `totalMass` |
| `total_mass` | numeric, nullable | Total färdig vikt vid totalviktsläge |
| `has_fragrance` | boolean | Om receptet använder doftolja |
| `fragrance_material_id` | uuid, nullable | Vald doftolja |
| `is_archived` | boolean | Om receptet är arkiverat |
| `copied_from_recipe_id` | uuid, nullable | Ursprungligt recept vid kopiering |
| `created_at` | timestamptz | Skapandedatum |
| `updated_at` | timestamptz | Senast ändrad |

### Regler

- Ett recept kan innehålla flera storlekar.
- Ett recept kan innehålla flera lager och dekorationer per storlek.
- Ett recept kan använda högst en doftolja.
- Doftfördelningen och doftprocenten hanteras per storlek.
- `has_fragrance = false` innebär att tidigare doftinställningar kan sparas men inte användas i beräkningen.
- Ett utkast får vara ofullständigt.
- Endast giltiga recept ska kunna övergå till `untested` eller `approved`.
- Om ett godkänt recept ändras i sitt innehåll ska status återgå till `untested`. Ändring av enbart namn eller anteckningar ska inte ändra status.
- Arkivering ska inte radera receptet eller dess historik.

---

## 2.2 `recipe_sizes` – Receptets storlekar

Varje recept kan ha flera storlekar. Varje storlek beräknas separat.

| Kolumn | Typ | Beskrivning |
|---|---|---|
| `id` | uuid | Primärnyckel |
| `recipe_id` | uuid | Referens till `recipes.id` |
| `name` | text | Storlekens namn |
| `quantity` | integer, nullable | Antal ljus |
| `sort_order` | integer | Visningsordning |
| `fill_percentage` | numeric, nullable | Fyllnadsgrad i procent |
| `weight_per_candle` | numeric, nullable | Färdig vikt per ljus i gram |
| `manual_weight_total_mode` | numeric, nullable | Manuellt angiven totalvikt i gram |
| `fragrance_percentage` | numeric, nullable | Doftprocent baserad på totalt vax |
| `pricing_method` | text | `markup` eller `margin` |
| `markup` | numeric | Påslag i procent |
| `margin` | numeric | Marginal i procent |
| `vat` | numeric | Moms i procent |
| `custom_price` | numeric, nullable | Manuellt angivet försäljningspris |
| `custom_basis` | text, nullable | `inclVat` eller `exclVat` |

### Regler

- Varje storlek har egna lager, dekorationer, vekar, behållare och beräkningar.
- Ändringar i en storlek ska inte påverka andra storlekar.
- Antal ska vara ett positivt heltal när receptet ska godkännas.
- Fyllnadsgrad ska inte automatiskt ändra en manuellt angiven färdig vikt.
- Om en storlek saknar behållarvolym kan volym- och kapacitetsberäkningen vara ofullständig.
- I `totalMass`-läge kan vikten fördelas automatiskt utifrån antal och användbar behållarvolym.
- Manuellt angivna vikter ska bevaras så långt det är möjligt när andra värden ändras.
- Prissättningsinställningar ska kunna ha standardvärden från `settings` men även egna värden per storlek.

Beräknade kostnader, materialåtgång och försäljningspriser ska räknas fram från sparade indata och materialögonblicksbilder. De ska inte lagras som en andra, potentiellt inaktuell källa till sanningen.

---

## 2.3 `recipe_parts` – Lager och dekorationer

Varje storlek kan innehålla valfritt antal lager och dekorationer.

| Kolumn | Typ | Beskrivning |
|---|---|---|
| `id` | uuid | Primärnyckel |
| `recipe_size_id` | uuid | Referens till `recipe_sizes.id` |
| `name` | text | Namn på lagret eller dekorationen |
| `part_type` | text | `layer` eller `decoration` |
| `amount` | numeric, nullable | Angiven vikt eller procent |
| `amount_unit` | text, nullable | `g` eller `pct` |
| `sort_order` | integer | Visningsordning |
| `source_template_id` | uuid, nullable | Ursprunglig mall |
| `source_template_name` | text, nullable | Sparat mallnamn |
| `fragrance_value` | numeric, nullable | Värde för doftfördelningen |
| `fragrance_mode` | text, nullable | `g`, `ml`, `pct` eller `auto` |

### Regler

- Ett lager eller en dekoration kan ha flera vaxtyper och flera färgämnen.
- Varje del har en egen färdig vikt eller procentuell fördelning.
- Summan av delarnas färdiga vikter ska motsvara storlekens färdiga vikt.
- Doftfördelningen hanteras per del.
- En del kan vara doftfri.
- Mallens ID och namn sparas som information om vilken mall som användes. Receptets innehåll ska inte vara beroende av att mallen finns kvar.

---

## 2.4 `recipe_part_waxes` – Vax i lager och dekorationer

Varje rad representerar en vaxtyp i en viss del av receptet.

| Kolumn | Typ | Beskrivning |
|---|---|---|
| `id` | uuid | Primärnyckel |
| `recipe_part_id` | uuid | Referens till `recipe_parts.id` |
| `material_id` | uuid, nullable | Referens till `materials.id` |
| `snapshot_id` | uuid, nullable | Referens till receptets materialögonblicksbild |
| `ratio` | numeric, nullable | Vaxets andel i procent |
| `sort_order` | integer | Visningsordning |

### Regler

- Flera vaxtyper kan användas i samma del.
- Vaxproportionerna ska tillsammans bli 100 procent när receptet ska godkännas.
- En rad utan valt material får finnas i ett utkast, men ska markeras som ofullständig.
- En rad utan material ska inte visas som ett vanligt material i materialöversikten.
- En giltig vaxproportion kan fortfarande bidra till beräkningen av total vaxvikt även om materialet saknas. Kostnad och volym kan då inte beräknas för den raden.

---

## 2.5 `recipe_part_dyes` – Färgämnen i lager och dekorationer

Varje rad representerar ett färgämne i en viss del av receptet.

| Kolumn | Typ | Beskrivning |
|---|---|---|
| `id` | uuid | Primärnyckel |
| `recipe_part_id` | uuid | Referens till `recipe_parts.id` |
| `material_id` | uuid, nullable | Referens till `materials.id` |
| `snapshot_id` | uuid, nullable | Referens till receptets materialögonblicksbild |
| `amount` | numeric, nullable | Angiven mängd |
| `unit` | text, nullable | `g`, `ml` eller `pct` |
| `sort_order` | integer | Visningsordning |

### Regler

- Flera färgämnen kan användas i samma del.
- Färgprocent baseras på delens vaxvikt.
- Manuellt angivna gramvärden ska bevaras när vaxvikten ändras.
- En färgämnesrad utan valt material ska markeras som ofullständig.
- Om mängden anges i ml krävs densitet för att omvandla den till gram.
- Saknad densitet får inte ersättas med ett uppskattat värde.

---

## 2.6 `recipe_size_materials` – Vekar och behållare

Används för material som hör till en viss storlek men inte till ett enskilt lager.

| Kolumn | Typ | Beskrivning |
|---|---|---|
| `id` | uuid | Primärnyckel |
| `recipe_size_id` | uuid | Referens till `recipe_sizes.id` |
| `material_id` | uuid, nullable | Referens till `materials.id` |
| `snapshot_id` | uuid, nullable | Referens till receptets materialögonblicksbild |
| `material_role` | text | `wick` eller `container` |
| `quantity` | numeric, nullable | Antal |
| `sort_order` | integer | Visningsordning |

### Regler

- En storlek har en behållare.
- En storlek kan ha flera vekar.
- Behållarvolym används vid kapacitets- och volymberäkningar.
- Vekar och behållare behöver inte densitet.
- En saknad behållare eller veke ska visas som ofullständig, inte behandlas som noll.
- Materialradernas ordning ska bevaras.

---

## 2.7 `materials` – Gemensamt materialregister

Alla materialtyper hanteras i samma tabell.

| Kolumn | Typ | Beskrivning |
|---|---|---|
| `id` | uuid | Primärnyckel |
| `name` | text | Materialnamn |
| `type` | text | `wax`, `fragrance`, `dye`, `wick` eller `container` |
| `purchase_price` | numeric, nullable | Senaste inköpspris inklusive moms |
| `purchase_quantity` | numeric, nullable | Senaste inköpta mängd |
| `unit` | text | `g`, `ml` eller `pcs` |
| `density` | numeric, nullable | Densitet i g/ml |
| `volume_ml` | numeric, nullable | Behållarvolym i ml |
| `is_archived` | boolean | Om materialet är arkiverat |
| `created_at` | timestamptz | Skapandedatum |
| `updated_at` | timestamptz | Senast ändrad |

### Regler

- Alla materialtyper använder samma register.
- Inköpspriset anges inklusive moms.
- Användaren anger faktiskt inköpt mängd och pris, exempelvis 1 000 g för 120 kr.
- Pris per g, ml eller styck räknas fram automatiskt.
- Endast senaste inköpet sparas. Nytt inköp ersätter tidigare inköpsuppgifter.
- Inköpsenheterna är `g`, `ml` och `pcs`.
- Densitet är valfri.
- Behållarvolym är valfri.
- Vekar och behållare behöver inte densitet.
- Saknad densitet eller volym ska ge tydlig information i gränssnittet.
- Ett material som köpts per gram kan fortfarande kostnadsberäknas utan densitet, men volymberäkningen blir ofullständig.
- Ett material som köpts per ml kan inte kostnadsberäknas eller omvandlas till gram utan densitet.
- Arkiverade material kan inte väljas i nya recept.
- Arkiverade material ska fortfarande kunna visas i befintliga recept.
- Material som används i recept får inte raderas permanent.
- Arkiverade material ska kunna återställas.

---

## 2.8 `recipe_material_snapshots` – Materialögonblicksbilder

Den här tabellen sparar materialuppgifterna som ett recept ska använda vid kostnads- och volymberäkningar.

Varje unikt material ska ha högst en aktuell snapshot per recept, även om materialet används på flera ställen i receptet.

| Kolumn | Typ | Beskrivning |
|---|---|---|
| `id` | uuid | Primärnyckel |
| `recipe_id` | uuid | Referens till `recipes.id` |
| `material_id` | uuid | Referens till `materials.id` |
| `material_name` | text | Sparat materialnamn |
| `material_type` | text | Sparad materialtyp |
| `purchase_price` | numeric, nullable | Sparat inköpspris inklusive moms |
| `purchase_quantity` | numeric, nullable | Sparad inköpt mängd |
| `unit` | text | Sparad inköpsenhet |
| `unit_cost` | numeric, nullable | Beräknat pris per inköpsenhet |
| `density` | numeric, nullable | Sparad densitet |
| `volume_ml` | numeric, nullable | Sparad behållarvolym |
| `created_at` | timestamptz | När snapshoten skapades |
| `updated_at` | timestamptz | Senaste uppdatering av snapshoten |

### Regler

- Kombinationen `recipe_id` + `material_id` ska vara unik.
- Samma material ska inte få flera snapshots i samma recept bara för att det används i flera lager eller storlekar.
- Snapshoten sparar materialnamn, typ, inköpsuppgifter, enhet, densitet och volym.
- Beräknat pris per inköpsenhet kan sparas för att behålla det värde som användes vid snapshot-tillfället.
- Saknade uppgifter sparas som `NULL`, aldrig som noll.
- En snapshot ska skapas även om materialet saknar inköpspris eller inköpt mängd. Då kan receptet fortfarande behålla materialnamn, typ och eventuell densitet.
- En rad utan valt material kan inte få en snapshot.

### När snapshots skapas

- När ett recept för första gången går från `draft` till `untested` eller `approved` skapas snapshots för de material som används.
- Om ett material läggs till i ett recept som redan har snapshots skapas en snapshot för det nya materialet när receptet sparas.
- Befintliga snapshots ska behållas. De får inte automatiskt ersättas av dagens materialuppgifter.
- Senare statusändringar ska inte skriva över snapshots.

### Uppdatering av snapshots

Det ska finnas en separat, manuell funktion för att uppdatera materialuppgifter i ett sparat recept.

Innan användaren bekräftar uppdateringen ska gränssnittet visa:

- Tidigare materialuppgifter och pris.
- Nya materialuppgifter och pris.
- Skillnaden i materialkostnad.
- Hur receptets totala kostnad påverkas.
- Hur kostnad per ljus och föreslaget försäljningspris påverkas.

Användaren ska kunna bekräfta eller avbryta. Vid bekräftelse uppdateras snapshoten och kostnaderna räknas om.

Uppdateringen ska inte ändra mängder eller proportioner i receptet. Manuellt angivna försäljningspriser ska bevaras.

Snapshots är receptets aktuella sparade materialunderlag, inte en fullständig inköpshistorik. Tidigare inköp ska inte lagras som en separat historiktabell.

### Arkivering och snapshots

- Arkivering av ett material påverkar inte befintliga recept.
- Receptet fortsätter använda sitt sparade materialnamn och sina sparade uppgifter.
- Receptets kostnad ska fortsätta baseras på snapshoten.
- Materialet kan inte väljas i nya recept medan det är arkiverat.
- Återställning av materialet gör det valbart igen.

---

# 3. Receptkopiering

Kopiering ska skapa ett helt fristående recept.

När ett recept kopieras ska följande ske:

- Ett nytt recept-ID skapas.
- Alla storlekar, delar, ingrediensrader, vekar och behållare kopieras med nya ID:n.
- Anteckningar och prissättningsinställningar kopieras.
- Materialögonblicksbilder kopieras till nya snapshot-rader med nya ID:n.
- Kopian behåller samma materialuppgifter och priser som originalet hade vid kopieringstillfället.
- Kopians materialrader ska peka på kopians egna snapshots.
- Kopian får namnet `Kopia av [receptnamn]`.
- Status sätts till `draft`.
- `copied_from_recipe_id` sparar en referens till originalet.

### Oberoende mellan original och kopia

- Ändringar i originalreceptet ska inte påverka kopian.
- Ändringar i kopian ska inte påverka originalet.
- Uppdatering av materialpriser i originalet ska inte ändra kopians priser.
- Uppdatering av materialpriser i kopian ska inte ändra originalets priser.

Exempel: Originalet använder sojavax för 90 kr/kg. Efter kopiering uppdateras originalets pris till 120 kr/kg. Kopian ska fortfarande använda 90 kr/kg.

---

# 4. Mallar

## 4.1 `part_templates` – Lager- och dekorationsmallar

Mallar ska kunna användas för att snabbt skapa återkommande lager och dekorationer.

| Kolumn | Typ | Beskrivning |
|---|---|---|
| `id` | uuid | Primärnyckel |
| `name` | text | Mallnamn |
| `description` | text, nullable | Beskrivning |
| `part_type` | text | `layer` eller `decoration` |
| `reference_weight_grams` | numeric | Referensvikt i gram |
| `fragrance_value` | numeric, nullable | Standardvärde för doftfördelning |
| `fragrance_mode` | text, nullable | `g`, `ml`, `pct` eller `auto` |
| `created_at` | timestamptz | Skapandedatum |
| `updated_at` | timestamptz | Senast ändrad |

### Regler

- Referensvikten måste vara större än noll.
- Mallen kan innehålla vax och färgämnen.
- Mallen kan innehålla en standardinställning för doftfördelning.
- Mallens ingredienser och proportioner ska kunna återanvändas i flera recept.

## 4.2 `template_ingredients` – Mallens ingredienser

| Kolumn | Typ | Beskrivning |
|---|---|---|
| `id` | uuid | Primärnyckel |
| `template_id` | uuid | Referens till `part_templates.id` |
| `material_id` | uuid, nullable | Referens till `materials.id` |
| `ingredient_type` | text | `wax` eller `dye` |
| `amount` | numeric, nullable | Mängd eller proportion |
| `unit` | text, nullable | `g`, `ml` eller `pct` |
| `sort_order` | integer | Visningsordning |

### Skalbara mallar

Mallar ska vara skalbara utifrån sin referensvikt.

Exempel:

En mall har referensvikten 100 g och innehåller:
- 70 g sojavax.
- 30 g paraffin.

Om mallen används i en del med färdig vikt 200 g ska ingredienserna skalas proportionellt:
- 140 g sojavax.
- 60 g paraffin.

Regler:

- Gram- och ml-mängder skalas proportionellt utifrån referensvikten.
- Proportioner och procentvärden ska behålla sin avsedda betydelse.
- När mallen används kopieras innehållet in i receptet.
- Ändringar i mallen efteråt ska inte påverka redan skapade recept.
- Receptet sparar mallens ID och namn som ursprungsinformation.
- Om en mall tas bort ska receptets kopierade innehåll finnas kvar.

---

# 5. Inställningar

## 5.1 `settings` – Globala standardinställningar

| Kolumn | Typ | Beskrivning |
|---|---|---|
| `id` | uuid | Primärnyckel |
| `default_fragrance_percentage` | numeric | Standardprocent för doft |
| `default_fill_percentage` | numeric | Standardfyllnadsgrad |
| `default_pricing_method` | text | `markup` eller `margin` |
| `default_markup` | numeric | Standardpåslag |
| `default_margin` | numeric | Standardmarginal |
| `default_vat_percentage` | numeric | Standardmoms |
| `updated_at` | timestamptz | Senast ändrad |

### Regler

- Inställningarna används som standardvärden för nya recept och storlekar.
- Enskilda storlekar ska kunna ha egna värden.
- Ändringar i globala standardinställningar ska inte automatiskt skriva över befintliga recept.
- Tabellen ska ha en enda aktiv standardpost.

## 5.2 `setting_wax_ratios` – Standardfördelning för vax

| Kolumn | Typ | Beskrivning |
|---|---|---|
| `id` | uuid | Primärnyckel |
| `setting_id` | uuid | Referens till `settings.id` |
| `material_id` | uuid | Referens till `materials.id` |
| `ratio` | numeric | Procentuell andel |
| `sort_order` | integer | Visningsordning |

### Regler

- Används för att ange standardfördelning mellan vaxtyper.
- Standardfördelningen används när nya recept eller delar skapas.
- Ändringar i standardfördelningen ska inte ändra befintliga recept.
- Samma material ska inte förekomma flera gånger i samma standardfördelning.

---

# 6. Behörigheter och säkerhet

Kalkylatorn ska vara privat och inte tillgänglig för allmänheten.

Den ska kunna öppnas från både dator och mobil.

Det ska inte krävas en vanlig inloggningssida som användaren behöver fylla i varje gång. Däremot måste systemet kunna identifiera användaren säkert, exempelvis genom en autentiserad session som kan finnas kvar på enheten.

Enbart en dold webbadress eller en publik Supabase-nyckel är inte tillräckligt skydd.

## 6.1 Supabase Auth

Supabase Auth används för autentisering.

- Användaren ska kunna verifiera sin identitet på både dator och mobil.
- En giltig session ska kunna återanvändas så att användaren inte behöver logga in vid varje besök.
- Databasanrop ska endast tillåtas för autentiserade användare med rätt behörighet.
- Hemliga nycklar eller service role-nycklar får aldrig placeras i frontend-koden.

Den exakta lösningen för hur användaren verifieras och hur sessionen hanteras ska bestämmas när säkerhetsdelen implementeras.

## 6.2 `user_roles` – Behörigheter

| Kolumn | Typ | Beskrivning |
|---|---|---|
| `id` | uuid | Primärnyckel |
| `user_id` | uuid | Referens till Supabase Auth-användare |
| `role` | text | `owner` eller `examiner` |
| `expires_at` | timestamptz, nullable | När en tillfällig behörighet upphör |
| `created_at` | timestamptz | När behörigheten skapades |

### Ägarbehörighet

Ägaren har full åtkomst till:
- Recept.
- Material.
- Mallar.
- Inställningar.
- Alla beräkningar.
- Skapa, ändra, arkivera och radera tillåtna poster.

### Tillfällig lärarbehörighet

Under examinationen ska läraren kunna använda kalkylatorn fullt ut.

Läraren ska kunna:
- Se alla befintliga recept och material.
- Skapa recept och material.
- Ändra och spara recept.
- Ändra material och inställningar.
- Testa alla beräkningar.
- Arkivera och radera innehåll.

Läraren ska alltså ha full funktionalitet under examinationen, inte en begränsad visningsversion.

Lärarbehörigheten ska vara separat från själva kalkylatorlogiken och kunna tas bort utan att påverka recept eller beräkningsfunktioner.

### Efter examinationen

- Lärarens åtkomst ska kunna återkallas.
- Den tillfälliga lärarrollen ska kunna tas bort.
- Lärarfunktionen ska kunna avvecklas inför framtida användning i Goldie Ranch.
- Den vanliga ägarbehörigheten ska finnas kvar.

## 6.3 Row Level Security (RLS)

RLS ska användas för att skydda databastabellerna.

- Åtkomst ska kontrolleras på serversidan.
- Frontend får inte ensam avgöra vem som får läsa eller ändra data.
- Behörighetskontrollen ska skilja på ägare och tillfällig examinator.
- Ingen oautentiserad användare ska kunna läsa eller ändra recept, material eller inställningar.

Eftersom kalkylatorn i nuläget är en privat applikation med en ägare och en tillfällig examinator behöver vi inte bygga ett fullständigt fleranvändarsystem för recept.

---

# 7. Relationer mellan tabellerna

| Tabell | Relation |
|---|---|
| `recipes` | Har flera `recipe_sizes` |
| `recipes` | Har flera `recipe_material_snapshots` |
| `recipes` | Kan referera till ett ursprungligt recept via `copied_from_recipe_id` |
| `recipe_sizes` | Tillhör ett recept |
| `recipe_sizes` | Har flera `recipe_parts` |
| `recipe_parts` | Tillhör en storlek |
| `recipe_parts` | Har flera `recipe_part_waxes` |
| `recipe_parts` | Har flera `recipe_part_dyes` |
| `recipe_size_materials` | Tillhör en storlek och representerar vekar eller behållare |
| `materials` | Kan användas i flera recept och mallar |
| `recipe_material_snapshots` | Tillhör ett recept och ett material |
| `part_templates` | Har flera `template_ingredients` |
| `settings` | Har flera `setting_wax_ratios` |
| `user_roles` | Kopplar en autentiserad användare till en behörighet |

### Viktiga relationsregler

- Receptets underordnade poster ska kunna raderas när ett recept raderas.
- En materialpost som används i ett recept ska inte kunna raderas permanent.
- Arkivering ska användas i stället för permanent borttagning av material.
- Om ett material arkiveras ska historiska recept fortsätta fungera med sina snapshots.
- En mall ska kunna tas bort utan att recept som tidigare använt mallen påverkas.
- En borttagen användare eller återkallad behörighet ska inte innebära att receptdata raderas.

### Snapshot-kopplingar

- Varje materialrad i ett recept ska kopplas till rätt snapshot.
- Samma material i flera lager eller storlekar ska använda samma snapshot inom receptet.
- Kopierade recept ska använda nya snapshot-ID:n.
- Snapshoten måste tillhöra samma recept och material som ingrediensraden avser. Detta ska säkerställas i databaslogik eller den serverbaserade sparfunktionen.

---

# 8. Kostnader och prissättning

Kostnader ska beräknas från materialens sparade snapshots.

### Kostnadsprinciper

- Materialkostnader beräknas per material.
- Samma material som används på flera ställen ska summeras utan dubbelräkning.
- Doftkostnaden ska fördelas på de delar där doften används.
- Kostnad per del ska inkludera vax, doftolja och färgämnen.
- Kostnad per ljus ska inkludera delarnas materialkostnader samt vekar och behållare.
- Storlekens totala kostnad ska vara kostnad per ljus multiplicerat med antal.
- Receptets totala kostnad ska vara summan av storlekarna.

### Saknade uppgifter

- Saknat inköpspris ska inte räknas som noll.
- Kostnader ska kunna visas som minstkostnad när vissa material saknar pris.
- Om ett material köpts per ml men saknar densitet ska kostnaden markeras som ofullständig.
- Om materialets volym inte kan beräknas ska detta visas separat från kostnadsstatus.
- Kostnadsöversikten ska visa vilka material som saknar uppgifter.

### Prissättning

Prissättningen ska stödja:
- Påslag.
- Marginal.
- Moms.
- Manuellt försäljningspris inklusive moms.
- Manuellt försäljningspris exklusive moms.

Formler:

Påslag:
`Pris exklusive moms = materialkostnad × (1 + påslag)`

Marginal:
`Pris exklusive moms = materialkostnad / (1 - marginal)`

Pris inklusive moms:
`Pris inklusive moms = pris exklusive moms × (1 + moms)`

Kvar efter materialkostnad är inte samma sak som vinst eller nettovinst eftersom andra kostnader inte ingår.

Om materialkostnaden är ofullständig ska även prisförslaget och beloppet som återstår markeras som ofullständiga.

---

# 9. Viktiga regler för datalagring

- Inmatade värden ska sparas i databasen.
- Beräknade värden ska räknas fram från inmatade värden och snapshots.
- Beräkningar ska inte använda dagens materialpris om receptet har en snapshot.
- Materialuppdateringar ska kräva ett aktivt användarval.
- Utkast får innehålla ofullständiga uppgifter.
- Saknade värden sparas som `NULL`, inte som noll.
- Ordningen på storlekar, delar och ingredienser ska sparas med `sort_order`.
- Alla relationer ska använda UUID.
- Mängder, proportioner, densiteter och priser ska lagras med lämplig numerisk precision, exempelvis `numeric`, inte avrundas till heltal.

---

# 10. Funktioner som databasen ska stödja

| Funktion | Databasstöd |
|---|---|
| Skapa recept | `recipes` och underordnade tabeller |
| Redigera recept | Uppdatera receptets poster |
| Spara utkast | Tillåter ofullständiga värden |
| Ändra status | `recipes.status` |
| Kopiera recept | Nya receptposter och egna snapshots |
| Arkivera recept | `recipes.is_archived` |
| Skapa material | `materials` |
| Redigera material | `materials` |
| Arkivera material | `materials.is_archived` |
| Återställa material | `materials.is_archived = false` |
| Uppdatera receptets materialpriser | Bekräftad uppdatering av snapshots |
| Skapa mallar | `part_templates` och `template_ingredients` |
| Standardinställningar | `settings` och `setting_wax_ratios` |
| Ägaråtkomst | Supabase Auth och `user_roles` |
| Tillfällig läraråtkomst | `user_roles` med `examiner` och utgångstid |

---

# 11. Implementeringsordning

Databasen ska inte byggas färdigt innan all kod är klar. Vi skapar och kopplar in tabeller stegvis.

Föreslagen ordning:

1. Materialregister och materialhämtning.
2. Grundläggande recept och receptstorlekar.
3. Lager, dekorationer och ingredienser.
4. Vekar och behållare.
5. Materialögonblicksbilder.
6. Receptstatus och sparfunktion.
7. Receptkopiering.
8. Mallar.
9. Standardinställningar.
10. Kostnader och prissättning.
11. Behörigheter och säkerhet.
12. Översikt och receptlista.

Ordningen kan justeras efter hur funktionerna utvecklas och vilka delar som redan är färdiga i frontend.

När det är dags att skapa en tabell ska vi gå igenom den tillsammans i Supabase:
- Kolumner och datatyper.
- Primärnycklar.
- Främmande nycklar.
- Standardvärden.
- Unika begränsningar.
- RLS och behörighetspolicyer när det är aktuellt.

---

# 12. Framtida koppling till Goldie Ranch

Kalkylatorn byggs först som ett separat projekt.

Det ska vara möjligt att senare återanvända beräkningslogiken i Goldie Ranch utan att behöva bygga om den.

- Beräkningsfunktioner ska hållas fristående från autentisering och behörighet.
- Lärarbehörigheten är tillfällig och ska inte bli ett krav i den framtida butiken.
- Den nuvarande privata åtkomstlösningen ska kunna ersättas eller anpassas när kalkylatorn integreras i Goldie Ranch.
- Databas och användarhantering kan behöva anpassas vid integrationen.
- Receptdata från examensprojektet behöver inte automatiskt följa med till butiken. En ny databas eller ny uppsättning recept kan skapas då.

---
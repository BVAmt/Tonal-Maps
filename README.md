# Tonal Map Trainer

Oefenplatform voor leerlingen om jazz standards en popsongs te analyseren met **tonale kaarten** (posities ten opzichte van de 1, in plaats van notennamen). Eén statische webapp: geen server, geen installatie, werkt offline en op smartphone.

Gebaseerd op de methode uit *Improvise for Real* van David Reed. Dit is een onafhankelijke oefen-app; de tekst van het boek zit er niet in en mag volgens de licentie van het boek ook niet verspreid worden.

## Wat zit erin
- **Leer** – kaart, akkoorden bouwen, 4 akkoordvormen, voorbereidingen (3D→6-, 1D→4, 2-5-1…), stappenplan en een akkoordenlab met geluid.
- **Oefen** – 3 oefenvormen × 3 niveaus, in willekeurige toonsoorten: akkoord→functie, functie→akkoord, akkoordtonen aantikken.
- **Gehoor** – train je oor: eerst hoor je 1 – 4 – 5D – 1 (de toonsoort), daarna een noot, een akkoord of vier akkoorden die je herkent als nummers/functies.
- **Analyse** – 32 nummers (jazz, blues, pop, 2-5-1-oefeningen). Vul per akkoord de functie in, transponeer naar een willekeurige toonsoort, controleer, en bekijk kaart + melodiepaden + herkende patronen. Plus: **eigen akkoordenschema** invoeren.
- **Score** – eigen voortgang en moeilijkste functies (lokaal op het toestel). Leerlingen maken een **resultaatcode** (naam + score) en sturen die via Teams naar de docent.
- **Docenten** (onderaan Score) – plak de codes van de klas voor een overzicht per leerling en de moeilijkste functies van de klas. Maak ook een **opdracht-link**: een directe link naar een nummer in een bepaalde toonsoort, om in Teams te plakken. Alles draait in de browser; er wordt niets naar een server gestuurd.

## Klank en plantje
- **Klank**: kies bovenaan 🎹 Piano of 🎸 Gitaar. Beide klanken worden in de browser gesynthetiseerd (piano: additieve synthese met hamergeluid en dubbele snaren; gitaar: Karplus-Strong snaarmodel; plus lichte galm). De eerste keer dat een akkoord klinkt, duurt het een fractie van een seconde. Echte opgenomen samples (bv. een SoundFont) klinken nog natuurlijker, maar maken de app groot en afhankelijk van internet.
- **Plantje**: bovenaan elk scherm. Elke dag dat je minstens één oefenvraag beantwoordt, is het plantje blij. Elke dag zonder oefenen wordt het triester: na 7 dagen is het verdord. Oefen je weer, dan is het gered. Ook je reeks dagen op rij wordt getoond. Voorbeeld van een stadium bekijken: voeg `#plant=0` t/m `#plant=7` toe aan de link.

## Op GitHub zetten (GitHub Pages)
1. Maak een nieuwe repository (bv. `tonal-map-trainer`) en upload alle bestanden uit deze map (de map zelf niet, de *inhoud*).
2. Ga naar **Settings → Pages → Build and deployment → Deploy from a branch**, kies `main` en `/ (root)`, klik Save.
3. Na ±1 minuut staat de app op `https://GEBRUIKER.github.io/tonal-map-trainer/`.

## In Microsoft Teams
**Snelste manier (tab):** open een kanaal of klas → **+** → **Website** → plak de GitHub Pages-link → Opslaan.

**Als eigen Teams-app (persoonlijke tab):**
1. Open `teams/manifest.json`. Vervang `GEBRUIKER` en `REPO` door jouw gegevens, en `id` door een nieuwe GUID.
2. Zet `manifest.json`, `color.png` en `outline.png` samen in een zip (zonder map).
3. Teams → Apps → *Een app uploaden* → *Aangepaste app uploaden* (of via het Teams-beheercentrum voor de hele school).

## Op smartphone
Open de link in Safari/Chrome → **Delen → Zet op beginscherm** (iOS) of **Menu → App installeren** (Android). Daarna werkt de app ook offline.

## Eigen nummers toevoegen
In `index.html` staat de lijst `SONGS`. Eén regel per nummer:
`['Titel','categorie','toonsoort','akkoorden per maat gescheiden door |']`
Bijvoorbeeld: `['Mijn song','pop','C','C|Am|F|G']`. Meerdere akkoorden in één maat scheid je met een spatie. Akkoordsymbolen als `Cmaj7`, `Dm7`, `G7`, `Bm7b5`, `F#m`, `Eb` worden herkend. De schema’s in de lijst zijn vereenvoudigde, veelgespeelde versies; controleer ze gerust tegen jullie eigen lead sheets.

## Notatie
`1 2- 3- 4 5D 6- 7-b5` = de zeven basisakkoorden; `D` = dominant, `-` = mineur. `3D` = dominant akkoord op noot 3 (bereidt `6-` voor), enzovoort. Een rij “#4” op de kaart is dezelfde plek als b5.

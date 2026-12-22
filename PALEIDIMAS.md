# Kaip paleisti naują sculpture.lt

## 1. Hostingas

Reikia įprasto hostingo su **PHP 7.4 ar naujesniu**. Be jo užklausų forma neveiks.

- Dabartinė svetainė padaryta svetainių konstruktoriuje, į kurį savų failų greičiausiai įkelti negalima.
- Domeno `sculpture.lt` DNS ir paštas yra **serveriai.lt**, todėl paprasčiausia ten ir užsisakyti (arba įjungti, jei jau turite) PHP hostingą.
- **Nekeiskite MX įrašų** (`ryklys.serveriai.lt`, `mx-backup.serveriai.lt`), kitaip nustos veikti domeno paštas. Jei hostingą imsite kitur, keiskite tik A įrašą ir paprašykite, kad naujas serveris būtų įtrauktas į SPF.

## 2. Prieš keičiant

Išsisaugokite senos svetainės kopiją arba dar kurį laiką jos neištrinkite. Originalios nuotraukos jau yra aplanke `originalios-nuotraukos`.

## 3. Įkėlimas

Į serverio `public_html` įkelkite **aplanko `svetaine` turinį** (ne patį aplanką), įskaitant paslėptus failus `.htaccess` ir `.user.ini`. Kiti aplankai ir failai serveriui nereikalingi.

Įjunkite SSL sertifikatą (https).

## 4. Patikrinkite formą (būtina)

Forma su tikru PHP dar **neišbandyta**, todėl iškart po įkėlimo:

1. Puslapio viršuje įrašykite savo numerį ir spauskite „Perskambinkite man“.
2. Apačioje nusiųskite pilną užklausą **su nuotrauka**.
3. Patikrinkite `angelasvienisas@gmail.com`, taip pat šlamšto (Spam) aplanką. Jei laiškas ten, pažymėkite „Ne šlamštas“.
4. Jei laiškų nėra, hostinge sukurkite pašto dėžutę ar aliasą `svetaine@sculpture.lt` ir bandykite dar kartą.

Po to patikrinkite, ar senas adresas, pvz., `sculpture.lt/KONTAKTAI/`, nukreipia į `kontaktai.html`.

## 5. Puslapiai ir keitimai

| Puslapis | Failas |
|---|---|
| Pradžia | `index.html` |
| Paslaugos ir kainos | `paslaugos.html` |
| Paminklų katalogas | `paminklai.html` |
| Kapo dengimas | `kapu-dengimas.html` |
| Darbai | `darbai.html` |
| Skulptorius | `skulptorius.html` |
| Kontaktai | `kontaktai.html` |

Puslapius aplanke `svetaine` **sukuria skriptas**, todėl tekstus keiskite aplanke `saltiniai`, o ne pačiuose puslapiuose (kitaip kitas surinkimas pakeitimus ištrins):

- `saltiniai/dalys/`: blokai, kurie kartojasi keliuose puslapiuose (forma, eiga, atsiliepimai, kainos ir t. t.);
- `saltiniai/puslapiai/`: kiekvieno puslapio sudėtis, pavadinimas ir aprašymas Google;
- `saltiniai/kurti.js`: meniu, telefonas ir el. paštas.

Pakeitę paleiskite (reikia [Node.js](https://nodejs.org)):

```powershell
node saltiniai/kurti.js
```

| Ką keisti | Kur |
|---|---|
| Akcijos juosta viršuje | `svetaine/js/config.js`, `akcija` |
| Paslaugų kainoraštis | `saltiniai/dalys/kainos.html` |
| Paminklų ir plokščių kainos | `svetaine/js/data.js`, laukas `kaina` |
| Dengimo kaina skaičiuoklėje | `svetaine/js/config.js`, `dengimoKainaM2` (ir „150 €“ tekstai šaltiniuose) |
| Darbo laikas | `svetaine/js/config.js`, `darboLaikas`, **ir** `saltiniai/dalys/uzklausa.html` |
| Telefonas, el. paštas | `saltiniai/kurti.js`, `DUOMENYS` |
| Kas gauna užklausas | `svetaine/send.php`, `GAVEJAS` |

Smulkius pataisymus galite tiesiog parašyti man, aš juos padarysiu.

## 6. Peržiūrėkite prieš skelbiant

- **Paminklų kainos** perkeltos iš senos svetainės, kur pažymėta, kad jos 2021 m. Svetainėje rodomos kaip orientacinės.
- **Kodas 3006** kataloge priskirtas dviem skirtingiems modeliams.
- **Kainoraštis** perkeltas iš trijų jūsų Paslaugos.lt profilių. Ten dengimas nurodytas ir „nuo 150 €“, ir „nuo 120 €“ už m², o paminklai „nuo 100 €“, nors pigiausias katalogo modelis 190 €. Svetainėje palikta 150 € ir 190 €.
- **Nuolaidos** neįrašytos, nes senoje svetainėje ir Paslaugos.lt jos nesutampa. Jei galioja, įjunkite juostą.
- **Įvertinimas 4,7 iš 5** yra trijų Paslaugos.lt profilių bendras vidurkis (13 atsiliepimų) 2026 m. gruodį.
- **Atsiliepimai** tikri, tik kai kur sutrumpinti ir pataisytos lietuviškos raidės.
- **Privatumo politiką** perskaitykite: ar tinka saugojimo terminas (12 mėn.) ir aprašyti gavėjai.
- **Paminklų nuotraukose** matyti pavardės. Jei šeima paprašytų, nuotrauką išimkite.

## 7. Po paleidimo

- [Google Search Console](https://search.google.com/search-console) pateikite `https://sculpture.lt/sitemap.xml`.
- Susikurkite ar atnaujinkite „Google“ verslo profilį su nauju adresu ir nuotraukomis: vietiniai klientai dažniausiai ieško būtent ten.

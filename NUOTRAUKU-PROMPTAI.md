# Nuotraukų promptai

Svetainė veikia ir be šių nuotraukų: visur jau įdėtos tikros darbų nuotraukos. Sugeneruoti verta tik dvi vietas, kur tikros nuotraukos silpniausios. Kitur (katalogas, darbai, pradžios vaizdai) generuotų nuotraukų nedėkite, nes klientas turi matyti tikrus jūsų darbus.

## 1. Restauravimo kortelė („Ką padarome“, Nr. 04)

- **Failo vardas:** `restauravimas.jpg`
- **Formatas:** beveik kvadratas, truputį aukštesnis (pvz., 1200 × 1250)

```
Close-up photograph of a craftsman's hands carefully repainting engraved white lettering on a weathered dark granite headstone with a fine brush. The letters are abstract and unreadable. Overcast soft daylight, a quiet Lithuanian cemetery with old trees softly blurred in the background. Natural muted colours, realistic stone texture with moss traces on one edge, documentary style, 50mm lens, shallow depth of field. No faces, no logos, no readable text, no watermark. Square composition, slightly taller than wide.
```

## 2. Dirbtuvės (skiltis „Nuo pirmo pokalbio iki pastatyto paminklo“)

- **Failo vardas:** `dirbtuves.jpg`
- **Formatas:** 16:10 (pvz., 1920 × 1200)

```
Photograph inside a small sculptor's stone workshop: hands in work gloves carving a relief of a rose into a polished black granite slab with a pneumatic chisel, fine stone dust in the air. Wooden workbench with chisels and mallets, rough granite blocks in the background, soft daylight from a side window. Warm neutral colours, realistic documentary style, 35mm lens. No faces, no logos, no text, no watermark. 16:10 horizontal composition.
```

## Kaip įdėti

1. Įkelkite failus į aplanką `svetaine/img/gen/`. Tinka `.webp`, `.jpg` arba `.png`, geriausia iki 400 KB.
2. Faile `svetaine/js/config.js` įrašykite vardus be plėtinio:

```js
sugeneruotos: ['restauravimas', 'dirbtuves'],
```

3. Atnaujinkite puslapį. Jei nuotrauka nepatiks, ištrinkite jos vardą iš sąrašo, ir grįš tikra nuotrauka.

Sugeneruotose nuotraukose patikrinkite rankas (pirštus) ir ar neatsirado nesąmoningų raidžių.

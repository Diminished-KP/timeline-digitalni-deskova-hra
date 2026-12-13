# Timeline — digitální desková hra

Lokální prototyp historické karetní hry pro 2–4 hráče u jednoho zařízení. Hráči řadí události na časovou osu, aniž by před vyhodnocením znali rok dané karty.

## Spuštění

```bash
npm install
npm run dev
```

Poté otevřete adresu, kterou vypíše Vite (obvykle `http://localhost:5173`).

## Kontroly

```bash
npm run test
npm run build
```

Projekt používá React, TypeScript a Vite. Konfigurace Vite má `base: './'`, takže sestavená aplikace používá relativní cesty a může fungovat i v podadresáři GitHub Pages.

## Pravidla prototypu

- Před rozdáním karet lze vybrat sadu podle období nebo tématu, případně hrát se všemi kartami.
- Každý hráč začíná se čtyřmi kartami.
- Správně umístěná karta zůstává na časové ose; hráč s prázdnou rukou po správném tahu vyhrává.
- Za špatně umístěnou kartu se dobírá náhradní, je-li ještě v balíčku.
- Karty uvádějí pouze rok. Události se stejným rokem proto lze řadit v libovolném pořadí vedle sebe.

## Přidávání sad

Nové karty patří do samostatného souboru v `src/data/sets/`. Sadu zaregistrujte v `src/data/cardSets.ts` a přiřaďte jí případné starší karty podle jejich existujících ID. Jedna původní karta může být ve více sadách a možnost **Všechny karty** ji přesto zahrne jen jednou.

Letopočet patří pouze do pole `year`. V názvu ani popisu neuvádějte ani zkrácený letopočet. Pokud je součástí ustáleného názvu události, pojmenujte kartu jinak.

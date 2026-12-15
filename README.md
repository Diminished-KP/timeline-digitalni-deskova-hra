# Timeline — digitální desková hra

Lokální prototyp historické karetní hry pro 2–4 hráče u jednoho zařízení. Hráči řadí události na časovou osu, aniž by před vyhodnocením znali datum dané karty.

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

Three.js načítá 3D knihovnu v prohlížeči přes WebGL 2. Kliknutím do scény zapnete rozhlížení myší. Pohyb funguje pomocí WASD a Esc uvolní kurzor. Klávesou **E** přečtete knihu na vstupním stolku nebo otevřete přípravu partie u hracího stolu v některém ze sálů.

Tlačítko **Vybrat sál** otevře přípravu přímo i na dotykových zařízeních a bez WebGL 2.

Partie se odehrává v HTML a CSS. Delší časovou osou se listuje šipkami přímo na hrací ploše.

## Pravidla prototypu

- Před rozdáním karet lze vybrat sadu podle období nebo tématu, případně hrát se všemi kartami.
- Lehká obtížnost vybírá jen lehké karty. Střední k nim přidá středně těžké a těžká bere celý balíček zvoleného sálu.
- Každý hráč začíná se čtyřmi kartami.
- Správně umístěná karta zůstává na časové ose; hráč s prázdnou rukou po správném tahu vyhrává.
- Za špatně umístěnou kartu se dobírá náhradní, je-li ještě v balíčku.
- Položení vyhodnotí tah. Správné umístění přidá bod a hra sama předá tah. Po použití nápovědy u karty v ruce přidá správné umístění půl bodu. Za chybu se odečte bod. Čtení karet na časové ose skóre neovlivní.
- V sadě Druhá světová válka se karty řadí podle dne, měsíce a roku. U vícedenních událostí se počítá začátek, pokud karta neurčuje jiný okamžik.
- Ve volbě **Všechny karty** a v ostatních sadách se karty řadí podle roku. Karty se shodným datem v dané sadě lze řadit v libovolném pořadí.

## Přidávání sad

Nové karty patří do samostatného souboru v `src/data/sets/`. Sadu zaregistrujte v `src/data/cardSets.ts` a přiřaďte jí případné starší karty podle jejich existujících ID. Knihovna vytvoří pro novou sadu další sál. Jeho výzdobu lze nastavit v `src/graphics/libraryLayout.ts`. Jedna původní karta může být ve více sadách a možnost **Všechny karty** ji přesto zahrne jen jednou.

Ve složce `src/data/cardNotes/` přidejte ke každému ID obtížnost a historický kontext. Nápovědu postavte na související události, osobnosti nebo dobové technologii.

Datum zapisujte do datových polí, případně do trojice `[rok, měsíc, den]` v souboru sady. V názvu ani popisu neuvádějte datum ani zkrácený letopočet. Pokud je součástí ustáleného názvu události, pojmenujte kartu jinak.

import { CARDS_PER_PLAYER } from '../logic/game'

export const libraryRules = [
  {
    title: 'Vítejte v knihovně',
    paragraphs: [
      'Pohybujte se klávesami WASD. Kliknutím do knihovny zapnete rozhlížení myší. Klávesou Esc myš uvolníte.',
      'Každý sál má vlastní balíček. U hracího stolu stiskněte E a otevře se příprava partie. Klávesou E otevřete také tuto knihu.',
    ],
  },
  {
    title: 'Příprava partie',
    paragraphs: [
      `Hrají 2–4 hráči u jednoho zařízení. Každý dostane ${CARDS_PER_PLAYER} karty se skrytým datem.`,
      'Na časové ose už leží jedna karta s odkrytým datem. Události se řadí od nejstarší po nejnovější.',
    ],
  },
  {
    title: 'Průběh tahu',
    paragraphs: [
      'Kartu přetáhněte z ruky na časovou osu nebo ji kliknutím zvedněte a dalším kliknutím položte. Umístění potvrďte fajfkou pod kartou.',
      'Delší osou se listuje šipkami, i když máte kartu zvednutou. Celý popis otevřete tlačítkem ⓘ, pravým kliknutím nebo zkratkou Shift + F10.',
    ],
  },
  {
    title: 'Data a body',
    paragraphs: [
      'Ve druhé světové válce rozhoduje celé datum, u vícedenních událostí obvykle jejich začátek. V ostatních sálech rozhoduje rok. Shodná data lze řadit libovolně.',
      'Začínáte s 0 body. Správná karta zůstane na ose a přidá 1 bod. Chybná se vyřadí, odečte 1 bod a z balíčku si doberete náhradní, pokud v něm zbývá.',
    ],
  },
  {
    title: 'Konec hry',
    paragraphs: [
      'Vyhrává ten, kdo jako první správně umístí poslední kartu ze své ruky.',
      'Pokud poslední kartu umístíte chybně a nemáte odkud dobrat, vypadáváte. Když vypadnou všichni, hra končí bez vítěze.',
    ],
  },
] as const

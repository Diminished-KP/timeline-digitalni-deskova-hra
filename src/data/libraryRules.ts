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
      'Lehká obtížnost má jen lehké karty. Střední přidá středně těžké, těžká používá celý balíček sálu.',
    ],
  },
  {
    title: 'Průběh tahu',
    paragraphs: [
      'Karty řaďte od nejstarší po nejnovější. Kartu přetáhněte nebo ji kliknutím zvedněte a dalším kliknutím položte do mezery.',
      'Položení se rovnou vyhodnotí. Po správném zařazení hra předá tah sama. Delší osou se listuje šipkami i se zvednutou kartou.',
    ],
  },
  {
    title: 'Nápověda',
    paragraphs: [
      'Historický kontext otevřete tlačítkem ⓘ, pravým kliknutím nebo zkratkou Shift + F10. U karty v ruce se tím zapíše použití nápovědy.',
      'Za správně zařazenou kartu s nápovědou získáte půl bodu. Prohlížení karet, které už leží na ose, skóre neovlivní.',
    ],
  },
  {
    title: 'Data a body',
    paragraphs: [
      'Ve druhé světové válce rozhoduje celé datum, u vícedenních událostí obvykle jejich začátek. V ostatních sálech rozhoduje rok. Shodná data lze řadit libovolně.',
      'Bez nápovědy přidá správné umístění 1 bod. Každá chyba stojí 1 bod. Chybná karta se vyřadí a hráč si dobere náhradní, pokud je v balíčku.',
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

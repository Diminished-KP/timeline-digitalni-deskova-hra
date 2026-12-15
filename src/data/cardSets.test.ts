import { describe, expect, it } from 'vitest'
import { createGame } from '../logic/game'
import { allCards, cardSets } from './cardSets'
import { cardsForDifficulty } from './difficulty'
import { historicalCards } from './historicalCards'

const originalIds = new Set(historicalCards.map(({ id }) => id))
const initialSets = [
  { id: 'wwii', example: 'd-day', minYear: 1939, maxYear: 1945 },
  { id: 'cold-war', example: 'berlin-wall', minYear: 1945, maxYear: 1991 },
  { id: 'nineteenth-century', example: 'telephone', minYear: 1801, maxYear: 1900 },
  { id: 'inventions', example: 'telephone' },
]

describe('sady karet', () => {
  it('ponechá všechny původní karty a neopakuje ID ani názvy událostí', () => {
    const ids = new Set(allCards.map(({ id }) => id))
    const titles = new Set(allCards.map(({ title }) => title.trim().toLocaleLowerCase('cs')))

    expect(ids.size).toBe(allCards.length)
    expect(titles.size).toBe(allCards.length)
    expect(allCards).toEqual(expect.arrayContaining(historicalCards))
    expect(cardSets.find(({ id }) => id === 'all')?.cards).toBe(allCards)
  })

  it('neprozrazuje rok v názvu, popisu ani nápovědě karty', () => {
    const modelNames = /\b(?:Altair 8800|IBM System\/360|Intel (?:1103|4004)|Model 350|Xerox 9700)\b/g
    const yearLikeText = /\b\d{3,}\b|\b(?:rok|roku|roce|léta)\s+\d+\b|\b\d+\s+(?:př\.\s*)?n\.\s*l\.|['’]\d{2}\b/iu
    const dayAndMonth = /\b\d{1,2}\.\s*(?:\d{1,2}\.|ledna\b|února\b|března\b|dubna\b|května\b|června\b|července\b|srpna\b|září\b|října\b|listopadu\b|prosince\b)/iu

    const spoilers = allCards.filter(({ title, description, context = '', year, date }) => {
      const answer = new RegExp(`\\b${Math.abs(year)}\\b`)
      const shortYear = new RegExp(`\\b${String(Math.abs(year) % 100).padStart(2, '0')}\\b`)
      return shortYear.test(title)
        || [title, description].some((text) =>
          answer.test(text) || yearLikeText.test(text.replace(modelNames, '')) || Boolean(date && dayAndMonth.test(text)),
        )
        || shortYear.test(context) || yearLikeText.test(context) || dayAndMonth.test(context)
    })

    expect(spoilers.map(({ id, title, description, context }) => ({ id, title, description, context }))).toEqual([])
  })

  it('má pro každou kartu vlastní nápovědu a obtížnost', () => {
    const levels = ['easy', 'medium', 'hard']
    const incomplete = allCards.filter(({ difficulty, context, description }) =>
      !difficulty || !levels.includes(difficulty) || context === description || (context?.trim().length ?? 0) < 70)
    expect(incomplete.map(({ id }) => id)).toEqual([])
    expect(new Set(allCards.map(({ context }) => context)).size).toBe(allCards.length)
  })

  it.each(cardSets)('v sadě $id jsou tři vnořené obtížnosti a každá umožní hru ve čtyřech', ({ cards, datePrecision }) => {
    const easy = cardsForDifficulty(cards, 'easy')
    const medium = cardsForDifficulty(cards, 'medium')
    const hard = cardsForDifficulty(cards, 'hard')
    expect(easy).toEqual(cards.filter((card) => card.difficulty === 'easy'))
    expect(medium).toEqual(cards.filter((card) => card.difficulty !== 'hard'))
    expect(hard).toEqual(cards)
    expect(easy.length).toBeLessThan(medium.length)
    expect(medium.length).toBeLessThan(hard.length)
    for (const deck of [easy, medium, hard]) {
      expect(createGame(4, deck, () => 0, [], datePrecision).players).toHaveLength(4)
    }
  })

  it.each(initialSets)('sada $id přidává 100 nových karet a obsahuje původní karty', ({ id, example, minYear, maxYear }) => {
    const set = cardSets.find((set) => set.id === id)!
    const newCards = set.cards.filter((card) => !originalIds.has(card.id))

    expect(newCards).toHaveLength(100)
    expect(set.cards.some((card) => card.id === example)).toBe(true)
    expect(newCards.every((card) => /^[a-z0-9-]+$/.test(card.id) && card.sourceUrl?.startsWith('https://'))).toBe(true)
    if (minYear !== undefined && maxYear !== undefined) {
      expect(set.cards.every(({ year }) => year >= minYear && year <= maxYear)).toBe(true)
    }
  })

  it('používá úplná a platná data pouze v sadě Druhá světová válka', () => {
    expect(cardSets.filter(({ datePrecision }) => datePrecision === 'day').map(({ id }) => id)).toEqual(['wwii'])
    const wwii = cardSets.find(({ id }) => id === 'wwii')!

    for (const { id, year, date } of wwii.cards) {
      expect(date, id).toBeDefined()
      if (!date) continue

      const { month, day } = date
      const calendarDate = new Date(Date.UTC(year, month - 1, day))
      expect([calendarDate.getUTCFullYear(), calendarDate.getUTCMonth() + 1, calendarDate.getUTCDate()], id).toEqual([year, month, day])
    }
  })

  it.each(cardSets)('hra pro čtyři hráče použije karty a přesnost sady $id', ({ cards, datePrecision }) => {
    const game = createGame(4, cards, () => 0, [], datePrecision)
    const dealtCards = [...game.timeline, ...game.players.flatMap(({ hand }) => hand), ...game.deck]

    expect(dealtCards.map(({ id }) => id).sort()).toEqual(cards.map(({ id }) => id).sort())
    expect(game.datePrecision).toBe(datePrecision ?? 'year')
  })
})

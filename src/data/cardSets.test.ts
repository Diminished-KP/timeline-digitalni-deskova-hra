import { describe, expect, it } from 'vitest'
import { createGame } from '../logic/game'
import { allCards, cardSets } from './cardSets'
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

  it.each(cardSets)('hra pro čtyři hráče rozdá jen karty ze sady $id', ({ cards }) => {
    const game = createGame(4, cards, () => 0)
    const dealtCards = [...game.timeline, ...game.players.flatMap(({ hand }) => hand), ...game.deck]

    expect(dealtCards.map(({ id }) => id).sort()).toEqual(cards.map(({ id }) => id).sort())
  })
})

import { describe, expect, it } from 'vitest'
import type { HistoricalCard } from '../types/game'
import { canConfirmTurn, confirmTurn, createGame, isCardCorrectlyPlaced, moveCardInHand, pickCard, placeCard, possiblePlacementIndexes, returnCardToHand, selectCard, selectSlot } from './game'

const earlier: HistoricalCard = { id: 'earlier', title: 'Dříve', year: 100, description: '', category: 'věda', source: 'Test' }
const sameYear: HistoricalCard = { id: 'same', title: 'Stejný rok', year: 200, description: '', category: 'věda', source: 'Test' }
const later: HistoricalCard = { id: 'later', title: 'Později', year: 300, description: '', category: 'věda', source: 'Test' }

describe('vyhodnocení umístění', () => {
  it('přijme kartu mezi správnými sousedy', () => {
    expect(isCardCorrectlyPlaced([earlier, later], sameYear, 1)).toBe(true)
    expect(isCardCorrectlyPlaced([earlier, later], sameYear, 0)).toBe(false)
    expect(isCardCorrectlyPlaced([earlier, later], sameYear, 2)).toBe(false)
  })

  it('umožní více správných pozic pro stejný rok', () => {
    const first: HistoricalCard = { ...sameYear, id: 'first' }
    const second: HistoricalCard = { ...sameYear, id: 'second' }
    expect(possiblePlacementIndexes([first, second], sameYear)).toEqual([0, 1, 2])
  })
})

describe('tah hráče', () => {
  it('neumožní potvrdit tah bez karty a místa', () => {
    const state = createGame(2, [earlier, sameYear, later, ...Array.from({ length: 10 }, (_, index) => ({ ...later, id: `c${index}`, year: 400 + index }))], () => 0)
    expect(canConfirmTurn(state)).toBe(false)
  })

  it('použije zadaná jména hráčů a pro prázdné jméno zachová výchozí označení', () => {
    const cards = [earlier, sameYear, later, ...Array.from({ length: 10 }, (_, index) => ({ ...later, id: `name${index}`, year: 400 + index }))]
    const state = createGame(2, cards, () => 0, ['Ada', '   '])

    expect(state.players.map((player) => player.name)).toEqual(['Ada', 'Hráč 2'])
    expect(state.players.map((player) => player.score)).toEqual([0, 0])
  })

  it('umožní kartu zvednout, umístit a vrátit zpět do ruky', () => {
    const state = {
      status: 'playing' as const,
      players: [{ id: 'p1', name: 'Hráč 1', hand: [sameYear], score: 0 }, { id: 'p2', name: 'Hráč 2', hand: [later], score: 0 }],
      activePlayerIndex: 0,
      timeline: [earlier, later],
      deck: [],
    }
    const picked = pickCard(state, sameYear.id)
    const placed = placeCard(picked, sameYear.id, 1)
    const returned = returnCardToHand(placed)

    expect(picked.selectedCardId).toBe(sameYear.id)
    expect(picked.selectedSlot).toBeUndefined()
    expect(canConfirmTurn(placed)).toBe(true)
    expect(returned.selectedCardId).toBeUndefined()
    expect(returned.selectedSlot).toBeUndefined()
  })

  it('přesune kartu v ruce mezi ostatní karty', () => {
    const state = {
      status: 'playing' as const,
      players: [{ id: 'p1', name: 'Hráč 1', hand: [earlier, sameYear, later], score: 0 }, { id: 'p2', name: 'Hráč 2', hand: [], score: 0 }],
      activePlayerIndex: 0,
      timeline: [earlier],
      deck: [],
      selectedCardId: later.id,
      selectedSlot: 0,
    }
    const reordered = moveCardInHand(state, later.id, 1)

    expect(reordered.players[0].hand.map((card) => card.id)).toEqual(['earlier', 'later', 'same'])
    expect(reordered.selectedCardId).toBeUndefined()
    expect(reordered.selectedSlot).toBeUndefined()
  })

  it('přidá správně umístěnou kartu na časovou osu', () => {
    const state = {
      status: 'playing' as const,
      players: [{ id: 'p1', name: 'Hráč 1', hand: [sameYear], score: 0 }, { id: 'p2', name: 'Hráč 2', hand: [later], score: 0 }],
      activePlayerIndex: 0,
      timeline: [earlier, later],
      deck: [],
    }
    const selected = selectSlot(selectCard(state, sameYear.id), 1)
    const result = confirmTurn(selected)

    expect(result.status).toBe('won')
    expect(result.timeline.map((card) => card.id)).toEqual(['earlier', 'same', 'later'])
    expect(result.players[0].score).toBe(1)
    expect(result.lastTurn?.scoreChange).toBe(1)
  })

  it('při špatném tahu vyřadí kartu a dobere náhradní', () => {
    const replacement: HistoricalCard = { id: 'replacement', title: 'Náhradní', year: 250, description: '', category: 'objevy', source: 'Test' }
    const state = {
      status: 'playing' as const,
      players: [{ id: 'p1', name: 'Hráč 1', hand: [sameYear], score: 0 }, { id: 'p2', name: 'Hráč 2', hand: [later], score: 0 }],
      activePlayerIndex: 0,
      timeline: [earlier, later],
      deck: [replacement],
    }
    const selected = selectSlot(selectCard(state, sameYear.id), 0)
    const result = confirmTurn(selected)

    expect(result.status).toBe('result')
    expect(result.timeline).toEqual([earlier, later])
    expect(result.players[0].hand).toEqual([replacement])
    expect(result.players[0].score).toBe(-1)
    expect(result.deck).toHaveLength(0)
    expect(result.lastTurn?.wasCorrect).toBe(false)
    expect(result.lastTurn?.scoreChange).toBe(-1)
  })
})

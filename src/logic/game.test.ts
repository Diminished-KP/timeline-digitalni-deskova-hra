import { describe, expect, it } from 'vitest'
import type { GameState, HistoricalCard } from '../types/game'
import { formatCardDate } from './cardDate'
import { canConfirmTurn, confirmTurn, continueToNextTurn, createGame, isCardCorrectlyPlaced, moveCardInHand, openCardHint, pickCard, placeCard, possiblePlacementIndexes, returnCardToHand, selectCard, selectSlot } from './game'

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

  it('řadí podle měsíců a dní a připouští shodná data', () => {
    const june = { ...earlier, year: 1945, date: { month: 6, day: 30 } }
    const august = { ...sameYear, year: 1945, date: { month: 8, day: 6 } }
    const laterInAugust = { ...later, year: 1945, date: { month: 8, day: 9 } }

    expect(possiblePlacementIndexes([june, laterInAugust], august, 'day')).toEqual([1])
    expect(possiblePlacementIndexes([june, august, laterInAugust], august, 'day')).toEqual([1, 2])
    expect(possiblePlacementIndexes([june, laterInAugust], august)).toEqual([0, 1, 2])
    expect(formatCardDate(august, 'day')).toBe('6. 8. 1945')
    expect(formatCardDate(august)).toBe('1945')
  })
})

describe('tah hráče', () => {
  const hintedCard = { ...sameYear, context: 'Souvislost pro hádání.' }
  const placedCard = { ...earlier, context: 'Kontext již odhalené události.' }
  const otherCard = { ...later, context: 'Nápověda pro dalšího hráče.' }
  const hintGame: GameState = {
    status: 'playing',
    players: [
      { id: 'p1', name: 'Hráč 1', hand: [hintedCard, { ...later, id: 'extra' }], score: 0 },
      { id: 'p2', name: 'Hráč 2', hand: [otherCard], score: 0 },
    ],
    activePlayerIndex: 0,
    timeline: [placedCard],
    deck: [],
  }

  it('za správně zařazenou kartu s nápovědou přidá půl bodu také po přesunutí karty v ruce', () => {
    const hinted = openCardHint(hintGame, hintedCard.id)
    expect(openCardHint(hinted, hintedCard.id)).toBe(hinted)
    const moved = moveCardInHand(hinted, hintedCard.id, 1)
    const result = confirmTurn(placeCard(moved, hintedCard.id, 1))
    expect(result.lastTurn?.scoreChange).toBe(0.5)
    expect(result.players[0].score).toBe(0.5)
    expect(result.hintedCardIds).toEqual([])
    expect(continueToNextTurn(result).activePlayerIndex).toBe(1)
  })

  it('nápověda má dopad jen na danou kartu a uchová se přes tah jiného hráče', () => {
    const hinted = openCardHint(hintGame, hintedCard.id)
    const first = confirmTurn(placeCard(hinted, 'extra', 1))
    expect(first.lastTurn?.scoreChange).toBe(1)
    const next = continueToNextTurn(first)
    const missed = confirmTurn(placeCard(next, otherCard.id, 0))
    const back = continueToNextTurn(missed)
    const last = confirmTurn(placeCard(back, hintedCard.id, 1))
    expect(last.status).toBe('won')
    expect(last.lastTurn?.scoreChange).toBe(0.5)
    expect(last.players[0].score).toBe(1.5)
  })

  it('nezapočítá prohlížení časové osy ani karty jiného hráče', () => {
    expect(openCardHint(hintGame, placedCard.id)).toBe(hintGame)
    expect(openCardHint(hintGame, otherCard.id)).toBe(hintGame)
    expect(confirmTurn(placeCard(hintGame, hintedCard.id, 1)).lastTurn?.scoreChange).toBe(1)
  })

  it('za chybné umístění s otevřenou nápovědou stále odečte bod', () => {
    const state = openCardHint(hintGame, hintedCard.id)
    const result = confirmTurn(placeCard(state, hintedCard.id, 0))
    expect(result.lastTurn?.scoreChange).toBe(-1)
    expect(result.players[0].score).toBe(-1)
  })

  it('vyhodnotí stejné umístění jinak při řazení podle roku a podle dne', () => {
    const timelineCard = { ...earlier, year: 1945, date: { month: 8, day: 6 } }
    const playedCard = { ...sameYear, year: 1945, date: { month: 8, day: 9 } }
    const state: GameState = {
      status: 'playing',
      players: [{ id: 'p1', name: 'Hráč 1', hand: [playedCard], score: 0 }],
      activePlayerIndex: 0,
      timeline: [timelineCard],
      deck: [],
    }
    const placed = placeCard(state, playedCard.id, 0)

    expect(confirmTurn({ ...placed, datePrecision: 'day' }).lastTurn?.wasCorrect).toBe(false)
    expect(confirmTurn({ ...placed, datePrecision: 'year' }).lastTurn?.wasCorrect).toBe(true)
  })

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

import { historicalCards } from '../data/historicalCards'
import type { DatePrecision, GameState, HistoricalCard, Player } from '../types/game'
import { cardDateKey } from './cardDate'

export const CARDS_PER_PLAYER = 4
export const HINTED_CARD_POINTS = 0.5

const scoreFormat = new Intl.NumberFormat('cs-CZ')

export function formatScore(score: number, signed = false): string {
  const sign = score < 0 ? '−' : signed && score > 0 ? '+' : ''
  return sign + scoreFormat.format(Math.abs(score))
}

export function shuffleCards<T>(cards: readonly T[], random = Math.random): T[] {
  const shuffled = [...cards]

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(random() * (index + 1))
    ;[shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]]
  }

  return shuffled
}

export function isCardCorrectlyPlaced(
  timeline: readonly HistoricalCard[],
  card: HistoricalCard,
  index: number,
  precision: DatePrecision = 'year',
): boolean {
  if (index < 0 || index > timeline.length) return false

  const before = timeline[index - 1]
  const after = timeline[index]
  const date = cardDateKey(card, precision)
  const isAfterEarlierCard = !before || cardDateKey(before, precision) <= date
  const isBeforeLaterCard = !after || date <= cardDateKey(after, precision)

  return isAfterEarlierCard && isBeforeLaterCard
}

export function possiblePlacementIndexes(
  timeline: readonly HistoricalCard[],
  card: HistoricalCard,
  precision: DatePrecision = 'year',
): number[] {
  return Array.from({ length: timeline.length + 1 }, (_, index) => index).filter((index) =>
    isCardCorrectlyPlaced(timeline, card, index, precision),
  )
}

export function createGame(
  playerCount: number,
  cards: readonly HistoricalCard[] = historicalCards,
  random = Math.random,
  playerNames: readonly string[] = [],
  datePrecision: DatePrecision = 'year',
): GameState {
  if (!Number.isInteger(playerCount) || playerCount < 2 || playerCount > 4) {
    throw new Error('Počet hráčů musí být od 2 do 4.')
  }

  const requiredCards = 1 + playerCount * CARDS_PER_PLAYER
  if (cards.length < requiredCards) {
    throw new Error('Databáze nemá dostatek karet pro zahájení hry.')
  }
  if (datePrecision === 'day' && cards.some((card) => !card.date)) {
    throw new Error('Každá karta v této sadě musí mít den a měsíc.')
  }

  const shuffled = shuffleCards(cards, random)
  const starter = shuffled.shift()

  if (!starter) throw new Error('Chybí výchozí karta.')

  const players: Player[] = Array.from({ length: playerCount }, (_, index) => ({
    id: `player-${index + 1}`,
    name: playerNames[index]?.trim() || `Hráč ${index + 1}`,
    hand: shuffled.splice(0, CARDS_PER_PLAYER),
    score: 0,
  }))

  return {
    status: 'playing',
    datePrecision,
    players,
    activePlayerIndex: 0,
    timeline: [starter],
    deck: shuffled,
  }
}

export function selectCard(state: GameState, cardId: string): GameState {
  const activePlayer = state.players[state.activePlayerIndex]
  if (state.status !== 'playing' || !activePlayer.hand.some((card) => card.id === cardId)) return state

  return {
    ...state,
    selectedCardId: state.selectedCardId === cardId ? undefined : cardId,
    // Při změně karty hráč záměrně volí místo znovu, aby omylem nepotvrdil
    // pozici vybranou pro předchozí kartu.
    selectedSlot: undefined,
  }
}

export function pickCard(state: GameState, cardId: string): GameState {
  const activePlayer = state.players[state.activePlayerIndex]
  if (state.status !== 'playing' || !activePlayer.hand.some((card) => card.id === cardId)) return state

  return {
    ...state,
    selectedCardId: cardId,
    selectedSlot: undefined,
  }
}

export function openCardHint(state: GameState, cardId: string): GameState {
  const activePlayer = state.players[state.activePlayerIndex]
  const hinted = state.hintedCardIds ?? []
  if (state.status !== 'playing' || hinted.includes(cardId)
    || !activePlayer.hand.some((card) => card.id === cardId)) return state
  return { ...state, hintedCardIds: [...hinted, cardId] }
}

export function returnCardToHand(state: GameState): GameState {
  if (state.status !== 'playing' || !state.selectedCardId) return state

  return {
    ...state,
    selectedCardId: undefined,
    selectedSlot: undefined,
  }
}

export function moveCardInHand(state: GameState, cardId: string, insertIndex: number): GameState {
  const activePlayer = state.players[state.activePlayerIndex]
  if (
    state.status !== 'playing'
    || !Number.isInteger(insertIndex)
    || !activePlayer.hand.some((card) => card.id === cardId)
  ) return state

  const remainingCards = activePlayer.hand.filter((card) => card.id !== cardId)
  const destination = Math.max(0, Math.min(insertIndex, remainingCards.length))
  const movedCard = activePlayer.hand.find((card) => card.id === cardId)
  if (!movedCard) return state

  const reorderedPlayer: Player = {
    ...activePlayer,
    hand: [...remainingCards.slice(0, destination), movedCard, ...remainingCards.slice(destination)],
  }

  return {
    ...state,
    players: state.players.map((player, index) => (index === state.activePlayerIndex ? reorderedPlayer : player)),
    selectedCardId: undefined,
    selectedSlot: undefined,
  }
}

export function selectSlot(state: GameState, slot: number): GameState {
  if (state.status !== 'playing' || !state.selectedCardId || slot < 0 || slot > state.timeline.length) return state

  return { ...state, selectedSlot: slot }
}

export function placeCard(state: GameState, cardId: string, slot: number): GameState {
  const activePlayer = state.players[state.activePlayerIndex]
  if (
    state.status !== 'playing'
    || !activePlayer.hand.some((card) => card.id === cardId)
    || slot < 0
    || slot > state.timeline.length
  ) return state

  return {
    ...state,
    selectedCardId: cardId,
    selectedSlot: slot,
  }
}

export function canConfirmTurn(state: GameState): boolean {
  return state.status === 'playing' && Boolean(state.selectedCardId) && state.selectedSlot !== undefined
}

export function confirmTurn(state: GameState): GameState {
  if (!canConfirmTurn(state) || state.selectedSlot === undefined || !state.selectedCardId) return state

  const activePlayer = state.players[state.activePlayerIndex]
  const playedCard = activePlayer.hand.find((card) => card.id === state.selectedCardId)
  if (!playedCard) return state

  const wasCorrect = isCardCorrectlyPlaced(state.timeline, playedCard, state.selectedSlot, state.datePrecision)
  const usedHint = state.hintedCardIds?.includes(playedCard.id)
  const scoreChange = wasCorrect ? (usedHint ? HINTED_CARD_POINTS : 1) : -1
  const remainingHand = activePlayer.hand.filter((card) => card.id !== playedCard.id)
  const deck = [...state.deck]
  const drawnCard = wasCorrect ? undefined : deck.shift()
  const updatedPlayer: Player = {
    ...activePlayer,
    hand: drawnCard ? [...remainingHand, drawnCard] : remainingHand,
    score: activePlayer.score + scoreChange,
    eliminated: !wasCorrect && !drawnCard && remainingHand.length === 0,
  }
  const players = state.players.map((player, index) => (index === state.activePlayerIndex ? updatedPlayer : player))
  const hasWinner = wasCorrect && updatedPlayer.hand.length === 0
  const everyoneEliminated = players.every((player) => player.eliminated)

  return {
    ...state,
    status: hasWinner ? 'won' : everyoneEliminated ? 'no-winner' : 'result',
    players,
    timeline: wasCorrect
      ? [...state.timeline.slice(0, state.selectedSlot), playedCard, ...state.timeline.slice(state.selectedSlot)]
      : state.timeline,
    deck,
    selectedCardId: undefined,
    selectedSlot: undefined,
    hintedCardIds: state.hintedCardIds?.filter((id) => id !== playedCard.id),
    winnerId: hasWinner ? updatedPlayer.id : undefined,
    lastTurn: {
      card: playedCard,
      wasCorrect,
      drawnCard,
      playerName: activePlayer.name,
      placementIndex: state.selectedSlot,
      scoreChange,
    },
  }
}

export function continueToNextTurn(state: GameState): GameState {
  if (state.status !== 'result') return state

  const playerCount = state.players.length
  for (let step = 1; step <= playerCount; step += 1) {
    const nextIndex = (state.activePlayerIndex + step) % playerCount
    const nextPlayer = state.players[nextIndex]
    if (!nextPlayer.eliminated && nextPlayer.hand.length > 0) {
      return { ...state, status: 'playing', activePlayerIndex: nextIndex, lastTurn: undefined }
    }
  }

  return { ...state, status: 'no-winner' }
}

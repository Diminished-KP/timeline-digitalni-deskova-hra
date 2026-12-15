import type { Difficulty, HistoricalCard } from '../types/game'

export const difficultyLabels = {
  easy: 'Lehká',
  medium: 'Střední',
  hard: 'Těžká',
} as const

const difficultyRank = { easy: 0, medium: 1, hard: 2 }

export function cardsForDifficulty(cards: readonly HistoricalCard[], difficulty: Difficulty) {
  return cards.filter((card) => difficultyRank[card.difficulty ?? 'hard'] <= difficultyRank[difficulty])
}

import type { Difficulty, HistoricalCard } from '../../types/game'
import { coldWarNotes } from './coldWar'
import { inventionsNotes } from './inventions'
import { nineteenthCenturyNotes } from './nineteenthCentury'
import { secondWorldWarNotes } from './secondWorldWar'
import { worldHistoryNotes } from './worldHistory'

const notes = new Map<string, readonly [Difficulty, string]>([
  ...Object.entries(worldHistoryNotes),
  ...Object.entries(secondWorldWarNotes),
  ...Object.entries(coldWarNotes),
  ...Object.entries(nineteenthCenturyNotes),
  ...Object.entries(inventionsNotes),
])

export function withCardNote(card: HistoricalCard): HistoricalCard {
  const note = notes.get(card.id)
  if (!note) return card
  const [difficulty, context] = note
  return { ...card, difficulty, context }
}

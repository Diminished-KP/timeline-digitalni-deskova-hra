import type { Category, HistoricalCard } from '../../types/game'
import { withCardNote } from '../cardNotes'

type CardDate = number | [year: number, month: number, day: number]
type CardEntry = [id: string, when: CardDate, category: Category, title: string, description: string]

export function cardsFrom(source: string, sourceUrl: string, entries: readonly CardEntry[]): HistoricalCard[] {
  return entries.map(([id, when, category, title, description]) => {
    const card = { id, category, title, description, source, sourceUrl }
    if (typeof when === 'number') return withCardNote({ ...card, year: when })

    const [year, month, day] = when
    return withCardNote({ ...card, year, date: { month, day } })
  })
}

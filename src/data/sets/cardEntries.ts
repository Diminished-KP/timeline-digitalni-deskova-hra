import type { Category, HistoricalCard } from '../../types/game'

type CardEntry = [id: string, year: number, category: Category, title: string, description: string]

export function cardsFrom(source: string, sourceUrl: string, entries: readonly CardEntry[]): HistoricalCard[] {
  return entries.map(([id, year, category, title, description]) => ({ id, year, category, title, description, source, sourceUrl }))
}

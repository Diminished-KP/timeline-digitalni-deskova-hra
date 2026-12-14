import type { DatePrecision, HistoricalCard } from '../types/game'

export function cardDateKey(card: HistoricalCard, precision: DatePrecision): number {
  const date = precision === 'day' ? card.date : undefined
  return card.year * 10000 + (date ? date.month * 100 + date.day : 0)
}

export function formatCardDate(card: HistoricalCard, precision: DatePrecision = 'year'): string {
  const year = card.year < 0 ? `${Math.abs(card.year)} př. n. l.` : String(card.year)
  const date = precision === 'day' ? card.date : undefined
  return date ? `${date.day}. ${date.month}. ${year}` : year
}

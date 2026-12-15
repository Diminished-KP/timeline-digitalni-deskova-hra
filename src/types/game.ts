export type Category = 'věda' | 'politika' | 'války' | 'kultura' | 'objevy' | 'společnost' | 'technologie'

export type DatePrecision = 'year' | 'day'
export type Difficulty = 'easy' | 'medium' | 'hard'

export interface HistoricalCard {
  id: string
  title: string
  year: number
  date?: { month: number; day: number }
  description: string
  difficulty?: Difficulty
  context?: string
  category: Category
  source: string
  sourceUrl?: string
}

export interface Player {
  id: string
  name: string
  hand: HistoricalCard[]
  score: number
  eliminated?: boolean
}

export type GameStatus = 'playing' | 'result' | 'won' | 'no-winner'

export interface TurnResult {
  card: HistoricalCard
  wasCorrect: boolean
  drawnCard?: HistoricalCard
  playerName: string
  placementIndex: number
  scoreChange: number
}

export interface GameState {
  status: GameStatus
  datePrecision?: DatePrecision
  players: Player[]
  activePlayerIndex: number
  timeline: HistoricalCard[]
  deck: HistoricalCard[]
  selectedCardId?: string
  selectedSlot?: number
  hintedCardIds?: readonly string[]
  lastTurn?: TurnResult
  winnerId?: string
}

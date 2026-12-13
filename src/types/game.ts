export type Category = 'věda' | 'politika' | 'války' | 'kultura' | 'objevy' | 'společnost' | 'technologie'

export interface HistoricalCard {
  id: string
  title: string
  year: number
  description: string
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
  players: Player[]
  activePlayerIndex: number
  timeline: HistoricalCard[]
  deck: HistoricalCard[]
  selectedCardId?: string
  selectedSlot?: number
  lastTurn?: TurnResult
  winnerId?: string
}

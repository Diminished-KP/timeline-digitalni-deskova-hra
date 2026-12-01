import type { HistoricalCard } from '../types/game'
import { GameCard } from './GameCard'

interface HandProps {
  playerName: string
  cards: HistoricalCard[]
  selectedCardId?: string
  disabled: boolean
  onSelect: (cardId: string) => void
}

export function Hand({ playerName, cards, selectedCardId, disabled, onSelect }: HandProps) {
  return (
    <section className="hand-section" aria-label={`Ruka hráče ${playerName}`}>
      <div className="hand-copy">
        <p className="eyebrow">{playerName} na tahu</p>
        <h2>Vyberte kartu</h2>
        <p>Datum je skryté. Klikněte na kartu a potom vyberte mezeru na časové ose.</p>
      </div>
      <div className="hand-cards">
        {cards.map((card) => (
          <GameCard
            key={card.id}
            card={card}
            selected={card.id === selectedCardId}
            onClick={disabled ? undefined : () => onSelect(card.id)}
            className="hand-card"
          />
        ))}
      </div>
    </section>
  )
}

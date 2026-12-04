import type { PointerEventHandler } from 'react'
import type { HistoricalCard } from '../types/game'
import { GameCard } from './GameCard'

interface HandProps {
  playerName: string
  cards: HistoricalCard[]
  selectedCardId?: string
  placedCardId?: string
  draggedCardId?: string
  isDropTarget?: boolean
  disabled: boolean
  onCardPointerDown: (card: HistoricalCard, event: Parameters<PointerEventHandler<HTMLButtonElement>>[0]) => void
  onCardPointerMove: PointerEventHandler<HTMLButtonElement>
  onCardPointerUp: PointerEventHandler<HTMLButtonElement>
  onCardPointerCancel: PointerEventHandler<HTMLButtonElement>
}

export function Hand({
  playerName,
  cards,
  selectedCardId,
  placedCardId,
  draggedCardId,
  isDropTarget = false,
  disabled,
  onCardPointerDown,
  onCardPointerMove,
  onCardPointerUp,
  onCardPointerCancel,
}: HandProps) {
  return (
    <section className={`hand-section ${isDropTarget ? 'is-drop-target' : ''}`} data-hand-bank aria-label={`Ruka hráče ${playerName}`}>
      <div className="hand-copy">
        <p className="eyebrow">{playerName} na tahu</p>
        <h2>Přetáhněte kartu</h2>
        <p>Podržte kartu a pusťte ji na časové ose. Vrácením sem ji uložíte zpět do ruky.</p>
      </div>
      <div className="hand-cards">
        {cards.filter((card) => card.id !== placedCardId).map((card) => (
          <GameCard
            key={card.id}
            card={card}
            selected={card.id === selectedCardId}
            onPointerDown={disabled ? undefined : (event) => onCardPointerDown(card, event)}
            onPointerMove={disabled ? undefined : onCardPointerMove}
            onPointerUp={disabled ? undefined : onCardPointerUp}
            onPointerCancel={disabled ? undefined : onCardPointerCancel}
            className={`hand-card ${card.id === draggedCardId ? 'is-dragging' : ''}`}
          />
        ))}
      </div>
    </section>
  )
}

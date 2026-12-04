import type { PointerEventHandler } from 'react'
import type { HistoricalCard } from '../types/game'
import { GameCard } from './GameCard'

interface HandProps {
  playerName: string
  cards: HistoricalCard[]
  selectedCardId?: string
  placedCardId?: string
  draggedCardId?: string
  handDropIndex?: number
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
  handDropIndex,
  isDropTarget = false,
  disabled,
  onCardPointerDown,
  onCardPointerMove,
  onCardPointerUp,
  onCardPointerCancel,
}: HandProps) {
  const cardsInHand = cards.filter((card) => card.id !== placedCardId || card.id === draggedCardId)
  const draggedCard = cardsInHand.find((card) => card.id === draggedCardId)
  const remainingCards = cardsInHand.filter((card) => card.id !== draggedCardId)
  const orderedCards = draggedCard && handDropIndex !== undefined
    ? [
        ...remainingCards.slice(0, handDropIndex),
        draggedCard,
        ...remainingCards.slice(handDropIndex),
      ]
    : cardsInHand

  return (
    <section className={`hand-section ${isDropTarget ? 'is-drop-target' : ''}`} data-hand-bank aria-label={`Ruka hráče ${playerName}`}>
      <div className="hand-copy">
        <p className="eyebrow">{playerName} na tahu</p>
        <h2>Přetáhněte kartu</h2>
        <p>Podržte kartu a pusťte ji na časové ose. V ruce ji můžete vložit mezi jiné karty, nebo sem vrátit.</p>
      </div>
      <div className="hand-cards">
        {orderedCards.map((card) => (
          <div className="hand-card-wrapper" data-hand-card-id={card.id} key={card.id}>
            <GameCard
              card={card}
              selected={card.id === selectedCardId}
              onPointerDown={disabled ? undefined : (event) => onCardPointerDown(card, event)}
              onPointerMove={disabled ? undefined : onCardPointerMove}
              onPointerUp={disabled ? undefined : onCardPointerUp}
              onPointerCancel={disabled ? undefined : onCardPointerCancel}
              className={`hand-card ${card.id === draggedCardId ? 'is-dragging' : ''}`}
            />
          </div>
        ))}
      </div>
    </section>
  )
}

import type { PointerEventHandler } from 'react'
import type { HistoricalCard } from '../types/game'
import { CardInfoButton } from './CardInfoButton'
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
  onCardSelect: (card: HistoricalCard) => void
  onInspectCard: (card: HistoricalCard) => void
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
  onCardSelect,
  onInspectCard,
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
        <h2>Karty v ruce</h2>
      </div>
      <div className="hand-cards">
        {orderedCards.map((card) => (
          <div className="hand-card-wrapper card-with-info" data-hand-card-id={card.id} key={card.id}>
            <GameCard
              card={card}
              selected={card.id === selectedCardId}
              onPointerDown={disabled ? undefined : (event) => onCardPointerDown(card, event)}
              onClick={disabled ? undefined : () => onCardSelect(card)}
              onInspect={onInspectCard}
              className={`hand-card ${card.id === draggedCardId ? 'is-dragging' : ''}`}
            />
            <CardInfoButton card={card} onInspect={onInspectCard} />
          </div>
        ))}
      </div>
    </section>
  )
}

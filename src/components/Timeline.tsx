import type { PointerEventHandler } from 'react'
import type { HistoricalCard } from '../types/game'
import { GameCard } from './GameCard'

interface TimelineProps {
  cards: HistoricalCard[]
  selectedSlot?: number
  canSelectSlot?: boolean
  onSelectSlot?: (slot: number) => void
  pendingCard?: HistoricalCard
  canConfirmPlacement?: boolean
  onConfirmPlacement?: () => void
  dropTargetSlot?: number
  onPendingCardPointerDown?: PointerEventHandler<HTMLDivElement>
  onPendingCardPointerMove?: PointerEventHandler<HTMLDivElement>
  onPendingCardPointerUp?: PointerEventHandler<HTMLDivElement>
  onPendingCardPointerCancel?: PointerEventHandler<HTMLDivElement>
  showSlots?: boolean
  isReadOnly?: boolean
}

export function Timeline({
  cards,
  selectedSlot,
  canSelectSlot = false,
  onSelectSlot,
  pendingCard,
  canConfirmPlacement = false,
  onConfirmPlacement,
  dropTargetSlot,
  onPendingCardPointerDown,
  onPendingCardPointerMove,
  onPendingCardPointerUp,
  onPendingCardPointerCancel,
  showSlots = true,
  isReadOnly = false,
}: TimelineProps) {
  return (
    <section className="timeline-section" aria-label="Časová osa">
      <div className="section-heading">
        <div>
          <p className="eyebrow">{isReadOnly ? 'Výsledek hry' : 'Herní plocha'}</p>
          <h2>Časová osa</h2>
        </div>
        {!isReadOnly && <span className="timeline-tip">Přetáhněte kartu do mezery na časové ose.</span>}
      </div>
      <div className="timeline-scroll">
        <div className="timeline" data-timeline>
          {cards.map((card, index) => (
            <div className="timeline-item" key={card.id}>
              {showSlots && (
                <Placement
                  slot={index}
                  selected={selectedSlot === index}
                  dropTarget={dropTargetSlot === index}
                  card={selectedSlot === index ? pendingCard : undefined}
                  canConfirm={canConfirmPlacement}
                  onConfirm={onConfirmPlacement}
                  disabled={!canSelectSlot}
                  onClick={() => onSelectSlot?.(index)}
                  onPointerDown={onPendingCardPointerDown}
                  onPointerMove={onPendingCardPointerMove}
                  onPointerUp={onPendingCardPointerUp}
                  onPointerCancel={onPendingCardPointerCancel}
                  label={index === 0 ? 'Před první kartu' : `Mezi kartou ${index} a ${index + 1}`}
                />
              )}
              <div data-timeline-card><GameCard card={card} revealYear className="timeline-card" /></div>
            </div>
          ))}
          {showSlots && (
            <Placement
              slot={cards.length}
              selected={selectedSlot === cards.length}
              dropTarget={dropTargetSlot === cards.length}
              card={selectedSlot === cards.length ? pendingCard : undefined}
              canConfirm={canConfirmPlacement}
              onConfirm={onConfirmPlacement}
              disabled={!canSelectSlot}
              onClick={() => onSelectSlot?.(cards.length)}
              onPointerDown={onPendingCardPointerDown}
              onPointerMove={onPendingCardPointerMove}
              onPointerUp={onPendingCardPointerUp}
              onPointerCancel={onPendingCardPointerCancel}
              label="Za poslední kartu"
            />
          )}
        </div>
      </div>
    </section>
  )
}

interface PlacementProps {
  slot: number
  selected: boolean
  dropTarget: boolean
  card?: HistoricalCard
  canConfirm: boolean
  onConfirm?: () => void
  disabled: boolean
  onClick: () => void
  label: string
  onPointerDown?: PointerEventHandler<HTMLDivElement>
  onPointerMove?: PointerEventHandler<HTMLDivElement>
  onPointerUp?: PointerEventHandler<HTMLDivElement>
  onPointerCancel?: PointerEventHandler<HTMLDivElement>
}

function Placement({
  slot,
  selected,
  dropTarget,
  card,
  canConfirm,
  onConfirm,
  disabled,
  onClick,
  label,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
}: PlacementProps) {
  if (selected && card) {
    return (
      <div
        className={`placement-preview ${dropTarget ? 'is-drop-target' : ''}`}
        data-timeline-slot={slot}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
      >
        <GameCard card={card} className="placement-card" />
        {canConfirm && (
          <button
            type="button"
            className="placement-confirm"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={onConfirm}
            aria-label={`Potvrdit umístění karty ${card.title}`}
          >
            ✓
          </button>
        )}
      </div>
    )
  }

  return (
    <button
      type="button"
      className={`timeline-slot ${selected ? 'is-selected' : ''} ${dropTarget ? 'is-drop-target' : ''}`}
      data-timeline-slot={slot}
      disabled={disabled}
      onClick={onClick}
      aria-label={label}
    >
      <span aria-hidden="true" />
    </button>
  )
}

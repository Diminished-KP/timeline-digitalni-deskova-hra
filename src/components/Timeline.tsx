import { useLayoutEffect, useRef, useState, type PointerEventHandler } from 'react'
import type { DatePrecision, HistoricalCard } from '../types/game'
import { CardInfoButton } from './CardInfoButton'
import { GameCard } from './GameCard'

interface TimelineProps {
  cards: HistoricalCard[]
  datePrecision?: DatePrecision
  selectedSlot?: number
  canSelectSlot?: boolean
  onSelectSlot?: (slot: number) => void
  pendingCard?: HistoricalCard
  canConfirmPlacement?: boolean
  onConfirmPlacement?: () => void
  dropTargetSlot?: number
  onPendingCardPointerDown?: PointerEventHandler<HTMLDivElement>
  onInspectCard: (card: HistoricalCard) => void
  showSlots?: boolean
}

export function Timeline({
  cards,
  datePrecision = 'year',
  selectedSlot,
  canSelectSlot = false,
  onSelectSlot,
  pendingCard,
  canConfirmPlacement = false,
  onConfirmPlacement,
  dropTargetSlot,
  onPendingCardPointerDown,
  onInspectCard,
  showSlots = true,
}: TimelineProps) {
  const lane = useRef<HTMLDivElement>(null)
  const [pageSize, setPageSize] = useState(1)
  const [firstCard, setFirstCard] = useState(0)
  const lastPage = Math.max(0, Math.ceil(cards.length / pageSize) - 1)
  const page = Math.min(lastPage, Math.floor(firstCard / pageSize))
  const start = page * pageSize
  const end = Math.min(start + pageSize, cards.length)
  const changePage = (next: number) => setFirstCard(next * pageSize)
  const showPlacementLink = selectedSlot !== undefined && (selectedSlot < start || selectedSlot > end)

  useLayoutEffect(() => {
    const element = lane.current
    if (!element) return
    // Reserve room for the pending card and all insertion buttons.
    const measure = () => {
      const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize)
      const cardAndSlot = 9 * rem
      const placementSpace = 9.25 * rem
      setPageSize(Math.max(1, Math.min(7, Math.floor((element.clientWidth - placementSpace) / cardAndSlot))))
    }
    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(element)
    return () => resize.disconnect()
  }, [])

  return (
    <section className="timeline-section" aria-label="Časová osa">
      <div className="section-heading">
        <h2>Časová osa</h2>
        {lastPage > 0 && (
          <nav className="timeline-pages" aria-label="Stránky časové osy">
            {showPlacementLink && (
              <button type="button" className="timeline-pending-link" onClick={() => changePage(Math.min(lastPage, Math.floor(selectedSlot / pageSize)))}
                aria-label="Zobrazit umístěnou kartu">Umístění</button>
            )}
            <button type="button" onClick={() => changePage(page - 1)} disabled={page === 0} aria-label="Starší karty">←</button>
            <span aria-live="polite">{start + 1}–{end} / {cards.length}</span>
            <button type="button" onClick={() => changePage(page + 1)} disabled={page === lastPage} aria-label="Novější karty">→</button>
          </nav>
        )}
      </div>
      <div className="timeline-lane" ref={lane}>
        <div className="timeline" data-timeline data-timeline-end={end}>
          {cards.slice(start, end).map((card, offset) => {
            const index = start + offset
            return (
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
                    onInspectCard={onInspectCard}
                    label={index === 0 ? 'Před první kartu' : `Mezi kartou ${index} a ${index + 1}`}
                  />
                )}
                <div data-timeline-card={index} className="card-with-info">
                  <GameCard card={card} revealDate={datePrecision} onInspect={onInspectCard} className="timeline-card" />
                  <CardInfoButton card={card} onInspect={onInspectCard} />
                </div>
              </div>
            )
          })}
          {showSlots && (
            <Placement
              slot={end}
              selected={selectedSlot === end}
              dropTarget={dropTargetSlot === end}
              card={selectedSlot === end ? pendingCard : undefined}
              canConfirm={canConfirmPlacement}
              onConfirm={onConfirmPlacement}
              disabled={!canSelectSlot}
              onClick={() => onSelectSlot?.(end)}
              onPointerDown={onPendingCardPointerDown}
              onInspectCard={onInspectCard}
              label={end === cards.length ? 'Za poslední kartu' : `Mezi kartou ${end} a ${end + 1}`}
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
  onInspectCard: (card: HistoricalCard) => void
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
  onInspectCard,
}: PlacementProps) {
  if (selected && card) {
    return (
      <div
        className={`placement-preview ${dropTarget ? 'is-drop-target' : ''}`}
        data-timeline-slot={slot}
        onPointerDown={onPointerDown}
      >
        <div className="card-with-info">
          <GameCard card={card} onInspect={onInspectCard} className="placement-card" />
          <CardInfoButton card={card} onInspect={onInspectCard} />
        </div>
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
      <span aria-hidden="true">+</span>
    </button>
  )
}

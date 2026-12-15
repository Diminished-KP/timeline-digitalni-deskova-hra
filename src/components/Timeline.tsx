import { useLayoutEffect, useRef, useState } from 'react'
import type { DatePrecision, HistoricalCard } from '../types/game'
import { CardInfoButton } from './CardInfoButton'
import { GameCard } from './GameCard'

interface TimelineProps {
  cards: HistoricalCard[]
  datePrecision?: DatePrecision
  canSelectSlot?: boolean
  onSelectSlot?: (slot: number) => void
  highlightedCardId?: string
  dropTargetSlot?: number
  onInspectCard: (card: HistoricalCard) => void
  showSlots?: boolean
}

export function Timeline({
  cards,
  datePrecision = 'year',
  canSelectSlot = false,
  onSelectSlot,
  highlightedCardId,
  dropTargetSlot,
  onInspectCard,
  showSlots = true,
}: TimelineProps) {
  const lane = useRef<HTMLDivElement>(null)
  const [pageSize, setPageSize] = useState(1)
  const [firstCard, setFirstCard] = useState(0)
  const highlightIndex = cards.findIndex((card) => card.id === highlightedCardId)
  const lastPage = Math.max(0, Math.ceil(cards.length / pageSize) - 1)
  const page = Math.min(lastPage, Math.floor((highlightIndex >= 0 ? highlightIndex : firstCard) / pageSize))
  const start = page * pageSize
  const end = Math.min(start + pageSize, cards.length)

  useLayoutEffect(() => {
    const element = lane.current
    if (!element) return
    const measure = () => {
      const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize)
      const slotSpace = 1.5 * rem
      setPageSize(Math.max(1, Math.min(7, Math.floor((element.clientWidth - slotSpace) / (9 * rem)))))
    }
    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(element)
    return () => resize.disconnect()
  }, [])

  useLayoutEffect(() => {
    if (highlightIndex >= 0) setFirstCard(highlightIndex)
  }, [highlightIndex])

  const slot = (index: number) => (
    <button
      type="button"
      className={`timeline-slot ${dropTargetSlot === index ? 'is-drop-target' : ''}`}
      data-timeline-slot={index}
      disabled={!canSelectSlot}
      onClick={() => onSelectSlot?.(index)}
      aria-label={index === 0 ? 'Před první kartu' : index === cards.length ? 'Za poslední kartu' : `Mezi kartou ${index} a ${index + 1}`}
    >
      <span aria-hidden="true">+</span>
    </button>
  )

  return (
    <section className="timeline-section" aria-label="Časová osa">
      <div className="section-heading">
        <h2>Časová osa</h2>
        {lastPage > 0 && (
          <nav className="timeline-pages" aria-label="Stránky časové osy">
            <button type="button" onClick={() => setFirstCard((page - 1) * pageSize)}
              disabled={page === 0 || highlightIndex >= 0} aria-label="Starší karty">←</button>
            <span aria-live="polite">{start + 1}–{end} / {cards.length}</span>
            <button type="button" onClick={() => setFirstCard((page + 1) * pageSize)}
              disabled={page === lastPage || highlightIndex >= 0} aria-label="Novější karty">→</button>
          </nav>
        )}
      </div>
      <div className="timeline-lane" ref={lane}>
        <div className="timeline" data-timeline data-timeline-end={end}>
          {cards.slice(start, end).map((card, offset) => {
            const index = start + offset
            return (
              <div className="timeline-item" key={card.id}>
                {showSlots && slot(index)}
                <div data-timeline-card={index} className={`card-with-info ${card.id === highlightedCardId ? 'is-placed-correctly' : ''}`}>
                  <GameCard card={card} revealDate={datePrecision} onInspect={onInspectCard} className="timeline-card" />
                  <CardInfoButton card={card} onInspect={onInspectCard} />
                </div>
              </div>
            )
          })}
          {showSlots && slot(end)}
        </div>
      </div>
    </section>
  )
}

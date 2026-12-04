import type { HistoricalCard } from '../types/game'
import { GameCard } from './GameCard'

interface TimelineProps {
  cards: HistoricalCard[]
  selectedSlot?: number
  canSelectSlot?: boolean
  onSelectSlot?: (slot: number) => void
  showSlots?: boolean
  isReadOnly?: boolean
}

export function Timeline({
  cards,
  selectedSlot,
  canSelectSlot = false,
  onSelectSlot,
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
        {!isReadOnly && <span className="timeline-tip">Vyberte mezeru, kam kartu zařadíte.</span>}
      </div>
      <div className="timeline-scroll">
        <div className="timeline">
          {cards.map((card, index) => (
            <div className="timeline-item" key={card.id}>
              {showSlots && (
                <TimelineSlot
                  selected={selectedSlot === index}
                  disabled={!canSelectSlot}
                  onClick={() => onSelectSlot?.(index)}
                  label={index === 0 ? 'Před první kartu' : `Mezi kartou ${index} a ${index + 1}`}
                />
              )}
              <GameCard card={card} revealYear className="timeline-card" />
            </div>
          ))}
          {showSlots && (
            <TimelineSlot
              selected={selectedSlot === cards.length}
              disabled={!canSelectSlot}
              onClick={() => onSelectSlot?.(cards.length)}
              label="Za poslední kartu"
            />
          )}
        </div>
      </div>
    </section>
  )
}

interface TimelineSlotProps {
  selected: boolean
  disabled: boolean
  onClick: () => void
  label: string
}

function TimelineSlot({ selected, disabled, onClick, label }: TimelineSlotProps) {
  return (
    <button
      type="button"
      className={`timeline-slot ${selected ? 'is-selected' : ''}`}
      disabled={disabled}
      onClick={onClick}
      aria-label={label}
    >
      <span>{selected ? 'Sem' : '+'}</span>
    </button>
  )
}

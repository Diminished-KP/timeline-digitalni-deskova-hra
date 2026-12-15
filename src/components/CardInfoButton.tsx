import type { HistoricalCard } from '../types/game'

export function CardInfoButton({ card, onInspect }: { card: HistoricalCard; onInspect: (card: HistoricalCard) => void }) {
  return (
    <button type="button" className="card-info-button" data-card-info aria-label={`Podrobnosti o kartě ${card.title}`}
      onPointerDown={(event) => event.stopPropagation()} onClick={() => onInspect(card)}>
      <span aria-hidden="true">ⓘ</span>
    </button>
  )
}

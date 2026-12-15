import type { HistoricalCard } from '../types/game'

interface CardInfoButtonProps {
  card: HistoricalCard
  onInspect: (card: HistoricalCard) => void
  isHint?: boolean
  used?: boolean
}

export function CardInfoButton({ card, onInspect, isHint, used }: CardInfoButtonProps) {
  const label = isHint ? (used ? 'Znovu otevřít nápovědu ke kartě' : 'Nápověda ke kartě za půl bodu') : 'Podrobnosti o kartě'
  return (
    <button type="button" className={`card-info-button${used ? ' is-used' : ''}`} data-card-info
      title={label} aria-label={`${label} ${card.title}`}
      onPointerDown={(event) => event.stopPropagation()} onClick={() => onInspect(card)}>
      <span aria-hidden="true">ⓘ</span>
    </button>
  )
}

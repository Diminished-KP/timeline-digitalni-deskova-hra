import type { PointerEventHandler } from 'react'
import type { HistoricalCard } from '../types/game'

interface GameCardProps {
  card: HistoricalCard
  revealYear?: boolean
  selected?: boolean
  onClick?: () => void
  onPointerDown?: PointerEventHandler<HTMLButtonElement>
  onPointerMove?: PointerEventHandler<HTMLButtonElement>
  onPointerUp?: PointerEventHandler<HTMLButtonElement>
  onPointerCancel?: PointerEventHandler<HTMLButtonElement>
  className?: string
}

export function GameCard({
  card,
  revealYear = false,
  selected = false,
  onClick,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  className = '',
}: GameCardProps) {
  const content = (
    <>
      <span className="card-category">{card.category}</span>
      <h3>{card.title}</h3>
      <p>{card.description}</p>
      {revealYear && <strong className="card-year">{formatYear(card.year)}</strong>}
    </>
  )

  if (onClick || onPointerDown) {
    return (
      <button
        type="button"
        className={`game-card game-card-button ${selected ? 'is-selected' : ''} ${className}`}
        onClick={onClick}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        aria-pressed={selected}
      >
        {content}
      </button>
    )
  }

  return <article className={`game-card ${className}`}>{content}</article>
}

export function formatYear(year: number): string {
  return year < 0 ? `${Math.abs(year)} př. n. l.` : String(year)
}

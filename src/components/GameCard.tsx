import type { KeyboardEvent, PointerEventHandler, SyntheticEvent } from 'react'
import type { HistoricalCard } from '../types/game'

interface GameCardProps {
  card: HistoricalCard
  revealYear?: boolean
  selected?: boolean
  onClick?: () => void
  onPointerDown?: PointerEventHandler<HTMLButtonElement>
  onInspect?: (card: HistoricalCard) => void
  className?: string
}

export function GameCard({
  card,
  revealYear = false,
  selected = false,
  onClick,
  onPointerDown,
  onInspect,
  className = '',
}: GameCardProps) {
  const inspect = (event: SyntheticEvent<HTMLElement>) => {
    event.preventDefault()
    event.currentTarget.focus({ preventScroll: true })
    onInspect?.(card)
  }

  const inspectProps = onInspect && {
    onContextMenu: inspect,
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) inspect(event)
    },
    'aria-keyshortcuts': 'Shift+F10',
  }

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
        aria-pressed={selected}
        {...inspectProps}
      >
        {content}
      </button>
    )
  }

  return (
    <article className={`game-card ${className}`} tabIndex={onInspect ? 0 : undefined} {...inspectProps}>
      {content}
    </article>
  )
}

export function formatYear(year: number): string {
  return year < 0 ? `${Math.abs(year)} př. n. l.` : String(year)
}

import type { KeyboardEvent, PointerEventHandler, SyntheticEvent } from 'react'
import { formatCardDate } from '../logic/cardDate'
import type { DatePrecision, HistoricalCard } from '../types/game'

interface GameCardProps {
  card: HistoricalCard
  revealDate?: DatePrecision
  selected?: boolean
  onClick?: () => void
  onPointerDown?: PointerEventHandler<HTMLButtonElement>
  onInspect?: (card: HistoricalCard) => void
  className?: string
}

export function GameCard({
  card,
  revealDate,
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
      {revealDate && <strong className="card-year">{formatCardDate(card, revealDate)}</strong>}
    </>
  )

  if (onClick || onPointerDown) {
    return (
      <button
        type="button"
        className={`game-card game-card-button ${selected ? 'is-selected' : ''} ${className}`}
        onClick={(event) => { if (!onPointerDown || event.detail === 0) onClick?.() }}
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

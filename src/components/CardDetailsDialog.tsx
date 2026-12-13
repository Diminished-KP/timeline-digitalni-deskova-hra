import { useId, useLayoutEffect, useRef } from 'react'
import type { HistoricalCard } from '../types/game'

interface CardDetailsDialogProps {
  card: Pick<HistoricalCard, 'category' | 'title' | 'description'> | null
  onClose: () => void
}

export function CardDetailsDialog({ card, onClose }: CardDetailsDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useLayoutEffect(() => {
    const element = dialog.current
    if (!element) return

    if (card && !element.open) element.showModal()
    else if (!card && element.open) element.close()
  }, [card])

  return (
    <dialog
      ref={dialog}
      className="card-details-dialog"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <header className="card-details-header">
        <p className="eyebrow">{card?.category}</p>
        <button type="button" className="secondary-button" onClick={onClose}>Zavřít</button>
      </header>
      <h2 id={titleId}>{card?.title}</h2>
      <p className="card-details-description">{card?.description}</p>
    </dialog>
  )
}

import { useId, useLayoutEffect, useRef } from 'react'
import type { HistoricalCard } from '../types/game'

interface CardDetailsDialogProps {
  card: Pick<HistoricalCard, 'category' | 'title' | 'description' | 'context'> | null
  countsAsHint?: boolean
  onClose: () => void
}

export function CardDetailsDialog({ card, countsAsHint, onClose }: CardDetailsDialogProps) {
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
      {card?.context && (
        <section className="card-context">
          <h3>{countsAsHint ? 'Nápověda' : 'Historický kontext'}</h3>
          <p>{card.context}</p>
        </section>
      )}
      {countsAsHint && <p className="hint-score-note">Za správné umístění této karty získáte +0,5 bodu.</p>}
    </dialog>
  )
}

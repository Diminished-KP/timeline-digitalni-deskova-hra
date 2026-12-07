import { useEffect, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type { GameState, HistoricalCard } from '../types/game'
import { canConfirmTurn, confirmTurn, continueToNextTurn, moveCardInHand, pickCard, placeCard, returnCardToHand, selectSlot } from '../logic/game'
import { GameCard } from './GameCard'
import { Hand } from './Hand'
import { PlayerStatus } from './PlayerStatus'
import { Timeline } from './Timeline'

interface GameScreenProps {
  game: GameState
  onChange: (game: GameState) => void
  onReturnToMenu: () => void
}

interface DragState {
  card: HistoricalCard
  pointerId: number
  startX: number
  startY: number
  x: number
  y: number
  hasMoved: boolean
  wasPicked: boolean
  wasPlaced: boolean
  clickToMove?: boolean
  dropTarget?: DropTarget
}

type DropTarget = { type: 'slot'; slot: number } | { type: 'hand'; insertIndex: number } | undefined

const DRAG_THRESHOLD = 8

export function GameScreen({ game, onChange, onReturnToMenu }: GameScreenProps) {
  const activePlayer = game.players[game.activePlayerIndex]
  const selectedCard = activePlayer.hand.find((card) => card.id === game.selectedCardId)
  const readyToConfirm = canConfirmTurn(game)
  const [dragState, setDragState] = useState<DragState | null>(null)

  const getDropTarget = (clientX: number, clientY: number): DropTarget => {
    const target = document.elementFromPoint(clientX, clientY)
    const slot = target?.closest<HTMLElement>('[data-timeline-slot]')
    if (slot) {
      const index = Number(slot.dataset.timelineSlot)
      if (Number.isInteger(index)) return { type: 'slot', slot: index }
    }

    const timeline = target?.closest<HTMLElement>('[data-timeline]')
    if (timeline) {
      const cards = Array.from(timeline.querySelectorAll<HTMLElement>('[data-timeline-card]'))
      const index = cards.findIndex((card) => {
        const bounds = card.getBoundingClientRect()
        return clientX < bounds.left + bounds.width / 2
      })
      return { type: 'slot', slot: index === -1 ? cards.length : index }
    }

    if (!target?.closest('[data-hand-bank]')) return undefined

    const handCards = Array.from(document.querySelectorAll<HTMLElement>('[data-hand-card-id]'))
      .filter((card) => card.dataset.handCardId !== dragState?.card.id)
    const insertIndex = handCards.findIndex((card) => {
      const bounds = card.getBoundingClientRect()
      return clientX < bounds.left + bounds.width / 2
    })

    return { type: 'hand', insertIndex: insertIndex === -1 ? handCards.length : insertIndex }
  }

  const startCardDrag = (card: HistoricalCard, event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return

    const wasPicked = game.selectedCardId === card.id
    const wasPlaced = wasPicked && game.selectedSlot !== undefined
    if (!wasPicked) onChange(pickCard(game, card.id))

    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    setDragState({
      card,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      x: event.clientX,
      y: event.clientY,
      hasMoved: false,
      wasPicked,
      wasPlaced,
    })
  }

  const moveCardDrag = (event: ReactPointerEvent<HTMLElement>) => {
    if (!dragState || dragState.pointerId !== event.pointerId) return

    const hasMoved = dragState.hasMoved
      || Math.hypot(event.clientX - dragState.startX, event.clientY - dragState.startY) >= DRAG_THRESHOLD

    setDragState({
      ...dragState,
      x: event.clientX,
      y: event.clientY,
      hasMoved,
      dropTarget: getDropTarget(event.clientX, event.clientY),
    })
  }

  const finishCardDrag = (event: ReactPointerEvent<HTMLElement>) => {
    if (!dragState || dragState.pointerId !== event.pointerId) return

    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    const completedDrag = dragState
    setDragState(null)

    if (!completedDrag.hasMoved) {
      if (event.pointerType === 'mouse') setDragState({ ...completedDrag, clickToMove: true })
      else if (completedDrag.wasPicked && !completedDrag.wasPlaced) onChange(returnCardToHand(game))
      return
    }

    const dropTarget = getDropTarget(event.clientX, event.clientY)
    if (dropTarget?.type === 'slot') {
      onChange(placeCard(game, completedDrag.card.id, dropTarget.slot))
    } else if (dropTarget?.type === 'hand') {
      onChange(moveCardInHand(game, completedDrag.card.id, dropTarget.insertIndex))
    }
  }

  const cancelCardDrag = (event: ReactPointerEvent<HTMLElement>) => {
    if (dragState?.pointerId !== event.pointerId) return
    setDragState(null)
  }

  useEffect(() => {
    if (!dragState?.clickToMove) return

    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      setDragState((current) => current && ({
        ...current,
        x: event.clientX,
        y: event.clientY,
        dropTarget: getDropTarget(event.clientX, event.clientY),
      }))
    }
    const place = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return
      const target = getDropTarget(event.clientX, event.clientY)
      if (!target) return
      event.preventDefault()
      event.stopPropagation()
      if (target.type === 'slot') onChange(placeCard(game, dragState.card.id, target.slot))
      else onChange(moveCardInHand(game, dragState.card.id, target.insertIndex))
      setDragState(null)
    }
    const cancel = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (!dragState.wasPlaced) onChange(returnCardToHand(game))
      setDragState(null)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerdown', place, true)
    window.addEventListener('keydown', cancel)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', place, true)
      window.removeEventListener('keydown', cancel)
    }
  })

  const dropTarget = dragState?.dropTarget

  return (
    <main className="game-layout">
      <header className="game-header">
        <button type="button" className="brand brand-button" onClick={onReturnToMenu} aria-label="Zpět do hlavního menu">
          <span className="brand-mark">T</span>
          <span>Timeline</span>
        </button>
        <div className="deck-counter" aria-label={`V balíčku zbývá ${game.deck.length} karet`}>
          <span aria-hidden="true">▧</span> Balíček: <strong>{game.deck.length}</strong>
        </div>
      </header>

      <div className="turn-indicator" aria-live="polite">
        <span>Na tahu</span>
        <strong>{activePlayer.name}</strong>
      </div>

      <div className="game-content">
        <PlayerStatus players={game.players} activePlayerIndex={game.activePlayerIndex} />

        <div className="board-column">
          <section className="turn-banner" aria-live="polite">
            <div>
              <p className="eyebrow">Právě hraje</p>
              <h1>{activePlayer.name}</h1>
            </div>
            <span className="turn-step">1. karta &nbsp;→&nbsp; 2. místo &nbsp;→&nbsp; 3. potvrdit</span>
          </section>

          <Timeline
            cards={game.timeline}
            selectedSlot={game.selectedSlot}
            canSelectSlot={Boolean(game.selectedCardId)}
            onSelectSlot={(slot) => onChange(selectSlot(game, slot))}
            pendingCard={selectedCard}
            canConfirmPlacement={readyToConfirm}
            onConfirmPlacement={() => onChange(confirmTurn(game))}
            dropTargetSlot={dropTarget?.type === 'slot' ? dropTarget.slot : undefined}
            onPendingCardPointerDown={(event) => selectedCard && startCardDrag(selectedCard, event)}
            onPendingCardPointerMove={moveCardDrag}
            onPendingCardPointerUp={finishCardDrag}
            onPendingCardPointerCancel={cancelCardDrag}
          />

          <section className="drag-instructions" aria-live="polite">
            <p>
              {selectedCard
                ? game.selectedSlot !== undefined
                  ? 'Umístění zkontrolujte fajfkou pod kartou, nebo ji přetáhněte zpět do ruky.'
                  : 'Teď kartu přetáhněte do vybrané mezery na časové ose.'
                : 'Kartu přetáhněte, nebo ji kliknutím zvedněte a dalším kliknutím položte.'}
            </p>
          </section>

          <Hand
            playerName={activePlayer.name}
            cards={activePlayer.hand}
            selectedCardId={game.selectedCardId}
            placedCardId={game.selectedSlot !== undefined ? selectedCard?.id : undefined}
            draggedCardId={dragState?.card.id}
            handDropIndex={dropTarget?.type === 'hand' ? dropTarget.insertIndex : undefined}
            isDropTarget={dropTarget?.type === 'hand'}
            disabled={false}
            onCardPointerDown={startCardDrag}
            onCardPointerMove={moveCardDrag}
            onCardPointerUp={finishCardDrag}
            onCardPointerCancel={cancelCardDrag}
          />
        </div>
      </div>

      {dragState && (
        <div className="drag-card-ghost" style={{ left: dragState.x, top: dragState.y }} aria-hidden="true">
          <GameCard card={dragState.card} className="drag-ghost-card" />
        </div>
      )}

      {game.status === 'result' && game.lastTurn && (
        <div className="modal-backdrop" role="presentation">
          <section className={`result-dialog ${game.lastTurn.wasCorrect ? 'is-correct' : 'is-wrong'}`} role="dialog" aria-modal="true" aria-labelledby="result-title">
            <span className="result-icon" aria-hidden="true">{game.lastTurn.wasCorrect ? '✓' : '×'}</span>
            <p className="eyebrow">{game.lastTurn.playerName}</p>
            <h2 id="result-title">{game.lastTurn.wasCorrect ? 'Správně zařazeno!' : 'Tentokrát to nevyšlo.'}</h2>
            <p>
              Událost <strong>{game.lastTurn.card.title}</strong> patří do roku <strong>{formatResultYear(game.lastTurn.card.year)}</strong>.
            </p>
            <p className="result-description">{game.lastTurn.card.description}</p>
            {game.lastTurn.card.source && <p className="source-note">Zdroj: {game.lastTurn.card.source}</p>}
            <p className={`score-change ${game.lastTurn.scoreChange > 0 ? 'is-positive' : 'is-negative'}`}>
              {game.lastTurn.scoreChange > 0 ? '+1 bod' : '−1 bod'}
            </p>
            {!game.lastTurn.wasCorrect && (
              <p className="draw-note">
                {game.lastTurn.drawnCard ? 'Za chybnou kartu jste si dobrali náhradní kartu.' : 'Balíček je prázdný, náhradní kartu nelze dobrat.'}
              </p>
            )}
            <button type="button" className="primary-button" onClick={() => onChange(continueToNextTurn(game))}>
              Další hráč
            </button>
          </section>
        </div>
      )}
    </main>
  )
}

function formatResultYear(year: number): string {
  return year < 0 ? `${Math.abs(year)} př. n. l.` : String(year)
}

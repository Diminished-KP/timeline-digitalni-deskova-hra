import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type { GameState, HistoricalCard } from '../types/game'
import { formatCardDate } from '../logic/cardDate'
import { canConfirmTurn, confirmTurn, continueToNextTurn, moveCardInHand, pickCard, placeCard, returnCardToHand, selectSlot } from '../logic/game'
import { CardDetailsDialog } from './CardDetailsDialog'
import { GameCard } from './GameCard'
import { Hand } from './Hand'
import { animateOpeningDeal } from './openingDeal'
import { PlayerStatus } from './PlayerStatus'
import { Timeline } from './Timeline'

interface GameScreenProps {
  game: GameState
  setName: string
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
  mode: 'press' | 'drag' | 'carry'
  wasPicked: boolean
  wasPlaced: boolean
  dropTarget?: DropTarget
}

type DropTarget = { type: 'slot'; slot: number } | { type: 'hand'; insertIndex: number } | undefined

const DRAG_THRESHOLD = 8

function movedPastThreshold(drag: DragState, x: number, y: number) {
  return Math.hypot(x - drag.startX, y - drag.startY) >= DRAG_THRESHOLD
}

export function GameScreen({ game, setName, onChange, onReturnToMenu }: GameScreenProps) {
  const activePlayer = game.players[game.activePlayerIndex]
  const selectedCard = activePlayer.hand.find((card) => card.id === game.selectedCardId)
  const readyToConfirm = canConfirmTurn(game)
  const [dragState, setDragState] = useState<DragState | null>(null)
  const [detailCard, setDetailCard] = useState<HistoricalCard | null>(null)
  const gameSurface = useRef<HTMLElement>(null)
  const deckStack = useRef<HTMLSpanElement>(null)
  const dealLayer = useRef<HTMLDivElement>(null)
  const activeDrag = useRef<DragState | null>(null)

  useLayoutEffect(() => {
    if (gameSurface.current && deckStack.current && dealLayer.current) {
      return animateOpeningDeal(gameSurface.current, deckStack.current, dealLayer.current)
    }
  }, [])

  const inspectCard = (card: HistoricalCard) => {
    const drag = activeDrag.current
    if (game.status === 'playing' && (!drag || drag.mode === 'carry')) setDetailCard(card)
  }

  const updateDrag = (drag: DragState | null) => {
    activeDrag.current = drag
    setDragState(drag)
  }

  const getDropTarget = (clientX: number, clientY: number, cardId: string): DropTarget => {
    const target = document.elementFromPoint(clientX, clientY)
    const slot = target?.closest<HTMLElement>('[data-timeline-slot]')
    if (slot) {
      const index = Number(slot.dataset.timelineSlot)
      if (Number.isInteger(index)) return { type: 'slot', slot: index }
    }

    const timeline = target?.closest<HTMLElement>('[data-timeline]')
    if (timeline) {
      const cards = Array.from(timeline.querySelectorAll<HTMLElement>('[data-timeline-card]'))
      const neighbor = cards.find((card) => {
        const bounds = card.getBoundingClientRect()
        return clientX < bounds.left + bounds.width / 2
      })
      return { type: 'slot', slot: Number(neighbor?.dataset.timelineCard ?? timeline.dataset.timelineEnd) }
    }

    const hand = target?.closest('[data-hand-bank]')
    if (!hand) return undefined

    const handCards = Array.from(hand.querySelectorAll<HTMLElement>('[data-hand-card-id]'))
      .filter((card) => card.dataset.handCardId !== cardId)
    const insertIndex = handCards.findIndex((card) => {
      const bounds = card.getBoundingClientRect()
      return clientX < bounds.left + bounds.width / 2
    })

    return { type: 'hand', insertIndex: insertIndex === -1 ? handCards.length : insertIndex }
  }

  const cancelDrag = () => {
    const drag = activeDrag.current
    if (!drag) return

    updateDrag(null)
    if (!drag.wasPlaced) onChange(returnCardToHand(game))
  }

  const dropCard = (drag: DragState, target: DropTarget) => {
    if (!target) {
      cancelDrag()
      return
    }

    updateDrag(null)
    if (target.type === 'slot') onChange(placeCard(game, drag.card.id, target.slot))
    else onChange(moveCardInHand(game, drag.card.id, target.insertIndex))
  }

  const startCardDrag = (card: HistoricalCard, event: ReactPointerEvent<HTMLElement>) => {
    const surface = gameSurface.current
    if (!surface || activeDrag.current || !event.isPrimary || event.button !== 0 || game.status !== 'playing') return

    const wasPicked = game.selectedCardId === card.id
    const wasPlaced = wasPicked && game.selectedSlot !== undefined
    if (!wasPicked) onChange(pickCard(game, card.id))

    event.preventDefault()
    // The hand can move its card elements while previewing a new order.
    surface.setPointerCapture(event.pointerId)
    updateDrag({
      card,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      x: event.clientX,
      y: event.clientY,
      mode: 'press',
      wasPicked,
      wasPlaced,
    })
  }

  const moveCardDrag = (event: ReactPointerEvent<HTMLElement>) => {
    const drag = activeDrag.current
    if (!drag || drag.pointerId !== event.pointerId) return
    if (drag.mode === 'press' && !movedPastThreshold(drag, event.clientX, event.clientY)) return

    updateDrag({
      ...drag,
      x: event.clientX,
      y: event.clientY,
      mode: drag.mode === 'carry' ? 'carry' : 'drag',
      dropTarget: getDropTarget(event.clientX, event.clientY, drag.card.id),
    })
  }

  const finishCardDrag = (event: ReactPointerEvent<HTMLElement>) => {
    const drag = activeDrag.current
    if (!drag || drag.mode === 'carry' || drag.pointerId !== event.pointerId) return

    if (drag.mode === 'drag' || movedPastThreshold(drag, event.clientX, event.clientY)) {
      dropCard(drag, getDropTarget(event.clientX, event.clientY, drag.card.id))
      return
    }

    if (event.pointerType === 'mouse') {
      updateDrag({ ...drag, mode: 'carry', x: event.clientX, y: event.clientY })
    } else {
      updateDrag(null)
      if (drag.wasPicked && !drag.wasPlaced) onChange(returnCardToHand(game))
    }
  }

  const placeCarriedCard = (event: ReactPointerEvent<HTMLElement>) => {
    const drag = activeDrag.current
    if (drag?.mode !== 'carry' || drag.pointerId !== event.pointerId || event.button !== 0) return
    if (event.target instanceof Element && event.target.closest('[data-card-info], .placement-confirm')) return

    const target = getDropTarget(event.clientX, event.clientY, drag.card.id)
    if (!target) return

    event.preventDefault()
    event.stopPropagation()
    event.currentTarget.setPointerCapture(event.pointerId)
    dropCard(drag, target)
  }

  const cancelPointerDrag = (event: ReactPointerEvent<HTMLElement>) => {
    const drag = activeDrag.current
    if (drag && drag.mode !== 'carry' && drag.pointerId === event.pointerId) cancelDrag()
  }

  const cancelWindowDrag = useEffectEvent(() => {
    if (!detailCard) cancelDrag()
  })
  useEffect(() => {
    const cancelOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') cancelWindowDrag()
    }
    const cancelOnBlur = () => cancelWindowDrag()
    window.addEventListener('keydown', cancelOnEscape)
    window.addEventListener('blur', cancelOnBlur)
    return () => {
      window.removeEventListener('keydown', cancelOnEscape)
      window.removeEventListener('blur', cancelOnBlur)
    }
  }, [])

  const dropTarget = dragState?.dropTarget

  return (
    <main
      className="game-layout"
      ref={gameSurface}
      onPointerDownCapture={placeCarriedCard}
      onPointerMove={detailCard ? undefined : moveCardDrag}
      onPointerUp={finishCardDrag}
      onPointerCancel={cancelPointerDrag}
      onLostPointerCapture={(event) => {
        if (event.target === event.currentTarget) cancelPointerDrag(event)
      }}
    >
      <header className="game-header">
        <button type="button" className="brand brand-button" onClick={onReturnToMenu} aria-label="Zpět do knihovny">
          <span className="brand-mark">T</span>
          <span>Knihovna</span>
        </button>
        <PlayerStatus players={game.players} activePlayerIndex={game.activePlayerIndex} />
      </header>

      <div className="game-content">
        <div className="board-column">
          <section className="turn-banner">
            <div aria-live="polite">
              <p className="eyebrow">Právě hraje · {setName}</p>
              <h1>{activePlayer.name}</h1>
            </div>
            <div className="deck-counter" aria-label={`V balíčku zbývá ${game.deck.length} karet`}>
              <span ref={deckStack} className={`table-card-back deck-stack ${game.deck.length === 0 ? 'is-empty' : ''}`} aria-hidden="true" />
              <span>Balíček <strong>{game.deck.length}</strong></span>
            </div>
          </section>

          <Timeline
            cards={game.timeline}
            datePrecision={game.datePrecision}
            selectedSlot={game.selectedSlot}
            canSelectSlot={Boolean(game.selectedCardId)}
            onSelectSlot={(slot) => onChange(selectSlot(game, slot))}
            pendingCard={selectedCard}
            canConfirmPlacement={readyToConfirm}
            onConfirmPlacement={() => onChange(confirmTurn(game))}
            dropTargetSlot={dropTarget?.type === 'slot' ? dropTarget.slot : undefined}
            onPendingCardPointerDown={(event) => selectedCard && startCardDrag(selectedCard, event)}
            onInspectCard={inspectCard}
          />

          <section className="drag-instructions" aria-live="polite">
            <p>
              {selectedCard
                ? game.selectedSlot !== undefined
                  ? 'Umístění zkontrolujte fajfkou pod kartou, nebo ji přetáhněte zpět do ruky.'
                  : 'Položte kartu do vybrané mezery na časové ose.'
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
            onCardSelect={(card) => {
              updateDrag(null)
              onChange(game.selectedCardId === card.id ? returnCardToHand(game) : pickCard(game, card.id))
            }}
            onInspectCard={inspectCard}
          />
        </div>
      </div>

      <div className="deal-animation" ref={dealLayer} aria-hidden="true" />

      {dragState && (
        <div className="drag-card-ghost" style={{ left: dragState.x, top: dragState.y }} aria-hidden="true">
          <GameCard card={dragState.card} className="drag-ghost-card" />
        </div>
      )}

      <CardDetailsDialog card={detailCard} onClose={() => setDetailCard(null)} />

      {game.status === 'result' && game.lastTurn && (
        <div className="modal-backdrop" role="presentation">
          <section className={`result-dialog ${game.lastTurn.wasCorrect ? 'is-correct' : 'is-wrong'}`} role="dialog" aria-modal="true" aria-labelledby="result-title">
            <span className="result-icon" aria-hidden="true">{game.lastTurn.wasCorrect ? '✓' : '×'}</span>
            <p className="eyebrow">{game.lastTurn.playerName}</p>
            <h2 id="result-title">{game.lastTurn.wasCorrect ? 'Správně zařazeno!' : 'Tentokrát to nevyšlo.'}</h2>
            <p>
              Událost <strong>{game.lastTurn.card.title}</strong> {game.datePrecision === 'day' ? 'má datum' : 'patří do roku'} <strong>{formatCardDate(game.lastTurn.card, game.datePrecision)}</strong>.
            </p>
            <p className="result-description">{game.lastTurn.card.description}</p>
            {game.lastTurn.card.source && (
              <p className="source-note">
                Zdroj: {game.lastTurn.card.sourceUrl
                  ? <a href={game.lastTurn.card.sourceUrl} target="_blank" rel="noreferrer">{game.lastTurn.card.source}</a>
                  : game.lastTurn.card.source}
              </p>
            )}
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

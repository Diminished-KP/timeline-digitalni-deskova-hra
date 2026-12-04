import type { GameState } from '../types/game'
import { canConfirmTurn, confirmTurn, continueToNextTurn, selectCard, selectSlot } from '../logic/game'
import { Hand } from './Hand'
import { PlayerStatus } from './PlayerStatus'
import { Timeline } from './Timeline'

interface GameScreenProps {
  game: GameState
  onChange: (game: GameState) => void
  onReturnToMenu: () => void
}

export function GameScreen({ game, onChange, onReturnToMenu }: GameScreenProps) {
  const activePlayer = game.players[game.activePlayerIndex]
  const selectedCard = activePlayer.hand.find((card) => card.id === game.selectedCardId)
  const readyToConfirm = canConfirmTurn(game)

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
          />

          <section className="confirmation-panel" aria-live="polite">
            <div>
              <p className="eyebrow">Váš tah</p>
              <p className="confirmation-text">
                {selectedCard
                  ? game.selectedSlot !== undefined
                    ? `Karta „${selectedCard.title}“ je připravena k odhalení.`
                    : 'Teď vyberte mezeru na časové ose.'
                  : 'Vyberte jednu kartu ze své ruky.'}
              </p>
            </div>
            <button type="button" className="primary-button" disabled={!readyToConfirm} onClick={() => onChange(confirmTurn(game))}>
              Potvrdit umístění
            </button>
          </section>

          <Hand
            playerName={activePlayer.name}
            cards={activePlayer.hand}
            selectedCardId={game.selectedCardId}
            disabled={false}
            onSelect={(cardId) => onChange(selectCard(game, cardId))}
          />
        </div>
      </div>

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

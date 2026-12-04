import type { GameState } from '../types/game'
import { Timeline } from './Timeline'

interface EndScreenProps {
  game: GameState
  onNewGame: () => void
  onMenu: () => void
}

export function EndScreen({ game, onNewGame, onMenu }: EndScreenProps) {
  const winner = game.players.find((player) => player.id === game.winnerId)
  const hasWinner = game.status === 'won' && winner

  return (
    <main className="end-page">
      <section className="end-card">
        <span className="victory-seal" aria-hidden="true">{hasWinner ? '★' : '⌛'}</span>
        <p className="eyebrow">Konec hry</p>
        <h1>{hasWinner ? `${winner.name} vítězí!` : 'Tentokrát bez vítěze'}</h1>
        <p>
          {hasWinner
            ? 'Všechny své karty správně zařadil na časovou osu.'
            : 'Balíček došel a žádnému hráči už nezůstala karta, kterou by mohl správně umístit.'}
        </p>
        {hasWinner && <p className="winner-stat">Na časové ose je nyní <strong>{game.timeline.length}</strong> historických událostí.</p>}
        <div className="end-timeline">
          <Timeline cards={game.timeline} showSlots={false} isReadOnly />
        </div>
        <div className="end-actions">
          <button type="button" className="primary-button" onClick={onNewGame}>Nová hra</button>
          <button type="button" className="secondary-button" onClick={onMenu}>Hlavní menu</button>
        </div>
      </section>
    </main>
  )
}

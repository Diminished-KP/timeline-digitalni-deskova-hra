import { useState } from 'react'
import type { GameState, HistoricalCard } from '../types/game'
import { CardDetailsDialog } from './CardDetailsDialog'
import { formatScore } from '../logic/game'
import { Timeline } from './Timeline'

interface EndScreenProps {
  game: GameState
  onNewGame: () => void
  onMenu: () => void
}

export function EndScreen({ game, onNewGame, onMenu }: EndScreenProps) {
  const [showTimeline, setShowTimeline] = useState(false)
  const [detailCard, setDetailCard] = useState<HistoricalCard | null>(null)
  const winner = game.players.find((player) => player.id === game.winnerId)
  const hasWinner = game.status === 'won' && winner
  const standings = [...game.players].sort((first, second) => second.score - first.score || first.name.localeCompare(second.name, 'cs'))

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
        {showTimeline ? (
          <div className="end-timeline">
            <Timeline cards={game.timeline} datePrecision={game.datePrecision} showSlots={false} onInspectCard={setDetailCard} />
            <button type="button" className="secondary-button timeline-back-button" onClick={() => setShowTimeline(false)}>
              ← Zpět na výsledky
            </button>
          </div>
        ) : (
          <section className="scoreboard" aria-labelledby="scoreboard-title">
            <div className="scoreboard-heading">
              <div>
                <p className="eyebrow">Finální výsledky</p>
                <h2 id="scoreboard-title">Skóre hráčů</h2>
              </div>
              <span>Správně +1 · s nápovědou +0,5 · chybně −1</span>
            </div>
            <table className="score-table">
              <thead>
                <tr>
                  <th scope="col">#</th>
                  <th scope="col">Hráč</th>
                  <th scope="col">Body</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((player, index) => (
                  <tr key={player.id} className={player.id === winner?.id ? 'is-winner' : ''}>
                    <td>{index + 1}.</td>
                    <th scope="row">{player.name}</th>
                    <td className={player.score > 0 ? 'is-positive' : player.score < 0 ? 'is-negative' : ''}>
                      {formatScore(player.score, true)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button type="button" className="secondary-button scoreboard-timeline-button" onClick={() => setShowTimeline(true)}>
              Prohlédnout časovou osu
            </button>
          </section>
        )}
        <div className="end-actions">
          <button type="button" className="primary-button" onClick={onNewGame}>Nová hra</button>
          <button type="button" className="secondary-button" onClick={onMenu}>Knihovna</button>
        </div>
      </section>
      <CardDetailsDialog card={detailCard} onClose={() => setDetailCard(null)} />
    </main>
  )
}

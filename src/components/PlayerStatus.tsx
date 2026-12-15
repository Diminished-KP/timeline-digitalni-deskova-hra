import type { Player } from '../types/game'
import { formatScore } from '../logic/game'

interface PlayerStatusProps {
  players: Player[]
  activePlayerIndex: number
  earnedPoints?: number
}

export function PlayerStatus({ players, activePlayerIndex, earnedPoints }: PlayerStatusProps) {
  return (
    <aside className="players-panel" aria-label="Stav hráčů">
      <ul className="players-list">
        {players.map((player, index) => (
          <li key={player.id} className={index === activePlayerIndex ? 'is-active' : player.eliminated ? 'is-eliminated' : ''}>
            <span title={player.name} aria-current={index === activePlayerIndex || undefined}>{player.name}</span>
            <strong>{player.eliminated ? 'Mimo hru' : `${player.hand.length} k.`} · <span className="player-score">{formatScore(player.score)}</span> b.</strong>
            {index === activePlayerIndex && earnedPoints !== undefined && (
              <output className="score-gain" aria-label={`${player.name} získává ${formatScore(earnedPoints)} ${earnedPoints === 1 ? 'bod' : 'bodu'}`}>
                {formatScore(earnedPoints, true)} {earnedPoints === 1 ? 'bod' : 'bodu'}
              </output>
            )}
          </li>
        ))}
      </ul>
    </aside>
  )
}

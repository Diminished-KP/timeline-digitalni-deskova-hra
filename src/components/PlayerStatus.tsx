import type { Player } from '../types/game'

interface PlayerStatusProps {
  players: Player[]
  activePlayerIndex: number
}

export function PlayerStatus({ players, activePlayerIndex }: PlayerStatusProps) {
  return (
    <aside className="players-panel" aria-label="Stav hráčů">
      <ul className="players-list">
        {players.map((player, index) => (
          <li key={player.id} className={index === activePlayerIndex ? 'is-active' : player.eliminated ? 'is-eliminated' : ''}>
            <span title={player.name} aria-current={index === activePlayerIndex || undefined}>{player.name}</span>
            <strong>{player.eliminated ? 'Mimo hru' : `${player.hand.length} k.`} · {player.score} b.</strong>
          </li>
        ))}
      </ul>
    </aside>
  )
}

import type { Player } from '../types/game'

interface PlayerStatusProps {
  players: Player[]
  activePlayerIndex: number
}

export function PlayerStatus({ players, activePlayerIndex }: PlayerStatusProps) {
  return (
    <aside className="players-panel" aria-label="Stav hráčů">
      <p className="eyebrow">Hráči</p>
      <ul className="players-list">
        {players.map((player, index) => (
          <li key={player.id} className={index === activePlayerIndex ? 'is-active' : player.eliminated ? 'is-eliminated' : ''}>
            <span className="player-dot" aria-hidden="true" />
            <span>{index === activePlayerIndex && <span className="active-player-label">Na tahu: </span>}{player.name}</span>
            <strong>{player.eliminated ? 'bez karet' : `${player.hand.length} ${player.hand.length === 1 ? 'karta' : player.hand.length < 5 ? 'karty' : 'karet'}`}</strong>
          </li>
        ))}
      </ul>
    </aside>
  )
}

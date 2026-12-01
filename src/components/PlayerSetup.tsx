import { useState } from 'react'

interface PlayerSetupProps {
  onStart: (playerCount: number) => void
  onBack: () => void
}

export function PlayerSetup({ onStart, onBack }: PlayerSetupProps) {
  const [playerCount, setPlayerCount] = useState(2)

  return (
    <main className="setup-page">
      <section className="setup-card">
        <button type="button" className="text-button" onClick={onBack}>← Hlavní menu</button>
        <p className="eyebrow">Příprava hry</p>
        <h1>Kolik vás hraje?</h1>
        <p>Každý hráč začne se čtyřmi kartami. Datum na kartě uvidíte až po vyhodnocení tahu.</p>
        <div className="player-options" role="radiogroup" aria-label="Počet hráčů">
          {[2, 3, 4].map((count) => (
            <button
              type="button"
              key={count}
              className={playerCount === count ? 'is-selected' : ''}
              onClick={() => setPlayerCount(count)}
              role="radio"
              aria-checked={playerCount === count}
            >
              <strong>{count}</strong>
              <span>{count === 2 ? 'hráči' : 'hráči'}</span>
            </button>
          ))}
        </div>
        <button type="button" className="primary-button setup-start" onClick={() => onStart(playerCount)}>Rozdat karty</button>
      </section>
    </main>
  )
}

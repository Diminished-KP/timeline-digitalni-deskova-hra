import { useState } from 'react'
import type { CardSet } from '../data/cardSets'

interface PlayerSetupProps {
  roomSet: CardSet
  onStart: (playerCount: number, playerNames: string[]) => void
  onBack: () => void
}

export function PlayerSetup({ roomSet, onStart, onBack }: PlayerSetupProps) {
  const [playerCount, setPlayerCount] = useState(2)
  const [playerNames, setPlayerNames] = useState(['', '', '', ''])

  const changePlayerName = (index: number, name: string) => {
    setPlayerNames((names) => names.map((currentName, currentIndex) => (currentIndex === index ? name : currentName)))
  }

  return (
    <main className="setup-page">
      <section className="setup-card">
        <button type="button" className="text-button" onClick={onBack}>← Zpět do knihovny</button>
        <p className="eyebrow">{roomSet.name}</p>
        <h1>Kolik vás hraje?</h1>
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
              <span>hráči</span>
            </button>
          ))}
        </div>
        <fieldset className="player-names">
          <legend>Jména hráčů (volitelná)</legend>
          {Array.from({ length: playerCount }, (_, index) => (
            <label key={index}>
              <span>Hráč {index + 1}</span>
              <input
                type="text"
                value={playerNames[index]}
                onChange={(event) => changePlayerName(index, event.target.value)}
                placeholder={`Hráč ${index + 1}`}
                maxLength={24}
              />
            </label>
          ))}
        </fieldset>
        <p className="setup-deck">
          {roomSet.years && `${roomSet.years} · `}{roomSet.cards.length} karet · {roomSet.datePrecision === 'day' ? 'řazení podle celého data' : 'řazení podle roku'}
        </p>
        <button type="button" className="primary-button setup-start" onClick={() => onStart(playerCount, playerNames)}>Rozdat karty</button>
      </section>
    </main>
  )
}

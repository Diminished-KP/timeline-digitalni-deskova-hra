import { useState } from 'react'
import { cardSets, type CardSet } from '../data/cardSets'

interface PlayerSetupProps {
  onStart: (playerCount: number, playerNames: string[], set: CardSet) => void
  onBack: () => void
}

export function PlayerSetup({ onStart, onBack }: PlayerSetupProps) {
  const [playerCount, setPlayerCount] = useState(2)
  const [playerNames, setPlayerNames] = useState(['', '', '', ''])
  const [selectedSetId, setSelectedSetId] = useState(cardSets[0].id)
  const selectedSet = cardSets.find((set) => set.id === selectedSetId) ?? cardSets[0]

  const changePlayerCount = (count: number) => {
    setPlayerCount(count)
  }

  const changePlayerName = (index: number, name: string) => {
    setPlayerNames((names) => names.map((currentName, currentIndex) => (currentIndex === index ? name : currentName)))
  }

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
              onClick={() => changePlayerCount(count)}
              role="radio"
              aria-checked={playerCount === count}
            >
              <strong>{count}</strong>
              <span>{count === 2 ? 'hráči' : 'hráči'}</span>
            </button>
          ))}
        </div>
        <fieldset className="player-names">
          <legend>Jména hráčů</legend>
          <p>Jméno můžete nechat prázdné – použije se označení Hráč 1, Hráč 2…</p>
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
        <div className="card-set-picker">
          <label htmlFor="card-set">Období nebo téma</label>
          <select
            id="card-set"
            value={selectedSet.id}
            aria-describedby="card-set-count"
            onChange={(event) => setSelectedSetId(event.target.value)}
          >
            {cardSets.map((set) => (
              <option key={set.id} value={set.id}>{set.years ? `${set.name} (${set.years})` : set.name}</option>
            ))}
          </select>
          <p id="card-set-count" aria-live="polite">
            {selectedSet.cards.length} karet · {selectedSet.datePrecision === 'day' ? 'řazení podle celého data' : 'řazení podle roku'}
          </p>
        </div>
        <button type="button" className="primary-button setup-start" onClick={() => onStart(playerCount, playerNames, selectedSet)}>Rozdat karty</button>
      </section>
    </main>
  )
}

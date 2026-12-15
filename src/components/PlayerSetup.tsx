import { useState } from 'react'
import type { CardSet } from '../data/cardSets'
import { cardsForDifficulty, difficultyLabels } from '../data/difficulty'
import { CARDS_PER_PLAYER } from '../logic/game'
import type { Difficulty } from '../types/game'

interface PlayerSetupProps {
  roomSet: CardSet
  onStart: (playerCount: number, playerNames: string[], difficulty: Difficulty) => void
  onBack: () => void
}

export function PlayerSetup({ roomSet, onStart, onBack }: PlayerSetupProps) {
  const [playerCount, setPlayerCount] = useState(2)
  const [playerNames, setPlayerNames] = useState(['', '', '', ''])
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const cardCount = cardsForDifficulty(roomSet.cards, difficulty).length
  const canStart = cardCount >= 1 + playerCount * CARDS_PER_PLAYER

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
        <label className="difficulty-field">
          <strong>Obtížnost</strong>
          <select value={difficulty} aria-describedby="setup-deck" onChange={(event) => setDifficulty(event.target.value as Difficulty)}>
            <option value="easy">{difficultyLabels.easy} · lehké karty</option>
            <option value="medium">{difficultyLabels.medium} · lehké a střední</option>
            <option value="hard">{difficultyLabels.hard} · všechny karty</option>
          </select>
        </label>
        <p className="setup-deck" id="setup-deck" aria-live="polite">
          {roomSet.years && `${roomSet.years} · `}{cardCount} karet · {roomSet.datePrecision === 'day' ? 'řazení podle celého data' : 'řazení podle roku'}
          {!canStart && ' · Pro tento počet hráčů je potřeba více karet.'}
        </p>
        <button type="button" className="primary-button setup-start" disabled={!canStart}
          onClick={() => onStart(playerCount, playerNames, difficulty)}>Rozdat karty</button>
      </section>
    </main>
  )
}

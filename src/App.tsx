import { useState } from 'react'
import { EndScreen } from './components/EndScreen'
import { GameScreen } from './components/GameScreen'
import { MainMenu } from './components/MainMenu'
import { PlayerSetup } from './components/PlayerSetup'
import { cardSets, type CardSet } from './data/cardSets'
import { cardsForDifficulty } from './data/difficulty'
import { createGame } from './logic/game'
import type { Difficulty, GameState } from './types/game'

type Screen = 'menu' | 'setup' | 'game'

export default function App() {
  const [screen, setScreen] = useState<Screen>('menu')
  const [game, setGame] = useState<GameState | null>(null)
  const [roomSet, setRoomSet] = useState(cardSets[0])
  const [showResults, setShowResults] = useState(false)

  const prepareGame = (set: CardSet) => {
    setRoomSet(set)
    setScreen('setup')
  }

  const startGame = (playerCount: number, playerNames: string[], difficulty: Difficulty) => {
    setShowResults(false)
    setGame(createGame(playerCount, cardsForDifficulty(roomSet.cards, difficulty), undefined, playerNames, roomSet.datePrecision))
    setScreen('game')
  }

  const returnToMenu = () => {
    setGame(null)
    setScreen('menu')
  }

  if (screen === 'menu') return <MainMenu onNewGame={prepareGame} />
  if (screen === 'setup') return <PlayerSetup roomSet={roomSet} onStart={startGame} onBack={returnToMenu} />
  if (!game) return null
  if ((game.status === 'won' && showResults) || game.status === 'no-winner') {
    return <EndScreen game={game} onNewGame={() => prepareGame(roomSet)} onMenu={returnToMenu} />
  }

  return <GameScreen game={game} setName={roomSet.name} onChange={setGame} onFinish={() => setShowResults(true)} onReturnToMenu={returnToMenu} />
}

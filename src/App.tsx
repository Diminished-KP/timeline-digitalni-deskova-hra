import { useState } from 'react'
import { EndScreen } from './components/EndScreen'
import { GameScreen } from './components/GameScreen'
import { MainMenu } from './components/MainMenu'
import { PlayerSetup } from './components/PlayerSetup'
import { createGame } from './logic/game'
import type { GameState, HistoricalCard } from './types/game'

type Screen = 'menu' | 'setup' | 'game'

export default function App() {
  const [screen, setScreen] = useState<Screen>('menu')
  const [game, setGame] = useState<GameState | null>(null)

  const startGame = (playerCount: number, playerNames: string[], cards: readonly HistoricalCard[]) => {
    setGame(createGame(playerCount, cards, undefined, playerNames))
    setScreen('game')
  }

  const returnToMenu = () => {
    setGame(null)
    setScreen('menu')
  }

  if (screen === 'menu') return <MainMenu onNewGame={() => setScreen('setup')} />
  if (screen === 'setup') return <PlayerSetup onStart={startGame} onBack={() => setScreen('menu')} />
  if (!game) return null
  if (game.status === 'won' || game.status === 'no-winner') {
    return <EndScreen game={game} onNewGame={() => setScreen('setup')} onMenu={returnToMenu} />
  }

  return <GameScreen game={game} onChange={setGame} onReturnToMenu={returnToMenu} />
}

import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { cardSets, type CardSet } from '../data/cardSets'
import { libraryRules } from '../data/libraryRules'
import type { LibraryInteraction } from '../graphics/libraryLayout'
import type { MouseLook } from '../graphics/libraryMouse'
import type { mountLibrary } from '../graphics/libraryScene'

interface MainMenuProps {
  onNewGame: (set: CardSet) => void
}

export function MainMenu({ onNewGame }: MainMenuProps) {
  const rulesDialog = useRef<HTMLDialogElement>(null)
  const roomsDialog = useRef<HTMLDialogElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<ReturnType<typeof mountLibrary>>(undefined)
  const [room, setRoom] = useState<CardSet>()
  const [interaction, setInteraction] = useState<LibraryInteraction>()
  const [mouseLook, setMouseLook] = useState<MouseLook>('inactive')
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading')
  const [rulePage, setRulePage] = useState(0)
  const page = libraryRules[rulePage]
  const changeRulePage = (index: number) => {
    const next = Math.max(0, Math.min(libraryRules.length - 1, index))
    setRulePage(next)
    scene.current?.showRulePage(next)
  }
  const readRules = () => {
    scene.current?.pause()
    changeRulePage(0)
    rulesDialog.current?.showModal()
  }
  const interact = useEffectEvent((target: LibraryInteraction) => {
    if (target === 'rules') readRules()
    else onNewGame(target)
  })

  useEffect(() => {
    let active = true
    import('../graphics/libraryScene').then(({ mountLibrary }) => {
      if (!active || !canvas.current) return
      scene.current = mountLibrary(canvas.current, {
        onRoomChange: setRoom,
        onInteractionChange: setInteraction,
        onInteract: (target) => interact(target),
        onMouseLookChange: (mode) => { if (active) setMouseLook(mode) },
        onReadyChange: (ready) => setStatus(ready ? 'ready' : 'unavailable'),
        isPaused: () => Boolean(rulesDialog.current?.open || roomsDialog.current?.open),
      })
      if (!scene.current) setStatus('unavailable')
    }).catch(() => { if (active) setStatus('unavailable') })
    return () => {
      active = false
      scene.current?.dispose()
      scene.current = undefined
    }
  }, [])

  return (
    <main className="library-lobby" data-rendered={status === 'ready' || undefined} data-mouse-look={mouseLook}>
      <div className="library-view" aria-hidden="true"><canvas ref={canvas} /></div>
      <header className="library-header">
        <h1>Time<span>line</span></h1>
        {status === 'ready' && mouseLook === 'inactive' && (
          <button type="button" className="secondary-button library-mouse-button" onClick={() => scene.current?.requestMouseLook()}>
            Zapnout rozhlížení
          </button>
        )}
        {status === 'unavailable' && (
          <button type="button" className="secondary-button" aria-haspopup="dialog" onClick={readRules}>Kniha pravidel</button>
        )}
      </header>
      {status === 'ready' && (
        <div className="library-interaction" aria-live="polite">
          {interaction && (
            <button type="button" className="library-use-button" aria-keyshortcuts="E"
              aria-haspopup={interaction === 'rules' ? 'dialog' : undefined} onClick={() => scene.current?.interact()}>
              <kbd>E</kbd> {interaction === 'rules' ? 'Otevřít knihu pravidel' : 'Připravit partii'}
            </button>
          )}
        </div>
      )}
      <footer className="library-footer">
        <section className="library-controls">
          <h2 aria-live="polite">{room?.name ?? 'Historická knihovna'}</h2>
          {status === 'ready' && <>
            <p className="library-keys">
              <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> pohyb · {mouseLook === 'inactive' ? 'kliknutím zapnete rozhlížení' : <>myš rozhlížení · <kbd>Esc</kbd> uvolnit</>}
            </p>
            <p className="library-touch-help">Tažením se rozhlédnete. Balíček otevřete tlačítkem Vybrat sál.</p>
          </>}
          {status === 'unavailable' && <p>Vyberte sál ze seznamu a otevřete jeho balíček.</p>}
        </section>
        <button type="button" className="primary-button" aria-haspopup="dialog" onClick={() => {
          scene.current?.pause()
          roomsDialog.current?.showModal()
        }}>
          Vybrat sál
        </button>
      </footer>

      <dialog ref={roomsDialog} className="rules-dialog room-picker" aria-labelledby="rooms-title">
        <header className="rules-header">
          <h2 id="rooms-title">Sály knihovny</h2>
          <form method="dialog"><button className="secondary-button">Zavřít</button></form>
        </header>
        <ul className="room-list">
          {cardSets.map((set) => (
            <li key={set.id}>
              <button type="button" className="secondary-button" onClick={() => onNewGame(set)}>
                <strong>{set.name}</strong><span>{set.cards.length} karet</span>
              </button>
            </li>
          ))}
        </ul>
      </dialog>

      <dialog ref={rulesDialog} className="rules-dialog rule-book" aria-labelledby="rules-title" onKeyDown={(event) => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          changeRulePage(rulePage + (event.key === 'ArrowLeft' ? -1 : 1))
        }
      }}>
        <header className="rules-header">
          <h2 id="rules-title">Kniha pravidel</h2>
          <form method="dialog">
            <button type="submit" className="secondary-button">Zavřít</button>
          </form>
        </header>

        <section className="rule-spread" aria-live="polite">
          <h3>{page.title}</h3>
          {page.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </section>
        <nav className="rule-pagination" aria-label="Listování knihou">
          <button type="button" className="secondary-button" onClick={() => changeRulePage(rulePage - 1)}
            disabled={rulePage === 0} aria-label="Předchozí dvojstrana">←</button>
          <span>{rulePage + 1} / {libraryRules.length}</span>
          <button type="button" className="secondary-button" onClick={() => changeRulePage(rulePage + 1)}
            disabled={rulePage === libraryRules.length - 1} aria-label="Další dvojstrana">→</button>
        </nav>
      </dialog>
    </main>
  )
}

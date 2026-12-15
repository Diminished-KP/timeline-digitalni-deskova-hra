import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { cardSets, type CardSet } from '../data/cardSets'
import { CARDS_PER_PLAYER } from '../logic/game'

interface MainMenuProps {
  onNewGame: (set: CardSet) => void
}

export function MainMenu({ onNewGame }: MainMenuProps) {
  const rulesDialog = useRef<HTMLDialogElement>(null)
  const roomsDialog = useRef<HTMLDialogElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [room, setRoom] = useState<CardSet>()
  const [status, setStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading')
  const [rulePage, setRulePage] = useState(0)
  const enterRoom = useEffectEvent(onNewGame)

  useEffect(() => {
    let active = true
    let dispose: (() => void) | undefined
    import('../graphics/libraryScene').then(({ mountLibrary }) => {
      if (!active || !canvas.current) return
      dispose = mountLibrary(canvas.current, {
        onRoomChange: setRoom,
        onTableReached: (set) => enterRoom(set),
        onReadyChange: (ready) => setStatus(ready ? 'ready' : 'unavailable'),
        isPaused: () => Boolean(rulesDialog.current?.open || roomsDialog.current?.open),
      })
      if (!dispose) setStatus('unavailable')
    }).catch(() => { if (active) setStatus('unavailable') })
    return () => {
      active = false
      dispose?.()
    }
  }, [])

  return (
    <main className="library-lobby" data-rendered={status === 'ready' || undefined}>
      <div className="library-view" aria-hidden="true"><canvas ref={canvas} /></div>
      <header className="library-header">
        <h1>Time<span>line</span></h1>
        <button type="button" className="secondary-button" aria-haspopup="dialog" onClick={() => {
          setRulePage(0)
          rulesDialog.current?.showModal()
        }}>Pravidla hry</button>
      </header>
      <footer className="library-footer">
        <section className="library-controls">
          <h2 aria-live="polite">{room?.name ?? 'Historická knihovna'}</h2>
          {status === 'ready' && <>
            <p>Dojděte ke stolu v sále, jehož balíček chcete hrát.</p>
            <p className="library-keys"><kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> pohyb · <kbd>←</kbd> <kbd>→</kbd> nebo tažení myší pro rozhlížení</p>
          </>}
          {status === 'unavailable' && <p>Vyberte sál ze seznamu a otevřete jeho balíček.</p>}
        </section>
        <button type="button" className="primary-button" aria-haspopup="dialog" onClick={() => roomsDialog.current?.showModal()}>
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

      <dialog ref={rulesDialog} className="rules-dialog" aria-labelledby="rules-title">
        <header className="rules-header">
          <h2 id="rules-title">Pravidla hry</h2>
          <form method="dialog">
            <button type="submit" className="secondary-button">Zavřít</button>
          </form>
        </header>

        <nav className="rules-pages" aria-label="Části pravidel">
          {['Knihovna', 'Tah', 'Data a detaily', 'Body a konec'].map((label, index) => (
            <button type="button" className="secondary-button" key={label} aria-pressed={rulePage === index}
              onClick={() => setRulePage(index)}>{label}</button>
          ))}
        </nav>

        {rulePage === 0 && <section>
          <h3>Výběr balíčku</h3>
          <p>Hrají 2–4 hráči u jednoho zařízení. V knihovně se pohybujte klávesami WASD a rozhlížejte se šipkami nebo tažením myší. Jakmile dojdete ke stolu, otevře se příprava partie s balíčkem daného sálu. Sál můžete otevřít také přímo ze seznamu.</p>
          <p>Každý dostane {CARDS_PER_PLAYER} karty se skrytým datem. Na časové ose už leží jedna karta s odkrytým datem.</p>
        </section>}

        {rulePage === 1 && <section>
          <h3>Jak se hraje</h3>
          <p>Hráči se střídají. Kartu přetáhněte z ruky na časovou osu nebo ji zvedněte levým kliknutím a dalším kliknutím ji položte. Události řaďte od nejstarší po nejnovější a umístění potvrďte fajfkou pod kartou.</p>
          <p>Delší časovou osou listujte pomocí šipek. Se zvednutou kartou můžete přejít na další stránku a zvolit místo tam.</p>
        </section>}

        {rulePage === 2 && <section>
          <h3>Podrobnosti o kartě</h3>
          <p>Celý popis otevřete tlačítkem ⓘ, pravým kliknutím nebo zkratkou Shift + F10 na vybrané kartě.</p>
          <p>Ve druhé světové válce rozhoduje celé datum, u vícedenních událostí obvykle jejich začátek. V ostatních sálech rozhoduje rok. Karty se shodným datem lze řadit libovolně.</p>
        </section>}

        {rulePage === 3 && <section>
          <h3>Jak se počítají body</h3>
          <p>Každý začíná s 0 body.</p>
          <ul>
            <li><strong>Správně (+1 bod).</strong> Karta zůstane na časové ose a odkryje se její datum.</li>
            <li><strong>Chybně (−1 bod).</strong> Karta se vyřadí. Pokud jsou v balíčku ještě karty, doberete si náhradní.</li>
          </ul>
          <h3>Kdy hra končí</h3>
          <p>Vyhrává ten, kdo jako první správně umístí poslední kartu z ruky. Kdo ji umístí chybně a nemá odkud dobrat, vypadává. Pokud vypadnou všichni, hra končí bez vítěze.</p>
        </section>}
      </dialog>
    </main>
  )
}

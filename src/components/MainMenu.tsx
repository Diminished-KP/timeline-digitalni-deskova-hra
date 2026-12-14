import { useRef } from 'react'
import { allCards } from '../data/cardSets'
import { CARDS_PER_PLAYER } from '../logic/game'

interface MainMenuProps {
  onNewGame: () => void
}

export function MainMenu({ onNewGame }: MainMenuProps) {
  const rulesDialog = useRef<HTMLDialogElement>(null)

  return (
    <main className="landing-page">
      <section className="hero-card">
        <p className="eyebrow">Historická karetní hra</p>
        <h1>Time<span>line</span></h1>
        <p className="hero-intro">Vložte události na správné místo v dějinách. Hrajte společně u jednoho zařízení.</p>
        <div className="hero-actions">
          <button type="button" className="primary-button hero-button" onClick={onNewGame}>Nová hra</button>
          <button type="button" className="secondary-button hero-button" aria-haspopup="dialog" onClick={() => rulesDialog.current?.showModal()}>
            Pravidla hry
          </button>
        </div>
        <div className="hero-details" aria-label="Informace o hře">
          <span>2–4 hráči</span>
          <span>asi 15 minut</span>
          <span>{allCards.length} historických událostí</span>
        </div>
      </section>
      <div className="decorative-card decorative-card-one" aria-hidden="true"><b>?</b><span>Knihtisk</span></div>
      <div className="decorative-card decorative-card-two" aria-hidden="true"><b>?</b><span>Měsíc</span></div>
      <p className="landing-footer">Každá karta skrývá datum. Rozhodnou vaše znalosti a dobrý odhad.</p>

      <dialog ref={rulesDialog} className="rules-dialog" aria-labelledby="rules-title">
        <header className="rules-header">
          <h2 id="rules-title">Pravidla hry</h2>
          <form method="dialog">
            <button type="submit" className="secondary-button">Zavřít</button>
          </form>
        </header>

        <section>
          <h3>Jak se hraje</h3>
          <p>Hrají 2–4 hráči u jednoho zařízení. Před rozdáním vyberte období, téma nebo všechny karty. Každý dostane {CARDS_PER_PLAYER} karty se skrytým datem. Na časové ose už leží jedna karta s odkrytým datem.</p>
          <p>Hráči se střídají. Kartu přetáhněte z ruky na časovou osu nebo ji zvedněte levým kliknutím a dalším kliknutím ji položte. Události řaďte od nejstarší po nejnovější a umístění potvrďte fajfkou pod kartou.</p>
          <p>V sadě Druhá světová válka rozhoduje den, měsíc i rok. U vícedenní události se počítá její začátek, pokud karta neurčuje jiný okamžik. V ostatních sadách i ve volbě Všechny karty rozhoduje jen rok. Při shodném datu lze karty řadit v libovolném pořadí.</p>
        </section>

        <section>
          <h3>Podrobnosti o kartě</h3>
          <p>Pravým tlačítkem myši klikněte na kartu v ruce nebo na časové ose. Karta se zvětší a zobrazí celý popis bez data. Na klávesnici přejděte na kartu klávesou Tab a stiskněte Shift + F10. Náhled zavřete tlačítkem Zavřít nebo klávesou Esc.</p>
        </section>

        <section>
          <h3>Jak se počítají body</h3>
          <p>Každý začíná s 0 body.</p>
          <ul>
            <li><strong>Správně (+1 bod).</strong> Karta zůstane na časové ose a odkryje se její datum.</li>
            <li><strong>Chybně (−1 bod).</strong> Karta se vyřadí. Pokud jsou v balíčku ještě karty, doberete si náhradní.</li>
          </ul>
        </section>

        <section>
          <h3>Kdy hra končí</h3>
          <p>Vyhrává hráč, který jako první správně umístí poslední kartu ze své ruky, bez ohledu na skóre.</p>
          <p>Po vyčerpání balíčku se hraje dál s kartami v ruce. Kdo svou poslední kartu umístí chybně a nemůže si dobrat náhradní, vypadává. Pokud takto vypadnou všichni, hra končí bez vítěze.</p>
        </section>
      </dialog>
    </main>
  )
}

interface MainMenuProps {
  onNewGame: () => void
}

export function MainMenu({ onNewGame }: MainMenuProps) {
  return (
    <main className="landing-page">
      <section className="hero-card">
        <p className="eyebrow">Historická karetní hra</p>
        <h1>Time<span>line</span></h1>
        <p className="hero-intro">Vložte události na správné místo v dějinách. Hrajte společně u jednoho zařízení.</p>
        <button type="button" className="primary-button hero-button" onClick={onNewGame}>Nová hra</button>
        <div className="hero-details" aria-label="Informace o hře">
          <span>2–4 hráči</span>
          <span>asi 15 minut</span>
          <span>50 historických událostí</span>
        </div>
      </section>
      <div className="decorative-card decorative-card-one" aria-hidden="true"><b>1450</b><span>Knihtisk</span></div>
      <div className="decorative-card decorative-card-two" aria-hidden="true"><b>1969</b><span>Měsíc</span></div>
      <p className="landing-footer">Každá karta skrývá rok. Rozhodnou vaše znalosti a dobrý odhad.</p>
    </main>
  )
}

const FLIGHT_DURATION = 450
const DEAL_INTERVAL = 125

export function animateOpeningDeal(surface: HTMLElement, deck: HTMLElement, layer: HTMLElement): (() => void) | undefined {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  if (motion.matches || typeof layer.animate !== 'function') return

  const origin = deck.getBoundingClientRect()
  const { scrollX, scrollY } = window
  const targets = surface.querySelectorAll<HTMLElement>('[data-timeline-card], [data-hand-card-id]')
  const laneOffsets = new Map<HTMLElement, number>()
  const animations: Animation[] = []

  targets.forEach((target, index) => {
    const bounds = target.getBoundingClientRect()
    const lane = target.closest<HTMLElement>('.timeline-scroll, .hand-cards')
    if (lane) {
      const laneBounds = lane.getBoundingClientRect()
      if (bounds.right <= laneBounds.left || bounds.left >= laneBounds.right) return
      laneOffsets.set(lane, lane.scrollLeft)
    }

    const x = origin.left + origin.width / 2 - (bounds.left + bounds.width / 2)
    const y = origin.top + origin.height / 2 - (bounds.top + bounds.height / 2)
    const clone = document.createElement('span')
    clone.className = 'table-card-back flying-card'
    Object.assign(clone.style, {
      left: `${bounds.left}px`,
      top: `${bounds.top}px`,
      width: `${bounds.width}px`,
      height: `${bounds.height}px`,
    })
    layer.append(clone)

    const delay = 70 + index * DEAL_INTERVAL
    const flight = clone.animate([
      { opacity: 0, transform: `translate(${x}px, ${y}px) perspective(480px) rotateY(-27deg) rotate(-12deg) scale(0.28)` },
      { opacity: 1, transform: `translate(${x * 0.43}px, ${y * 0.43 - 24}px) perspective(480px) rotateY(12deg) rotate(7deg) scale(0.8)`, offset: 0.5 },
      { opacity: 0, transform: 'translate(0, 0) perspective(480px) rotateY(0) rotate(0) scale(1)' },
    ], { delay, duration: FLIGHT_DURATION, fill: 'backwards', easing: 'cubic-bezier(0.2, 0.65, 0.26, 1)' })
    flight.onfinish = () => clone.remove()
    const reveal = target.animate([{ opacity: 0 }, { opacity: 1 }], {
      delay: delay + FLIGHT_DURATION - 150,
      duration: 150,
      fill: 'backwards',
    })
    animations.push(flight, reveal)
  })

  const stop = () => {
    for (const animation of animations) animation.cancel()
    layer.replaceChildren()
    surface.removeEventListener('pointerdown', stop, true)
    surface.removeEventListener('keydown', stop, true)
    window.removeEventListener('resize', stop)
    window.removeEventListener('scroll', stopOnScroll, true)
    motion.removeEventListener('change', stop)
  }
  const stopOnScroll = (event: Event) => {
    if (event.target === document && (window.scrollX !== scrollX || window.scrollY !== scrollY)) stop()
    if (event.target instanceof HTMLElement) {
      const start = laneOffsets.get(event.target)
      // Scroll snapping can nudge a newly mounted card lane by a few pixels.
      if (start !== undefined && Math.abs(event.target.scrollLeft - start) > 8) stop()
    }
  }

  const lastReveal = animations.at(-1)
  if (!lastReveal) return
  lastReveal.onfinish = stop

  surface.addEventListener('pointerdown', stop, true)
  surface.addEventListener('keydown', stop, true)
  window.addEventListener('resize', stop)
  window.addEventListener('scroll', stopOnScroll, true)
  motion.addEventListener('change', stop)
  return stop
}

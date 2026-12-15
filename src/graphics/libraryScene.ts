import { Color, Fog, PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import type { CardSet } from '../data/cardSets'
import { furnishLibrary } from './libraryInterior'
import { canWalkTo, interactionAt, lobbyEntrance, roomAt, type LibraryInteraction } from './libraryLayout'
import { attachLibraryMouse, type MouseLook } from './libraryMouse'

const controls = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD'])

interface LibraryEvents {
  onRoomChange: (set?: CardSet) => void
  onInteractionChange: (target?: LibraryInteraction) => void
  onInteract: (target: LibraryInteraction) => void
  onMouseLookChange: (mode: MouseLook) => void
  onReadyChange: (ready: boolean) => void
  isPaused: () => boolean
}

export function mountLibrary(canvas: HTMLCanvasElement, events: LibraryEvents) {
  const stage = canvas.parentElement
  const context = canvas.getContext('webgl2', { alpha: false, antialias: true })
  if (!stage || !context) return

  const renderer = new WebGLRenderer({ canvas, context })
  const scene = new Scene()
  scene.background = new Color('#292019')
  scene.fog = new Fog('#292019', 13, 30)
  const interior = furnishLibrary(scene)
  const camera = new PerspectiveCamera(65, 1, 0.075, 40)
  camera.position.set(lobbyEntrance.x, 1.59, lobbyEntrance.z)
  camera.rotation.order = 'YXZ'
  camera.rotation.x = -0.23

  let room: CardSet | undefined
  let interaction: LibraryInteraction | undefined
  let frame = 0
  let lastTime = 0
  const keys = new Set<string>()
  const canPlay = () => !events.isPaused() && !context.isContextLost()

  const render = () => {
    if (!context.isContextLost()) renderer.render(scene, camera)
  }
  const resize = () => {
    const { clientWidth, clientHeight } = stage
    if (!clientWidth || !clientHeight || context.isContextLost()) return
    camera.aspect = clientWidth / clientHeight
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.setSize(clientWidth, clientHeight, false)
    render()
    events.onReadyChange(true)
  }
  const stop = () => {
    keys.clear()
    cancelAnimationFrame(frame)
    frame = 0
    lastTime = 0
  }
  const mouse = attachLibraryMouse(canvas, {
    canLook: canPlay,
    turn: (x, y) => {
      if (!x && !y) return
      camera.rotation.y -= x * 0.0032
      camera.rotation.x = Math.min(1.05, Math.max(-1.28, camera.rotation.x - y * 0.0032))
      render()
    },
    onModeChange: events.onMouseLookChange,
    onUnlock: stop,
  })
  const pause = () => {
    stop()
    mouse.release()
  }
  const updateInteraction = () => {
    const { x, z } = camera.position
    const next = interactionAt(x, z)
    if (next === interaction) return
    interaction = next
    events.onInteractionChange(next)
  }
  const interact = () => {
    if (!interaction || !canPlay()) return
    pause()
    events.onInteract(interaction)
  }
  const step = (time: number) => {
    if (!keys.size || !canPlay()) {
      stop()
      return
    }

    const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.045) : 0
    lastTime = time
    const forward = Number(keys.has('KeyW')) - Number(keys.has('KeyS'))
    const strafe = Number(keys.has('KeyD')) - Number(keys.has('KeyA'))
    const distance = 3.45 * dt / (Math.hypot(forward, strafe) || 1)
    const yaw = camera.rotation.y
    const { position } = camera
    const x = position.x + (strafe * Math.cos(yaw) - forward * Math.sin(yaw)) * distance
    const z = position.z - (forward * Math.cos(yaw) + strafe * Math.sin(yaw)) * distance
    if (canWalkTo(x, position.z)) position.x = x
    if (canWalkTo(position.x, z)) position.z = z

    const nextRoom = roomAt(position.x, position.z)?.set
    if (nextRoom !== room) {
      room = nextRoom
      events.onRoomChange(room)
    }
    updateInteraction()
    render()
    frame = requestAnimationFrame(step)
  }
  const keyDown = (event: KeyboardEvent) => {
    if (!canPlay() || event.ctrlKey || event.metaKey || event.altKey) return
    if (event.code === 'KeyE' && !event.repeat && interaction) {
      event.preventDefault()
      interact()
      return
    }
    if (event.key === 'Escape') {
      pause()
      return
    }
    if (!controls.has(event.code)) return
    event.preventDefault()
    keys.add(event.code)
    if (!frame) frame = requestAnimationFrame(step)
  }
  const keyUp = (event: KeyboardEvent) => { keys.delete(event.code) }
  const contextLost = (event: Event) => {
    event.preventDefault()
    pause()
    events.onReadyChange(false)
  }

  const observer = new ResizeObserver(resize)
  observer.observe(stage)
  window.addEventListener('keydown', keyDown)
  window.addEventListener('keyup', keyUp)
  window.addEventListener('blur', pause)
  document.addEventListener('visibilitychange', pause)
  canvas.addEventListener('webglcontextlost', contextLost)
  canvas.addEventListener('webglcontextrestored', resize)
  resize()
  updateInteraction()

  return {
    interact,
    pause,
    requestMouseLook: mouse.request,
    showRulePage: (index: number) => {
      interior.showRulePage(index)
      render()
    },
    dispose: () => {
      stop()
      observer.disconnect()
      window.removeEventListener('keydown', keyDown)
      window.removeEventListener('keyup', keyUp)
      window.removeEventListener('blur', pause)
      document.removeEventListener('visibilitychange', pause)
      canvas.removeEventListener('webglcontextlost', contextLost)
      canvas.removeEventListener('webglcontextrestored', resize)
      mouse.dispose()
      interior.dispose()
      renderer.dispose()
    },
  }
}

import { Color, Fog, PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import type { CardSet } from '../data/cardSets'
import { furnishLibrary } from './libraryInterior'
import { canWalkTo, lobbyEntrance, roomAt, tableWithinReach } from './libraryLayout'

const controls = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'])

interface LibraryEvents {
  onRoomChange: (set?: CardSet) => void
  onTableReached: (set: CardSet) => void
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
  const disposeInterior = furnishLibrary(scene)
  const camera = new PerspectiveCamera(65, 1, 0.075, 40)
  camera.position.set(lobbyEntrance.x, 1.59, lobbyEntrance.z)
  camera.rotation.order = 'YXZ'
  camera.rotation.x = -0.07

  let room: CardSet | undefined
  let frame = 0
  let lastTime = 0
  let lookingPointer: number | undefined
  let pointerX = 0
  let pointerY = 0
  let reachedTable = false
  const keys = new Set<string>()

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
  const step = (time: number) => {
    if (!keys.size || events.isPaused()) {
      stop()
      return
    }

    const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.045) : 0
    lastTime = time
    const turn = Number(keys.has('ArrowLeft')) - Number(keys.has('ArrowRight'))
    camera.rotation.y += turn * 2.25 * dt
    const forward = Number(keys.has('KeyW') || keys.has('ArrowUp')) - Number(keys.has('KeyS') || keys.has('ArrowDown'))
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
    const table = tableWithinReach(position.x, position.z)
    if (table) {
      reachedTable = true
      stop()
      events.onTableReached(table)
      return
    }

    render()
    frame = requestAnimationFrame(step)
  }
  const keyDown = (event: KeyboardEvent) => {
    if (reachedTable || context.isContextLost() || event.ctrlKey || event.metaKey || event.altKey || events.isPaused() || !controls.has(event.code)) return
    event.preventDefault()
    keys.add(event.code)
    if (!frame) frame = requestAnimationFrame(step)
  }
  const keyUp = (event: KeyboardEvent) => { keys.delete(event.code) }
  const beginLook = (event: PointerEvent) => {
    if (event.button !== 0 || !event.isPrimary) return
    lookingPointer = event.pointerId
    pointerX = event.clientX
    pointerY = event.clientY
    canvas.setPointerCapture(event.pointerId)
  }
  const look = (event: PointerEvent) => {
    if (lookingPointer !== event.pointerId) return
    camera.rotation.y -= (event.clientX - pointerX) * 0.006
    camera.rotation.x = Math.min(0.65, Math.max(-1.04, camera.rotation.x - (event.clientY - pointerY) * 0.005))
    pointerX = event.clientX
    pointerY = event.clientY
    render()
  }
  const endLook = () => { lookingPointer = undefined }
  const contextLost = (event: Event) => {
    event.preventDefault()
    stop()
    events.onReadyChange(false)
  }

  const observer = new ResizeObserver(resize)
  observer.observe(stage)
  window.addEventListener('keydown', keyDown)
  window.addEventListener('keyup', keyUp)
  window.addEventListener('blur', stop)
  document.addEventListener('visibilitychange', stop)
  canvas.addEventListener('pointerdown', beginLook)
  canvas.addEventListener('pointermove', look)
  canvas.addEventListener('lostpointercapture', endLook)
  canvas.addEventListener('webglcontextlost', contextLost)
  canvas.addEventListener('webglcontextrestored', resize)
  resize()

  return () => {
    stop()
    observer.disconnect()
    window.removeEventListener('keydown', keyDown)
    window.removeEventListener('keyup', keyUp)
    window.removeEventListener('blur', stop)
    document.removeEventListener('visibilitychange', stop)
    canvas.removeEventListener('pointerdown', beginLook)
    canvas.removeEventListener('pointermove', look)
    canvas.removeEventListener('lostpointercapture', endLook)
    canvas.removeEventListener('webglcontextlost', contextLost)
    canvas.removeEventListener('webglcontextrestored', resize)
    disposeInterior()
    renderer.dispose()
  }
}

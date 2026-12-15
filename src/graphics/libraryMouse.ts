export type MouseLook = 'inactive' | 'locked' | 'fallback'

interface MouseLookEvents {
  canLook: () => boolean
  turn: (x: number, y: number) => void
  onModeChange: (mode: MouseLook) => void
  onUnlock: () => void
}

export function attachLibraryMouse(canvas: HTMLCanvasElement, { canLook, turn, onModeChange, onUnlock }: MouseLookEvents) {
  let mode: MouseLook = 'inactive'
  let wantsLock = false
  let mousePosition: MouseEvent | undefined
  let touchPosition: PointerEvent | undefined

  const setMode = (next: MouseLook) => {
    if (mode === next) return
    mode = next
    mousePosition = undefined
    onModeChange(mode)
  }
  const release = () => {
    wantsLock = false
    setMode('inactive')
    if (document.pointerLockElement === canvas) document.exitPointerLock()
  }
  const lockChanged = () => {
    if (document.pointerLockElement === canvas) {
      if (wantsLock && canLook()) setMode('locked')
      else release()
    } else if (mode === 'locked') {
      release()
      onUnlock()
    }
  }
  const lockFailed = () => {
    if (!wantsLock || mode === 'locked') return
    wantsLock = false
    if (canLook()) setMode('fallback')
  }
  const request = () => {
    if (wantsLock || !canLook()) return
    wantsLock = true
    try {
      if (!canvas.requestPointerLock) {
        lockFailed()
        return
      }
      const request = canvas.requestPointerLock() as Promise<void> | undefined
      void request?.catch(lockFailed)
    } catch {
      lockFailed()
    }
  }
  const moveMouse = (event: MouseEvent) => {
    if (!canLook()) return
    if (mode === 'locked' && document.pointerLockElement === canvas) {
      turn(event.movementX, event.movementY)
    } else if (mode === 'fallback' && event.target === canvas) {
      if (mousePosition) turn(event.clientX - mousePosition.clientX, event.clientY - mousePosition.clientY)
      mousePosition = event
    }
  }
  const resetMouse = () => { mousePosition = undefined }
  const pointerDown = (event: PointerEvent) => {
    if (event.button !== 0 || !event.isPrimary || !canLook()) return
    if (event.pointerType === 'mouse') {
      request()
    } else {
      touchPosition = event
      canvas.setPointerCapture(event.pointerId)
    }
  }
  const moveTouch = (event: PointerEvent) => {
    if (touchPosition?.pointerId !== event.pointerId || !canLook()) return
    turn(event.clientX - touchPosition.clientX, event.clientY - touchPosition.clientY)
    touchPosition = event
  }
  const resetTouch = () => { touchPosition = undefined }

  document.addEventListener('pointerlockchange', lockChanged)
  document.addEventListener('pointerlockerror', lockFailed)
  document.addEventListener('mousemove', moveMouse)
  canvas.addEventListener('mouseleave', resetMouse)
  canvas.addEventListener('pointerdown', pointerDown)
  canvas.addEventListener('pointermove', moveTouch)
  canvas.addEventListener('lostpointercapture', resetTouch)

  return {
    request,
    release,
    dispose: () => {
      release()
      document.removeEventListener('pointerlockchange', lockChanged)
      document.removeEventListener('pointerlockerror', lockFailed)
      document.removeEventListener('mousemove', moveMouse)
      canvas.removeEventListener('mouseleave', resetMouse)
      canvas.removeEventListener('pointerdown', pointerDown)
      canvas.removeEventListener('pointermove', moveTouch)
      canvas.removeEventListener('lostpointercapture', resetTouch)
    },
  }
}

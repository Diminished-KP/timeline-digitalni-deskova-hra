import {
  BoxGeometry,
  CanvasTexture,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from 'three'

function createWoodTexture() {
  const grain = document.createElement('canvas')
  grain.width = 512
  grain.height = 256
  const context = grain.getContext('2d')
  if (!context) return undefined

  let seed = 7469
  const random = () => {
    seed = seed * 16807 % 2147483647
    return seed / 2147483647
  }

  const wood = context.createLinearGradient(0, 0, 0, grain.height)
  wood.addColorStop(0, '#754a2e')
  wood.addColorStop(0.55, '#59321e')
  wood.addColorStop(1, '#704229')
  context.fillStyle = wood
  context.fillRect(0, 0, grain.width, grain.height)

  for (let index = 0; index < 380; index += 1) {
    const y = random() * grain.height
    const bend = random() * 12 - 6
    context.globalAlpha = 0.06 + random() * 0.19
    context.strokeStyle = index % 4 === 0 ? '#de9e62' : '#2c180e'
    context.lineWidth = 0.4 + random()
    context.beginPath()
    context.moveTo(0, y)
    context.bezierCurveTo(180, y + bend, 350, y - bend, grain.width, y)
    context.stroke()
  }

  const texture = new CanvasTexture(grain)
  texture.colorSpace = SRGBColorSpace
  return texture
}

export function mountLibraryTable(canvas: HTMLCanvasElement): (() => void) | undefined {
  const stage = canvas.parentElement
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!stage || !context) return

  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  const scene = new Scene()
  const camera = new PerspectiveCamera(20, 1, 0.1, 45)
  camera.position.set(0, 23.8, 10.5)
  camera.lookAt(0, 0, 0)

  const roomLight = new HemisphereLight('#fff0d4', '#463023', 1.65)
  const windowLight = new DirectionalLight('#ffdcad', 2)
  windowLight.position.set(-5, 6, -3)
  scene.add(roomLight, windowLight)

  const texture = createWoodTexture()
  if (texture) texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
  const oak = new MeshStandardMaterial({ color: texture ? '#fff1de' : '#704229', map: texture ?? null, roughness: 0.68 })
  const apron = new MeshStandardMaterial({ color: '#713f2c', map: texture ?? null, roughness: 0.82 })
  const brass = new MeshStandardMaterial({ color: '#a27843', metalness: 0.38, roughness: 0.55 })
  const felt = new MeshStandardMaterial({ color: '#24352a', roughness: 1 })
  const table = new Group()
  scene.add(table)

  const slab = new Mesh(new BoxGeometry(1, 0.22, 1), oak)
  const lowerMoulding = new Mesh(new BoxGeometry(0.985, 0.08, 0.985), brass)
  lowerMoulding.position.y = -0.13
  const frame = new Mesh(new BoxGeometry(0.962, 0.52, 0.952), apron)
  frame.position.y = -0.37
  const inlay = new Mesh(new PlaneGeometry(0.914, 0.902), brass)
  inlay.rotation.x = -Math.PI / 2
  inlay.position.y = 0.114
  const playingSurface = new Mesh(new PlaneGeometry(0.897, 0.887), felt)
  playingSurface.rotation.x = -Math.PI / 2
  playingSurface.position.y = 0.117
  table.add(slab, lowerMoulding, frame, inlay, playingSurface)

  const draw = () => {
    const { clientWidth: width, clientHeight: height } = stage
    if (!width || !height || context.isContextLost()) return

    camera.aspect = width / height
    camera.updateProjectionMatrix()
    table.scale.set(8.42 * camera.aspect, 1, 9.02)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.setSize(width, height, false)
    renderer.render(scene, camera)
    stage.dataset.rendered = 'true'
  }

  const showFallback = (event: Event) => {
    event.preventDefault()
    delete stage.dataset.rendered
  }
  const resize = new ResizeObserver(draw)
  resize.observe(stage)
  canvas.addEventListener('webglcontextlost', showFallback)
  canvas.addEventListener('webglcontextrestored', draw)
  draw()

  return () => {
    resize.disconnect()
    canvas.removeEventListener('webglcontextlost', showFallback)
    canvas.removeEventListener('webglcontextrestored', draw)
    delete stage.dataset.rendered
    for (const mesh of [slab, lowerMoulding, frame, inlay, playingSurface]) mesh.geometry.dispose()
    for (const material of [oak, apron, brass, felt]) material.dispose()
    texture?.dispose()
    renderer.dispose()
  }
}

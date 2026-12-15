import {
  BoxGeometry, CanvasTexture, CylinderGeometry, DirectionalLight, Group, HemisphereLight,
  InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, Scene,
  SphereGeometry, SRGBColorSpace, type BufferGeometry, type Material,
} from 'three'
import { createRulesBook } from './libraryBook'
import { addRoomExhibits, type ExhibitFinish, type ExhibitShape } from './libraryExhibits'
import {
  corridorEnd, corridorHalfWidth, corridorStart, doorHalfWidth, libraryRooms, roomDepth,
  roomOuterWall, rulesDesk, tableHalfDepth, tableHalfWidth, tableX,
} from './libraryLayout'
import { createWoodTexture } from './woodTexture'

const wallHeight = 3.75
const doorHeight = 2.45

export function furnishLibrary(scene: Scene) {
  const wood = createWoodTexture()
  const textures = wood ? [wood] : []
  const materials: Material[] = []
  const geometries: BufferGeometry[] = []
  const geometry = <T extends BufferGeometry>(shape: T): T => {
    geometries.push(shape)
    return shape
  }
  const material = (color: string, map = null as CanvasTexture | null) => {
    const surface = new MeshStandardMaterial({ color, map, roughness: 0.9 })
    materials.push(surface)
    return surface
  }
  const boxShape = geometry(new BoxGeometry())
  const sphere = geometry(new SphereGeometry(1, 24, 16))
  const cylinder = geometry(new CylinderGeometry(1, 1, 1, 24))
  const exhibitShapes: Record<ExhibitShape, BufferGeometry> = {
    box: boxShape,
    sphere,
    cylinder,
    dome: geometry(new SphereGeometry(1, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2)),
    cone: geometry(new CylinderGeometry(0, 1, 1, 24)),
  }
  const plaster = material('#a49677')
  const ceiling = material('#8e755a')
  const walnut = material(wood ? '#e2ba92' : '#65402c', wood ?? null)
  const dark = material('#41291e')
  const trim = material('#93683d')
  const gold = material('#ba914a')
  const paper = material('#e0cb9a')
  const exhibitFinishes: Record<ExhibitFinish, Material> = {
    wood: walnut, dark, brass: gold, paper,
    olive: material('#5e6843'),
    metal: material('#9eacac'),
    screen: material('#506965'),
    amber: material('#dec07d'),
  }
  const lampGlass = new MeshBasicMaterial({ color: '#ffe1a3' })
  materials.push(lampGlass)

  const mesh = (parent: Object3D, shape: BufferGeometry, surface: Material,
    x: number, y: number, z: number, width: number, height: number, depth: number) => {
    const object = new Mesh(shape, surface)
    object.position.set(x, y, z)
    object.scale.set(width, height, depth)
    parent.add(object)
    return object
  }
  const box = (parent: Object3D, surface: Material,
    x: number, y: number, z: number, width: number, height: number, depth: number) =>
    mesh(parent, boxShape, surface, x, y, z, width, height, depth)

  const length = corridorStart - corridorEnd
  const mid = (corridorStart + corridorEnd) / 2
  box(scene, walnut, 0, -0.07, mid, roomOuterWall * 2 + 0.2, 0.14, length)
  box(scene, ceiling, 0, wallHeight, mid, roomOuterWall * 2 + 0.2, 0.15, length)
  for (const z of [corridorStart, corridorEnd]) {
    box(scene, plaster, 0, wallHeight / 2, z, corridorHalfWidth * 2, wallHeight, 0.18)
    box(scene, walnut, 0, 0.48, z, corridorHalfWidth * 2, 0.95, 0.25)
  }

  const lamp = (x: number, z: number) => {
    mesh(scene, cylinder, gold, x, 3.5, z, 0.038, 0.48, 0.038)
    mesh(scene, sphere, lampGlass, x, 3.18, z, 0.27, 0.2, 0.27)
    mesh(scene, cylinder, gold, x, 3.29, z, 0.31, 0.06, 0.31)
  }
  const rug = (x: number, z: number, width: number, depth: number, surface: Material) => {
    box(scene, dark, x, 0.012, z, width, 0.024, depth)
    box(scene, gold, x, 0.025, z, width - 0.09, 0.016, depth - 0.09)
    box(scene, surface, x, 0.035, z, width - 0.22, 0.016, depth - 0.22)
  }
  rug(0, mid, 2.45, length - 1.25, material('#4f262d'))
  for (let z = corridorStart - 2; z > corridorEnd; z -= 4) {
    lamp(0, z)
    box(scene, walnut, 0, 3.61, z, corridorHalfWidth * 2, 0.22, 0.17)
  }

  const { x: deskX, z: deskZ, halfWidth, halfDepth } = rulesDesk
  box(scene, walnut, deskX, 0.85, deskZ, halfWidth * 2, 0.12, halfDepth * 2)
  box(scene, trim, deskX, 0.804, deskZ, halfWidth * 2 + 0.02, 0.035, halfDepth * 2 + 0.018)
  box(scene, dark, deskX, 0.74, deskZ, halfWidth * 2 - 0.14, 0.11, halfDepth * 2 - 0.13)
  for (const dx of [-0.57, 0.57]) {
    for (const dz of [-0.31, 0.31]) box(scene, walnut, deskX + dx, 0.41, deskZ + dz, 0.09, 0.82, 0.09)
  }
  const rulesBook = createRulesBook()
  rulesBook.book.position.set(deskX, 1.074, deskZ)
  rulesBook.book.rotation.x = -1.14
  scene.add(rulesBook.book)

  const hallwayWall = (x: number, start: number, end: number) => {
    const width = end - start
    const z = (start + end) / 2
    box(scene, plaster, x, wallHeight / 2, z, 0.15, wallHeight, width)
    box(scene, walnut, x, 0.5, z, 0.23, 1, width)
    box(scene, trim, x, 1.02, z, 0.29, 0.065, width)
  }

  const plaque = (label: string, x: number, z: number, side: number) => {
    const canvas = document.createElement('canvas')
    canvas.width = 768
    canvas.height = 144
    const ink = canvas.getContext('2d')
    if (!ink) return

    ink.fillStyle = '#332019'
    ink.fillRect(0, 0, 768, 144)
    ink.strokeStyle = '#ccab72'
    ink.lineWidth = 5
    ink.strokeRect(12, 12, 744, 120)
    ink.fillStyle = '#f8e6bf'
    ink.font = 'bold 53px Georgia'
    ink.textAlign = 'center'
    ink.textBaseline = 'middle'
    ink.fillText(label, 384, 74, 705)
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    textures.push(texture)
    const surface = new MeshBasicMaterial({ map: texture })
    materials.push(surface)
    const sign = new Mesh(geometry(new PlaneGeometry(2.14, 0.4)), surface)
    sign.position.set(x - side * 0.105, 2.8, z)
    sign.rotation.y = -side * Math.PI / 2
    scene.add(sign)
  }

  for (const side of [-1, 1]) {
    const x = side * corridorHalfWidth
    let start = corridorEnd
    for (const room of libraryRooms.filter((entry) => entry.side === side).reverse()) {
      hallwayWall(x, start, room.z - doorHalfWidth)
      start = room.z + doorHalfWidth
      box(scene, plaster, x, (wallHeight + doorHeight) / 2, room.z, 0.16, wallHeight - doorHeight, doorHalfWidth * 2)
      for (const offset of [-doorHalfWidth, doorHalfWidth]) {
        box(scene, walnut, x, doorHeight / 2, room.z + offset, 0.34, doorHeight, 0.13)
        box(scene, trim, x, 0.07, room.z + offset, 0.4, 0.14, 0.23)
      }
      box(scene, walnut, x, doorHeight, room.z, 0.38, 0.15, doorHalfWidth * 2 + 0.22)
      plaque(room.set.name, x, room.z, side)
    }
    hallwayWall(x, start, corridorStart)
  }

  const bookColors = ['#435447', '#614135', '#754341', '#454c62', '#81663f', '#515047'].map((color) => material(color))
  const bookcase = (x: number, z: number, side: number) => {
    const shelf = new Group()
    shelf.position.set(x, 0, z)
    shelf.rotation.y = -side * Math.PI / 2
    scene.add(shelf)
    box(shelf, dark, 0, 1.51, -0.16, 5.85, 3.02, 0.12)
    for (const divider of [-2.95, 0, 2.95]) box(shelf, walnut, divider, 1.51, 0.03, 0.1, 3.02, 0.48)
    for (let level = 0; level < 6; level++) box(shelf, walnut, 0, 0.25 + level * 0.54, 0.04, 5.9, 0.07, 0.49)

    const volumes = bookColors.map((surface) => new InstancedMesh(boxShape, surface, 25))
    const book = new Object3D()
    for (let index = 0; index < 150; index++) {
      const column = index % 30
      const height = 0.23 + (index * 17 % 20) / 100
      book.position.set(-2.78 + column * 0.188 + (column >= 15 ? 0.15 : 0), 0.29 + Math.floor(index / 30) * 0.54 + height / 2, 0.01)
      book.scale.set(0.107 + (index * 19 % 6) / 100, height, 0.28)
      book.updateMatrix()
      volumes[(index * 13 + Math.floor(index / 30)) % 6].setMatrixAt(Math.floor(index / 6), book.matrix)
    }
    shelf.add(...volumes)
  }

  for (const room of libraryRooms) {
    const width = roomOuterWall - corridorHalfWidth
    const center = room.side * (roomOuterWall + corridorHalfWidth) / 2
    const x = room.side * tableX
    const { z } = room
    const felt = material(room.color)
    box(scene, plaster, room.side * roomOuterWall, wallHeight / 2, z, 0.15, wallHeight, roomDepth * 2)
    for (const end of [z - roomDepth, z + roomDepth]) {
      box(scene, plaster, center, wallHeight / 2, end, width, wallHeight, 0.15)
      box(scene, walnut, center, 0.48, end, width, 0.95, 0.22)
    }
    bookcase(room.side * (roomOuterWall - 0.32), z, room.side)
    rug(x, z, 4.65, 5.2, felt)
    lamp(x, z)

    box(scene, walnut, x, 0.82, z, tableHalfWidth * 2, 0.14, tableHalfDepth * 2)
    box(scene, gold, x, 0.895, z, 1.97, 0.024, 1.12)
    box(scene, felt, x, 0.911, z, 1.88, 0.018, 1.03)
    for (const dx of [-0.95, 0.95]) {
      for (const dz of [-0.52, 0.52]) box(scene, walnut, x + dx, 0.38, z + dz, 0.13, 0.76, 0.13)
    }
    box(scene, paper, x - room.side * 0.47, 0.956, z - 0.19, 0.2, 0.068, 0.3)
    box(scene, dark, x - room.side * 0.47, 0.993, z - 0.19, 0.21, 0.015, 0.31)

    const display = new Group()
    display.position.set(x, 0.923, z)
    display.rotation.y = -room.side * Math.PI / 2
    scene.add(display)
    addRoomExhibits(room.exhibit, (shape, finish, position, scale) =>
      mesh(display, exhibitShapes[shape], exhibitFinishes[finish], ...position, ...scale))
  }

  const light = new DirectionalLight('#ffe3b4', 1.75)
  light.position.set(-4, 8, 3)
  scene.add(new HemisphereLight('#fff0d9', '#876747', 2.05), light)

  return {
    showRulePage: rulesBook.showPage,
    dispose: () => {
      rulesBook.dispose()
      for (const geometry of geometries) geometry.dispose()
      for (const material of materials) material.dispose()
      for (const texture of textures) texture.dispose()
      scene.traverse((object) => { if (object instanceof InstancedMesh) object.dispose() })
    },
  }
}

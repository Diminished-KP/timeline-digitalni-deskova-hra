import { cardSets } from '../data/cardSets'

const exhibits = {
  wwii: { color: '#693940', exhibit: 'radio' },
  'cold-war': { color: '#2c5368', exhibit: 'globe' },
  'nineteenth-century': { color: '#77532e', exhibit: 'clock' },
  inventions: { color: '#5d4c73', exhibit: 'gears' },
} as const

const orderedSets = [...cardSets.slice(1), cardSets[0]]
export const libraryRooms = orderedSets.map((set, index) => ({
  set,
  side: index % 2 === 0 ? -1 : 1,
  z: -8 * Math.floor(index / 2),
  ...(exhibits[set.id as keyof typeof exhibits] ?? { color: '#315b4b', exhibit: 'books' as const }),
}))
export const corridorHalfWidth = 2.45
export const doorHalfWidth = 1.15
export const roomDepth = 4
export const corridorEnd = libraryRooms[libraryRooms.length - 1].z - roomDepth
export const corridorStart = 6.7
export const roomOuterWall = 9.65
export const tableX = 7.1
export const tableHalfWidth = 1.12
export const tableHalfDepth = 0.67
export const lobbyEntrance = { x: 0, z: 5.2 }

const playerRadius = 0.25

export function roomAt(x: number, z: number) {
  return libraryRooms.find((room) => x * room.side > corridorHalfWidth && Math.abs(z - room.z) < roomDepth)
}

export function tableWithinReach(x: number, z: number) {
  const room = roomAt(x, z)
  if (!room) return

  const dx = Math.max(0, Math.abs(x * room.side - tableX) - tableHalfWidth)
  const dz = Math.max(0, Math.abs(z - room.z) - tableHalfDepth)
  if (Math.hypot(dx, dz) < 0.95) return room.set
}

export function canWalkTo(x: number, z: number) {
  if (z < corridorEnd + playerRadius || z > corridorStart - playerRadius) return false
  if (Math.abs(x) < corridorHalfWidth - playerRadius) return true

  const room = libraryRooms.find((candidate) =>
    x * candidate.side > 0 && Math.abs(z - candidate.z) < roomDepth - playerRadius,
  )
  if (!room || Math.abs(x) > roomOuterWall - 1.05) return false
  if (Math.abs(x) < corridorHalfWidth + playerRadius && Math.abs(z - room.z) > doorHalfWidth - playerRadius) return false

  return Math.abs(x * room.side - tableX) >= tableHalfWidth + playerRadius
    || Math.abs(z - room.z) >= tableHalfDepth + playerRadius
}

import { describe, expect, it } from 'vitest'
import { cardSets } from '../data/cardSets'
import { canWalkTo, corridorHalfWidth, libraryRooms, lobbyEntrance, tableWithinReach, tableX } from './libraryLayout'

describe('library rooms', () => {
  it('connects each table to its card set through an open doorway', () => {
    expect(libraryRooms.map((room) => room.set.id).sort()).toEqual(cardSets.map((set) => set.id).sort())
    for (const { set, side, z } of libraryRooms) {
      expect(canWalkTo(side * corridorHalfWidth, z)).toBe(true)
      expect(canWalkTo(side * corridorHalfWidth, z + 2)).toBe(false)
      expect(tableWithinReach(0, z)).toBeUndefined()
      expect(canWalkTo(side * (tableX - 1.65), z)).toBe(true)
      expect(tableWithinReach(side * (tableX - 1.65), z)).toBe(set)
      expect(canWalkTo(side * tableX, z)).toBe(false)
    }
  })

  it('allows movement from the entrance through the hallway without opening a game', () => {
    expect(canWalkTo(lobbyEntrance.x, lobbyEntrance.z)).toBe(true)
    expect(tableWithinReach(lobbyEntrance.x, lobbyEntrance.z)).toBeUndefined()
    expect(canWalkTo(lobbyEntrance.x, lobbyEntrance.z + 2)).toBe(false)
  })
})

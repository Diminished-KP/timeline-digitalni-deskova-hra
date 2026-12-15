import { describe, expect, it } from 'vitest'
import { cardSets } from '../data/cardSets'
import { canWalkTo, corridorHalfWidth, interactionAt, libraryRooms, lobbyEntrance, rulesDesk, tableWithinReach, tableX } from './libraryLayout'

describe('library rooms', () => {
  it('connects each table to its card set through an open doorway', () => {
    expect(libraryRooms.map((room) => room.set.id).sort()).toEqual(cardSets.map((set) => set.id).sort())
    for (const { set, side, z } of libraryRooms) {
      expect(canWalkTo(side * corridorHalfWidth, z)).toBe(true)
      expect(canWalkTo(side * corridorHalfWidth, z + 2)).toBe(false)
      expect(tableWithinReach(0, z)).toBeUndefined()
      expect(canWalkTo(side * (tableX - 1.65), z)).toBe(true)
      expect(tableWithinReach(side * (tableX - 1.65), z)).toBe(set)
      expect(interactionAt(side * (tableX - 1.65), z)).toBe(set)
      expect(canWalkTo(side * tableX, z)).toBe(false)
    }
  })

  it('offers the rules book at the entrance and leaves a walkable path around its table', () => {
    expect(canWalkTo(lobbyEntrance.x, lobbyEntrance.z)).toBe(true)
    expect(interactionAt(lobbyEntrance.x, lobbyEntrance.z)).toBe('rules')
    expect(canWalkTo(rulesDesk.x, rulesDesk.z)).toBe(false)
    expect(canWalkTo(rulesDesk.x + 1.2, rulesDesk.z)).toBe(true)
    expect(canWalkTo(rulesDesk.x - 1.2, rulesDesk.z)).toBe(true)
    expect(interactionAt(rulesDesk.x, rulesDesk.z - 2)).toBeUndefined()
    expect(canWalkTo(lobbyEntrance.x, lobbyEntrance.z + 2)).toBe(false)
  })
})

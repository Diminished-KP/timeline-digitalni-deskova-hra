import type { Mesh } from 'three'
import type { libraryRooms } from './libraryLayout'

type Exhibit = (typeof libraryRooms)[number]['exhibit']
export type ExhibitShape = 'box' | 'sphere' | 'dome' | 'cylinder' | 'cone'
export type ExhibitFinish = 'wood' | 'dark' | 'brass' | 'paper' | 'olive' | 'metal' | 'screen' | 'amber'
type Vector = [number, number, number]
type AddPart = (shape: ExhibitShape, finish: ExhibitFinish, position: Vector, scale: Vector) => Mesh

export function addRoomExhibits(exhibit: Exhibit, part: AddPart) {
  if (exhibit === 'wartime') {
    part('box', 'wood', [-0.31, 0.17, -0.37], [0.56, 0.34, 0.34])
    part('box', 'paper', [-0.31, 0.21, -0.195], [0.45, 0.12, 0.012])
    for (const x of [-0.5, -0.42, -0.34, -0.26, -0.18]) {
      part('box', 'dark', [x, 0.21, -0.186], [0.018, 0.11, 0.008])
    }
    for (const x of [-0.47, -0.15]) {
      part('cylinder', 'brass', [x, 0.075, -0.184], [0.027, 0.027, 0.027]).rotation.x = Math.PI / 2
    }
    part('cylinder', 'brass', [-0.49, 0.49, -0.48], [0.009, 0.46, 0.009]).rotation.z = 0.18
    part('cylinder', 'olive', [0.32, 0.085, -0.32], [0.26, 0.043, 0.23])
    part('dome', 'olive', [0.32, 0.105, -0.32], [0.215, 0.225, 0.2])
    part('box', 'paper', [0.285, 0.018, 0.26], [0.39, 0.016, 0.41]).rotation.y = -0.25
    part('box', 'olive', [0.3, 0.028, 0.26], [0.29, 0.004, 0.27]).rotation.y = -0.25
  } else if (exhibit === 'space-age') {
    part('box', 'wood', [-0.33, 0.18, -0.38], [0.56, 0.36, 0.36])
    part('box', 'dark', [-0.36, 0.192, -0.19], [0.41, 0.275, 0.02])
    part('box', 'screen', [-0.36, 0.192, -0.177], [0.35, 0.22, 0.014])
    part('cylinder', 'brass', [-0.095, 0.13, -0.181], [0.026, 0.025, 0.026]).rotation.x = Math.PI / 2
    for (const direction of [-1, 1]) {
      part('cylinder', 'metal', [-0.33 + direction * 0.07, 0.48, -0.4], [0.009, 0.26, 0.009])
        .rotation.z = -direction * 0.56
    }
    part('cylinder', 'dark', [0.32, 0.038, -0.38], [0.19, 0.069, 0.19])
    part('cylinder', 'brass', [0.32, 0.19, -0.38], [0.036, 0.3, 0.036])
    part('sphere', 'metal', [0.32, 0.39, -0.38], [0.16, 0.16, 0.16])
    for (const direction of [-1, 1]) {
      part('cylinder', 'metal', [0.32 + direction * 0.16, 0.245, -0.42], [0.009, 0.33, 0.009])
        .rotation.set(0.42, 0, direction * 0.63)
      part('cylinder', 'metal', [0.32 + direction * 0.14, 0.23, -0.51], [0.009, 0.32, 0.009])
        .rotation.set(0.89, 0, direction * 0.51)
    }
  } else if (exhibit === 'victorian') {
    part('box', 'wood', [-0.34, 0.23, -0.4], [0.44, 0.44, 0.24])
    part('box', 'wood', [-0.34, 0.045, -0.39], [0.5, 0.09, 0.29])
    part('cylinder', 'brass', [-0.34, 0.3, -0.266], [0.153, 0.03, 0.153]).rotation.x = Math.PI / 2
    part('cylinder', 'paper', [-0.34, 0.3, -0.245], [0.131, 0.02, 0.131]).rotation.x = Math.PI / 2
    part('box', 'dark', [-0.37, 0.305, -0.227], [0.067, 0.014, 0.007])
    part('box', 'dark', [-0.34, 0.345, -0.227], [0.012, 0.091, 0.007])
    part('box', 'brass', [0.29, 0.047, -0.36], [0.5, 0.09, 0.52])
    part('box', 'wood', [0.29, 0.24, -0.53], [0.44, 0.31, 0.12])
    for (let ridge = 0; ridge < 7; ridge++) {
      const shrink = ridge * 0.022
      part('box', ridge % 2 ? 'wood' : 'dark', [0.29, 0.24, -0.45 + ridge * 0.037], [0.4 - shrink, 0.284 - shrink, 0.04])
    }
    part('box', 'wood', [0.29, 0.24, -0.18], [0.24, 0.23, 0.055])
    part('cylinder', 'brass', [0.29, 0.24, -0.127], [0.089, 0.075, 0.089]).rotation.x = Math.PI / 2
    part('cylinder', 'screen', [0.29, 0.24, -0.08], [0.065, 0.028, 0.065]).rotation.x = Math.PI / 2
  } else if (exhibit === 'workshop') {
    part('cylinder', 'wood', [-0.35, 0.06, -0.38], [0.19, 0.12, 0.19])
    part('cylinder', 'brass', [-0.35, 0.152, -0.38], [0.095, 0.09, 0.095])
    part('sphere', 'amber', [-0.35, 0.345, -0.38], [0.127, 0.19, 0.126])
    const gears = [{ x: 0.15, z: -0.39, radius: 0.17, teeth: 12 }, { x: 0.47, z: -0.18, radius: 0.135, teeth: 10 }]
    for (const { x, z, radius, teeth } of gears) {
      part('cylinder', 'brass', [x, 0.047, z], [radius, 0.068, radius])
      part('cylinder', 'metal', [x, 0.096, z], [radius * 0.37, 0.036, radius * 0.37])
      for (let tooth = 0; tooth < teeth; tooth++) {
        const angle = tooth / teeth * Math.PI * 2
        part('box', 'brass', [x + Math.sin(angle) * radius, 0.047, z + Math.cos(angle) * radius], [0.064, 0.068, 0.085])
          .rotation.y = angle
      }
    }
  } else {
    for (const y of [0.037, 0.47]) part('cylinder', 'wood', [-0.29, y, -0.35], [0.18, 0.064, 0.18])
    part('cone', 'amber', [-0.29, 0.15, -0.35], [0.125, 0.18, 0.125])
    part('cone', 'paper', [-0.29, 0.345, -0.35], [0.125, 0.18, 0.125]).rotation.z = Math.PI
    for (const x of [-0.429, -0.15]) part('cylinder', 'brass', [x, 0.25, -0.32], [0.012, 0.42, 0.012])
    part('cylinder', 'brass', [0.29, 0.065, -0.35], [0.21, 0.1, 0.21])
    part('cylinder', 'paper', [0.29, 0.118, -0.35], [0.177, 0.015, 0.177])
    part('box', 'olive', [0.29, 0.13, -0.35], [0.056, 0.012, 0.28]).rotation.y = -0.47
    part('box', 'dark', [0.29, 0.13, -0.35], [0.22, 0.012, 0.035]).rotation.y = -0.47
  }
}

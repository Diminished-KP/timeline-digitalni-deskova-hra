import { CanvasTexture, SRGBColorSpace } from 'three'

export function createWoodTexture() {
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

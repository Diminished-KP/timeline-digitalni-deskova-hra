import { BoxGeometry, CanvasTexture, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace } from 'three'
import { libraryRules } from '../data/libraryRules'

export function createRulesBook() {
  const book = new Group()
  const coverGeometry = new BoxGeometry(1.18, 0.75, 0.065)
  const paperGeometry = new BoxGeometry(1.12, 0.7, 0.041)
  const cover = new MeshStandardMaterial({ color: '#74382c', roughness: 0.85 })
  const paper = new MeshStandardMaterial({ color: '#e7ce99', roughness: 1 })
  book.add(new Mesh(coverGeometry, cover))
  const pageBlock = new Mesh(paperGeometry, paper)
  pageBlock.position.z = 0.042
  book.add(pageBlock)

  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 640
  const ink = canvas.getContext('2d')
  const texture = ink && new CanvasTexture(canvas)
  if (texture) texture.colorSpace = SRGBColorSpace
  const pageGeometry = new PlaneGeometry(1.12, 0.7)
  const pageMaterial = new MeshBasicMaterial({ color: texture ? '#ffffff' : '#f7e3b4', map: texture })
  const pages = new Mesh(pageGeometry, pageMaterial)
  pages.position.z = 0.064
  book.add(pages)

  const showPage = (index: number) => {
    if (!ink || !texture) return
    const page = libraryRules[index]
    const parchment = ink.createLinearGradient(0, 0, canvas.width, 0)
    parchment.addColorStop(0, '#e9c991')
    parchment.addColorStop(0.13, '#f5e2b9')
    parchment.addColorStop(0.47, '#efdaad')
    parchment.addColorStop(0.5, '#ab8755')
    parchment.addColorStop(0.53, '#efdaad')
    parchment.addColorStop(0.86, '#f5e2b9')
    parchment.addColorStop(1, '#e9c991')
    ink.fillStyle = parchment
    ink.fillRect(0, 0, canvas.width, canvas.height)

    for (const column of [0, 1]) {
      const offset = column * 512
      ink.strokeStyle = '#bb915c'
      ink.lineWidth = 2
      ink.strokeRect(offset + 26, 30, 460, 580)
      ink.fillStyle = '#7a452a'
      ink.textAlign = 'center'
      ink.font = 'bold 24px Georgia'
      ink.fillText('TIMELINE', offset + 256, 91)
      ink.font = 'bold 47px Georgia'
      ink.fillStyle = '#42291e'
      ink.fillText(column === 0 ? page.title : 'Pravidla hry', offset + 256, 157, 418)

      ink.font = '33px Georgia'
      ink.textAlign = 'left'
      let line = ''
      let baseline = 242
      for (const word of page.paragraphs[column].split(' ')) {
        const joined = line ? `${line} ${word}` : word
        if (ink.measureText(joined).width > 403 && line) {
          ink.fillText(line, offset + 55, baseline)
          baseline += 43
          line = word
        } else {
          line = joined
        }
      }
      if (line) ink.fillText(line, offset + 55, baseline)
      ink.textAlign = 'center'
      ink.font = '24px Georgia'
      ink.fillText(String(index * 2 + column + 1), offset + 256, 566)
    }
    texture.needsUpdate = true
  }
  showPage(0)

  return {
    book,
    showPage,
    dispose: () => {
      coverGeometry.dispose()
      paperGeometry.dispose()
      pageGeometry.dispose()
      cover.dispose()
      paper.dispose()
      pageMaterial.dispose()
      texture?.dispose()
    },
  }
}

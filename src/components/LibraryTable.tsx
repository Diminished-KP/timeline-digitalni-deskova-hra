import { useEffect, useRef } from 'react'

export function LibraryTable() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const element = canvas.current
    if (!element || !window.WebGL2RenderingContext) return

    let active = true
    let dispose: (() => void) | undefined

    import('../graphics/libraryTableScene')
      .then(({ mountLibraryTable }) => {
        if (active) dispose = mountLibraryTable(element)
      })
      .catch(() => {
        // The CSS table is already visible if the browser cannot draw the scene.
      })

    return () => {
      active = false
      dispose?.()
    }
  }, [])

  return (
    <div className="library-table" aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  )
}

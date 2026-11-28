import { type JSX, useEffect, useRef, useState } from 'react'

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

// three.js loads only on this page, after the form: the login never waits for it.
// Without WebGL the warm gradient below stays on its own.
export function LoginBackdrop(): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (canvas === null) return
    let dispose: (() => void) | undefined
    let isCancelled = false
    const isAnimated = !window.matchMedia(REDUCED_MOTION_QUERY).matches
    import('./loginScene.ts')
      .then(({ createLoginScene }) => {
        if (isCancelled) return
        dispose = createLoginScene(canvas, { isAnimated }).dispose
        setIsReady(true)
      })
      .catch((error: unknown) => console.error('Login backdrop unavailable', error))
    return () => {
      isCancelled = true
      dispose?.()
    }
  }, [])

  return (
    <div aria-hidden className="absolute inset-0 -z-10 bg-frame-background">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,oklch(0.35_0.06_60/60%),transparent_60%),radial-gradient(ellipse_at_80%_90%,oklch(0.3_0.05_20/50%),transparent_55%)]" />
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 size-full transition-opacity duration-[1500ms] ${isReady ? 'opacity-100' : 'opacity-0'}`}
      />
      {/* Darkens the edges and the left side, where the pitch sits, so text stays readable over any particle. */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,oklch(0.14_0.008_60/85%)_100%)]" />
      <div className="absolute inset-0 bg-gradient-to-r from-frame-background/85 via-frame-background/40 to-frame-background/10" />
    </div>
  )
}

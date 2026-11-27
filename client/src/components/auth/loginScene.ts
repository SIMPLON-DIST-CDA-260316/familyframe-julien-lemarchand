import { Fog, PerspectiveCamera, Scene, WebGLRenderer } from 'three'
import { createRectField } from './rectField.ts'

// The frame's warm wall (--frame-background): three.js cannot read an oklch() token.
const WALL_COLOR = '#0f0c0a'
const FOG_NEAR = 6
const FOG_FAR = 26
const CAMERA_FOV = 40
const CAMERA_DISTANCE = 12
const CAMERA_NEAR = 0.1
const CAMERA_FAR = 60
// Sharp on retina screens without paying for 3x phones.
const MAX_PIXEL_RATIO = 2
// How far the camera follows the pointer, and how fast it catches up (share per frame).
const PARALLAX_RANGE = { x: 1.1, y: 0.7 }
const PARALLAX_EASING = 0.04
// A tab left in the background must not make the particles jump when it comes back.
const MAX_FRAME_SECONDS = 0.1
const MS_PER_SECOND = 1000

export type LoginScene = { dispose: () => void }

type SceneOptions = { isAnimated: boolean }

function createRenderer(canvas: HTMLCanvasElement): WebGLRenderer {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO))
  renderer.setClearColor(WALL_COLOR)
  return renderer
}

function trackPointer(target: { x: number; y: number }): () => void {
  function handleMove(event: PointerEvent): void {
    target.x = (event.clientX / window.innerWidth) * 2 - 1
    target.y = -((event.clientY / window.innerHeight) * 2 - 1)
  }
  window.addEventListener('pointermove', handleMove)
  return () => window.removeEventListener('pointermove', handleMove)
}

function fitToCanvas(
  canvas: HTMLCanvasElement,
  renderer: WebGLRenderer,
  camera: PerspectiveCamera,
): void {
  const { clientWidth, clientHeight } = canvas
  if (clientWidth === 0 || clientHeight === 0) return
  renderer.setSize(clientWidth, clientHeight, false)
  camera.aspect = clientWidth / clientHeight
  camera.updateProjectionMatrix()
}

function createStage(): { scene: Scene; camera: PerspectiveCamera } {
  const scene = new Scene()
  scene.fog = new Fog(WALL_COLOR, FOG_NEAR, FOG_FAR)
  const camera = new PerspectiveCamera(CAMERA_FOV, 1, CAMERA_NEAR, CAMERA_FAR)
  camera.position.z = CAMERA_DISTANCE
  return { scene, camera }
}

export function createLoginScene(
  canvas: HTMLCanvasElement,
  { isAnimated }: SceneOptions,
): LoginScene {
  const renderer = createRenderer(canvas)
  const { scene, camera } = createStage()
  const field = createRectField()
  scene.add(field.mesh)
  const pointer = { x: 0, y: 0 }
  const stopTracking = isAnimated ? trackPointer(pointer) : () => {}
  let previousTime = 0

  function renderFrame(time: number): void {
    const deltaSeconds = Math.min((time - previousTime) / MS_PER_SECOND, MAX_FRAME_SECONDS)
    previousTime = time
    field.update(time / MS_PER_SECOND, deltaSeconds)
    camera.position.x += (pointer.x * PARALLAX_RANGE.x - camera.position.x) * PARALLAX_EASING
    camera.position.y += (pointer.y * PARALLAX_RANGE.y - camera.position.y) * PARALLAX_EASING
    camera.lookAt(0, 0, 0)
    renderer.render(scene, camera)
  }

  const resizeObserver = new ResizeObserver(() => {
    fitToCanvas(canvas, renderer, camera)
    if (!isAnimated) renderer.render(scene, camera)
  })
  resizeObserver.observe(canvas)
  if (isAnimated) renderer.setAnimationLoop(renderFrame)

  return {
    dispose: () => {
      renderer.setAnimationLoop(null)
      resizeObserver.disconnect()
      stopTracking()
      field.dispose()
      renderer.dispose()
    },
  }
}

import { Color, InstancedMesh, MeshBasicMaterial, Object3D, PlaneGeometry } from 'three'

// Small rectangles in photo formats, rising slowly through the fog: prints, reduced to their shape.
const PARTICLE_COUNT = 420
const FIELD_SIZE = { width: 30, height: 20, depth: 20 }
// Shifted back so most particles sit behind the text, deep in the fog.
const FIELD_CENTER_Z = -4
const ASPECTS = [4 / 5, 1, 3 / 2, 4 / 3, 2 / 3]
const MIN_HEIGHT = 0.06
const HEIGHT_RANGE = 0.26
const MIN_SPEED = 0.06
const SPEED_RANGE = 0.18
const MAX_SPIN = 0.25
const MAX_TILT = 0.6
const OPACITY = 0.6
const IVORY = new Color('#d9cfbd')
const GOLD = new Color('#e8b65a')
// One in twelve is gold: a few warm sparks, not a starfield.
const GOLD_SHARE = 1 / 12
const PULSE_SPEED = 0.9
// A gold particle never fades below this share of its color.
const PULSE_FLOOR = 0.35
const FULL_TURN = Math.PI * 2

type Particle = {
  x: number
  y: number
  z: number
  width: number
  height: number
  speed: number
  spin: number
  angle: number
  tilt: number
  isGold: boolean
  phase: number
}

export type RectField = {
  mesh: InstancedMesh
  update: (elapsedSeconds: number, deltaSeconds: number) => void
  dispose: () => void
}

function randomBetween(min: number, range: number): number {
  return min + Math.random() * range
}

function createParticle(): Particle {
  const height = randomBetween(MIN_HEIGHT, HEIGHT_RANGE)
  const aspect = ASPECTS[Math.floor(Math.random() * ASPECTS.length)]
  return {
    x: (Math.random() - 0.5) * FIELD_SIZE.width,
    y: (Math.random() - 0.5) * FIELD_SIZE.height,
    z: FIELD_CENTER_Z + (Math.random() - 0.5) * FIELD_SIZE.depth,
    width: height * aspect,
    height,
    speed: randomBetween(MIN_SPEED, SPEED_RANGE),
    spin: (Math.random() - 0.5) * 2 * MAX_SPIN,
    angle: Math.random() * FULL_TURN,
    tilt: (Math.random() - 0.5) * 2 * MAX_TILT,
    isGold: Math.random() < GOLD_SHARE,
    phase: Math.random() * FULL_TURN,
  }
}

// Past the top of the field, a particle comes back at the bottom, out of sight.
function wrappedY(positionY: number): number {
  const half = FIELD_SIZE.height / 2
  return positionY > half ? positionY - FIELD_SIZE.height : positionY
}

function placeParticle(
  mesh: InstancedMesh,
  index: number,
  particle: Particle,
  dummy: Object3D,
): void {
  dummy.position.set(particle.x, particle.y, particle.z)
  dummy.rotation.set(particle.tilt, particle.tilt, particle.angle)
  dummy.scale.set(particle.width, particle.height, 1)
  dummy.updateMatrix()
  mesh.setMatrixAt(index, dummy.matrix)
}

function pulsedGold(elapsedSeconds: number, phase: number, target: Color): Color {
  const wave = (Math.sin(elapsedSeconds * PULSE_SPEED + phase) + 1) / 2
  return target.copy(GOLD).multiplyScalar(PULSE_FLOOR + (1 - PULSE_FLOOR) * wave)
}

export function createRectField(): RectField {
  const material = new MeshBasicMaterial({ transparent: true, opacity: OPACITY, depthWrite: false })
  const mesh = new InstancedMesh(new PlaneGeometry(1, 1), material, PARTICLE_COUNT)
  const particles = Array.from({ length: PARTICLE_COUNT }, createParticle)
  const dummy = new Object3D()
  const color = new Color()
  particles.forEach((particle, index) => {
    mesh.setColorAt(index, particle.isGold ? GOLD : IVORY)
    placeParticle(mesh, index, particle, dummy)
  })

  function update(elapsedSeconds: number, deltaSeconds: number): void {
    particles.forEach((particle, index) => {
      particle.y = wrappedY(particle.y + particle.speed * deltaSeconds)
      particle.angle += particle.spin * deltaSeconds
      placeParticle(mesh, index, particle, dummy)
      if (particle.isGold) mesh.setColorAt(index, pulsedGold(elapsedSeconds, particle.phase, color))
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor !== null) mesh.instanceColor.needsUpdate = true
  }

  function dispose(): void {
    mesh.geometry.dispose()
    material.dispose()
    mesh.dispose()
  }

  return { mesh, update, dispose }
}

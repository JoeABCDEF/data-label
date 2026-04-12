import * as THREE from 'three'

export interface Bounds {
  minX: number
  maxX: number
  minY: number
  maxY: number
  minZ: number
  maxZ: number
}

export interface Ball {
  id: number
  position: { x: number; y: number; z: number }
  velocity: { x: number; y: number; z: number }
  radius: number
  mesh: THREE.Mesh
  deformation: { x: number; y: number; z: number }
}

const GRAVITY = -0.015
const FLOOR_ELASTICITY = 0.75
const FLOOR_FRICTION = 0.98
const WALL_ELASTICITY = 0.75
const SEPARATION_BUFFER = 0.001
const MAX_DEFORM_RATIO = 0.4
const DEFORM_RECOVERY = 0.85
const DEFORM_THRESHOLD = 0.001

export function applyDeformation(balls: Ball[]): void {
  for (const ball of balls) {
    const d = ball.deformation
    if (Math.abs(d.x) < DEFORM_THRESHOLD && Math.abs(d.y) < DEFORM_THRESHOLD && Math.abs(d.z) < DEFORM_THRESHOLD) {
      d.x = 0
      d.y = 0
      d.z = 0
    } else {
      d.x *= DEFORM_RECOVERY
      d.y *= DEFORM_RECOVERY
      d.z *= DEFORM_RECOVERY
    }
  }
}

function applyCollisionDeform(
  ball: Ball,
  nx: number,
  ny: number,
  nz: number,
  speed: number
): void {
  const maxD = ball.radius * MAX_DEFORM_RATIO
  const magnitude = Math.min(speed * 1.5, maxD)

  const d = ball.deformation
  const absNx = Math.abs(nx)
  const absNy = Math.abs(ny)
  const absNz = Math.abs(nz)

  if (absNx >= absNy && absNx >= absNz) {
    d.x += -nx * magnitude
    const halfMag = magnitude * 0.5
    d.y += halfMag
    d.z += halfMag
  } else if (absNy >= absNx && absNy >= absNz) {
    d.y += -ny * magnitude
    const halfMag = magnitude * 0.5
    d.x += halfMag
    d.z += halfMag
  } else {
    d.z += -nz * magnitude
    const halfMag = magnitude * 0.5
    d.x += halfMag
    d.y += halfMag
  }
}

export function applyGravity(balls: Ball[]): void {
  for (const ball of balls) {
    ball.velocity.y += GRAVITY
  }
}

export function resolveWallCollisions(balls: Ball[], bounds: Bounds): void {
  for (const ball of balls) {
    if (ball.position.y - ball.radius < bounds.minY) {
      const speed = Math.abs(ball.velocity.y)
      ball.position.y = bounds.minY + ball.radius
      ball.velocity.y = -ball.velocity.y * FLOOR_ELASTICITY
      ball.velocity.x *= FLOOR_FRICTION
      ball.velocity.z *= FLOOR_FRICTION
      applyCollisionDeform(ball, 0, 1, 0, speed)
    }

    if (ball.position.y + ball.radius > bounds.maxY) {
      const speed = Math.abs(ball.velocity.y)
      ball.position.y = bounds.maxY - ball.radius
      ball.velocity.y = -ball.velocity.y * WALL_ELASTICITY
      applyCollisionDeform(ball, 0, -1, 0, speed)
    }

    if (ball.position.x - ball.radius < bounds.minX) {
      const speed = Math.abs(ball.velocity.x)
      ball.position.x = bounds.minX + ball.radius
      ball.velocity.x = -ball.velocity.x * WALL_ELASTICITY
      applyCollisionDeform(ball, 1, 0, 0, speed)
    }

    if (ball.position.x + ball.radius > bounds.maxX) {
      const speed = Math.abs(ball.velocity.x)
      ball.position.x = bounds.maxX - ball.radius
      ball.velocity.x = -ball.velocity.x * WALL_ELASTICITY
      applyCollisionDeform(ball, -1, 0, 0, speed)
    }

    if (ball.position.z - ball.radius < bounds.minZ) {
      const speed = Math.abs(ball.velocity.z)
      ball.position.z = bounds.minZ + ball.radius
      ball.velocity.z = -ball.velocity.z * WALL_ELASTICITY
      applyCollisionDeform(ball, 0, 0, 1, speed)
    }

    if (ball.position.z + ball.radius > bounds.maxZ) {
      const speed = Math.abs(ball.velocity.z)
      ball.position.z = bounds.maxZ - ball.radius
      ball.velocity.z = -ball.velocity.z * WALL_ELASTICITY
      applyCollisionDeform(ball, 0, 0, -1, speed)
    }
  }
}

export function resolveBallCollisions(balls: Ball[]): void {
  for (let i = 0; i < balls.length; i++) {
    for (let j = i + 1; j < balls.length; j++) {
      const a = balls[i]
      const b = balls[j]

      const dx = b.position.x - a.position.x
      const dy = b.position.y - a.position.y
      const dz = b.position.z - a.position.z
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz)
      const minDist = a.radius + b.radius

      if (dist < minDist && dist > 0.0001) {
        const nx = dx / dist
        const ny = dy / dist
        const nz = dz / dist

        const relVelN =
          (a.velocity.x - b.velocity.x) * nx +
          (a.velocity.y - b.velocity.y) * ny +
          (a.velocity.z - b.velocity.z) * nz

        if (relVelN > 0) {
          const vaN = a.velocity.x * nx + a.velocity.y * ny + a.velocity.z * nz
          const vbN = b.velocity.x * nx + b.velocity.y * ny + b.velocity.z * nz

          a.velocity.x += (vbN - vaN) * nx
          a.velocity.y += (vbN - vaN) * ny
          a.velocity.z += (vbN - vaN) * nz

          b.velocity.x += (vaN - vbN) * nx
          b.velocity.y += (vaN - vbN) * ny
          b.velocity.z += (vaN - vbN) * nz

          applyCollisionDeform(a, -nx, -ny, -nz, relVelN * 0.5)
          applyCollisionDeform(b, nx, ny, nz, relVelN * 0.5)
        }

        const overlap = minDist - dist + SEPARATION_BUFFER
        a.position.x -= nx * overlap * 0.5
        a.position.y -= ny * overlap * 0.5
        a.position.z -= nz * overlap * 0.5
        b.position.x += nx * overlap * 0.5
        b.position.y += ny * overlap * 0.5
        b.position.z += nz * overlap * 0.5
      }
    }
  }
}

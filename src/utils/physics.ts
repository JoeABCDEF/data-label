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
}

const GRAVITY = -0.015
const FLOOR_ELASTICITY = 0.75
const FLOOR_FRICTION = 0.98
const WALL_ELASTICITY = 0.75
const SEPARATION_BUFFER = 0.001

export function applyGravity(balls: Ball[]): void {
  for (const ball of balls) {
    ball.velocity.y += GRAVITY
  }
}

export function resolveWallCollisions(balls: Ball[], bounds: Bounds): void {
  for (const ball of balls) {
    if (ball.position.y - ball.radius < bounds.minY) {
      ball.position.y = bounds.minY + ball.radius
      ball.velocity.y = -ball.velocity.y * FLOOR_ELASTICITY
      ball.velocity.x *= FLOOR_FRICTION
      ball.velocity.z *= FLOOR_FRICTION
    }

    if (ball.position.y + ball.radius > bounds.maxY) {
      ball.position.y = bounds.maxY - ball.radius
      ball.velocity.y = -ball.velocity.y * WALL_ELASTICITY
    }

    if (ball.position.x - ball.radius < bounds.minX) {
      ball.position.x = bounds.minX + ball.radius
      ball.velocity.x = -ball.velocity.x * WALL_ELASTICITY
    }

    if (ball.position.x + ball.radius > bounds.maxX) {
      ball.position.x = bounds.maxX - ball.radius
      ball.velocity.x = -ball.velocity.x * WALL_ELASTICITY
    }

    if (ball.position.z - ball.radius < bounds.minZ) {
      ball.position.z = bounds.minZ + ball.radius
      ball.velocity.z = -ball.velocity.z * WALL_ELASTICITY
    }

    if (ball.position.z + ball.radius > bounds.maxZ) {
      ball.position.z = bounds.maxZ - ball.radius
      ball.velocity.z = -ball.velocity.z * WALL_ELASTICITY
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

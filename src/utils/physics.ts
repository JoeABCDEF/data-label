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
const FLOOR_RESTITUTION = 0.75
const FLOOR_FRICTION = 0.98
const WALL_RESTITUTION = 0.75
const BALL_RESTITUTION = 0.75

export function applyGravity(balls: Ball[]): void {
  for (const ball of balls) {
    ball.velocity.y += GRAVITY
  }
}

export function resolveWallCollisions(balls: Ball[], bounds: Bounds): void {
  for (const ball of balls) {
    const { position, velocity, radius } = ball

    if (position.x - radius < bounds.minX) {
      position.x = bounds.minX + radius
      velocity.x = -velocity.x * WALL_RESTITUTION
    } else if (position.x + radius > bounds.maxX) {
      position.x = bounds.maxX - radius
      velocity.x = -velocity.x * WALL_RESTITUTION
    }

    if (position.z - radius < bounds.minZ) {
      position.z = bounds.minZ + radius
      velocity.z = -velocity.z * WALL_RESTITUTION
    } else if (position.z + radius > bounds.maxZ) {
      position.z = bounds.maxZ - radius
      velocity.z = -velocity.z * WALL_RESTITUTION
    }

    if (position.y - radius < bounds.minY) {
      position.y = bounds.minY + radius
      velocity.y = -velocity.y * FLOOR_RESTITUTION
      velocity.x *= FLOOR_FRICTION
      velocity.z *= FLOOR_FRICTION
    }
  }
}

export function resolveBallCollisions(balls: Ball[]): void {
  for (let i = 0; i < balls.length; i++) {
    for (let j = i + 1; j < balls.length; j++) {
      const ballA = balls[i]
      const ballB = balls[j]

      const dx = ballB.position.x - ballA.position.x
      const dy = ballB.position.y - ballA.position.y
      const dz = ballB.position.z - ballA.position.z

      const distance = Math.sqrt(dx * dx + dy * dy + dz * dz)
      const minDistance = ballA.radius + ballB.radius

      if (distance < minDistance) {
        const nx = dx / distance
        const ny = dy / distance
        const nz = dz / distance

        const dvx = ballA.velocity.x - ballB.velocity.x
        const dvy = ballA.velocity.y - ballB.velocity.y
        const dvz = ballA.velocity.z - ballB.velocity.z

        const dvn = dvx * nx + dvy * ny + dvz * nz

        if (dvn > 0) {
          const impulse = (2 * dvn) / 2

          ballA.velocity.x -= impulse * nx * BALL_RESTITUTION
          ballA.velocity.y -= impulse * ny * BALL_RESTITUTION
          ballA.velocity.z -= impulse * nz * BALL_RESTITUTION

          ballB.velocity.x += impulse * nx * BALL_RESTITUTION
          ballB.velocity.y += impulse * ny * BALL_RESTITUTION
          ballB.velocity.z += impulse * nz * BALL_RESTITUTION
        }

        const overlap = minDistance - distance + 0.001
        const separationX = nx * overlap
        const separationY = ny * overlap
        const separationZ = nz * overlap

        ballA.position.x -= separationX * 0.5
        ballA.position.y -= separationY * 0.5
        ballA.position.z -= separationZ * 0.5

        ballB.position.x += separationX * 0.5
        ballB.position.y += separationY * 0.5
        ballB.position.z += separationZ * 0.5
      }
    }
  }
}

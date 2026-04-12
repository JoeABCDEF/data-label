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

export function applyGravity(balls: Ball[]): void {
  for (const ball of balls) {
    ball.velocity.y += GRAVITY
  }
}

function applyDeformationOnCollision(
  ball: Ball,
  nx: number,
  ny: number,
  nz: number,
  speed: number
): void {
  const maxDeform = ball.radius * 0.4
  let deformAmount = Math.min(speed * 0.3, maxDeform)

  ball.deformation.x -= deformAmount * nx
  ball.deformation.y -= deformAmount * ny
  ball.deformation.z -= deformAmount * nz

  const perpDeform = deformAmount * 0.5

  if (Math.abs(nx) < 0.999) {
    const tan1Len = Math.sqrt(1 - nx * nx)
    ball.deformation.y += perpDeform * (ny / tan1Len)
    ball.deformation.z += perpDeform * (nz / tan1Len)
  } else if (Math.abs(ny) < 0.999) {
    const tan1Len = Math.sqrt(1 - ny * ny)
    ball.deformation.x += perpDeform * (nx / tan1Len)
    ball.deformation.z += perpDeform * (nz / tan1Len)
  } else {
    const tan1Len = Math.sqrt(1 - nz * nz)
    ball.deformation.x += perpDeform * (nx / tan1Len)
    ball.deformation.y += perpDeform * (ny / tan1Len)
  }
}

export function resolveWallCollisions(balls: Ball[], bounds: Bounds): void {
  for (const ball of balls) {
    if (ball.position.y - ball.radius < bounds.minY) {
      ball.position.y = bounds.minY + ball.radius
      const speed = Math.abs(ball.velocity.y)
      ball.velocity.y = -ball.velocity.y * FLOOR_ELASTICITY
      ball.velocity.x *= FLOOR_FRICTION
      ball.velocity.z *= FLOOR_FRICTION
      applyDeformationOnCollision(ball, 0, 1, 0, speed)
    }

    if (ball.position.y + ball.radius > bounds.maxY) {
      ball.position.y = bounds.maxY - ball.radius
      const speed = Math.abs(ball.velocity.y)
      ball.velocity.y = -ball.velocity.y * WALL_ELASTICITY
      applyDeformationOnCollision(ball, 0, -1, 0, speed)
    }

    if (ball.position.x - ball.radius < bounds.minX) {
      ball.position.x = bounds.minX + ball.radius
      const speed = Math.abs(ball.velocity.x)
      ball.velocity.x = -ball.velocity.x * WALL_ELASTICITY
      applyDeformationOnCollision(ball, 1, 0, 0, speed)
    }

    if (ball.position.x + ball.radius > bounds.maxX) {
      ball.position.x = bounds.maxX - ball.radius
      const speed = Math.abs(ball.velocity.x)
      ball.velocity.x = -ball.velocity.x * WALL_ELASTICITY
      applyDeformationOnCollision(ball, -1, 0, 0, speed)
    }

    if (ball.position.z - ball.radius < bounds.minZ) {
      ball.position.z = bounds.minZ + ball.radius
      const speed = Math.abs(ball.velocity.z)
      ball.velocity.z = -ball.velocity.z * WALL_ELASTICITY
      applyDeformationOnCollision(ball, 0, 0, 1, speed)
    }

    if (ball.position.z + ball.radius > bounds.maxZ) {
      ball.position.z = bounds.maxZ - ball.radius
      const speed = Math.abs(ball.velocity.z)
      ball.velocity.z = -ball.velocity.z * WALL_ELASTICITY
      applyDeformationOnCollision(ball, 0, 0, -1, speed)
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

          const impactSpeed = Math.abs(relVelN)
          applyDeformationOnCollision(a, nx, ny, nz, impactSpeed)
          applyDeformationOnCollision(b, -nx, -ny, -nz, impactSpeed)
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

export function applyDeformation(balls: Ball[]): void {
  for (const ball of balls) {
    ball.deformation.x *= 0.85
    ball.deformation.y *= 0.85
    ball.deformation.z *= 0.85

    if (Math.abs(ball.deformation.x) < 0.001) ball.deformation.x = 0
    if (Math.abs(ball.deformation.y) < 0.001) ball.deformation.y = 0
    if (Math.abs(ball.deformation.z) < 0.001) ball.deformation.z = 0
  }
}

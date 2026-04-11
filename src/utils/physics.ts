import * as THREE from 'three'

export interface Ball {
  id: number
  position: { x: number; y: number; z: number }
  velocity: { x: number; y: number; z: number }
  radius: number
  mesh: THREE.Mesh
}

export interface Bounds {
  minX: number
  maxX: number
  minY: number
  maxY: number
  minZ: number
  maxZ: number
}

const GRAVITY = -0.015
const FLOOR_ELASTICITY = 0.75
const FLOOR_FRICTION = 0.98
const WALL_ELASTICITY = 0.75
const SEPARATION_BUFFER = 0.001

export function applyGravity(balls: Ball[]): void {
  for (let i = 0; i < balls.length; i++) {
    balls[i].velocity.y += GRAVITY
  }
}

export function resolveWallCollisions(balls: Ball[], bounds: Bounds): void {
  for (let i = 0; i < balls.length; i++) {
    const ball = balls[i]
    const pos = ball.position
    const radius = ball.radius

    if (pos.y - radius <= bounds.minY) {
      pos.y = bounds.minY + radius
      ball.velocity.y = -ball.velocity.y * FLOOR_ELASTICITY
      ball.velocity.x *= FLOOR_FRICTION
      ball.velocity.z *= FLOOR_FRICTION
    }

    if (pos.x - radius <= bounds.minX) {
      pos.x = bounds.minX + radius
      ball.velocity.x = -ball.velocity.x * WALL_ELASTICITY
    }
    if (pos.x + radius >= bounds.maxX) {
      pos.x = bounds.maxX - radius
      ball.velocity.x = -ball.velocity.x * WALL_ELASTICITY
    }

    if (pos.z - radius <= bounds.minZ) {
      pos.z = bounds.minZ + radius
      ball.velocity.z = -ball.velocity.z * WALL_ELASTICITY
    }
    if (pos.z + radius >= bounds.maxZ) {
      pos.z = bounds.maxZ - radius
      ball.velocity.z = -ball.velocity.z * WALL_ELASTICITY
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
        let nx: number, ny: number, nz: number
        if (distance === 0) {
          nx = 1
          ny = 0
          nz = 0
        } else {
          nx = dx / distance
          ny = dy / distance
          nz = dz / distance
        }

        const dvx = ballB.velocity.x - ballA.velocity.x
        const dvy = ballB.velocity.y - ballA.velocity.y
        const dvz = ballB.velocity.z - ballA.velocity.z

        const dvn = dvx * nx + dvy * ny + dvz * nz

        if (dvn > 0) {
          continue
        }

        const tempVxN = ballA.velocity.x * nx
        const tempVyN = ballA.velocity.y * ny
        const tempVzN = ballA.velocity.z * nz
        const vAn = tempVxN + tempVyN + tempVzN

        const tempVxN2 = ballB.velocity.x * nx
        const tempVyN2 = ballB.velocity.y * ny
        const tempVzN2 = ballB.velocity.z * nz
        const vBn = tempVxN2 + tempVyN2 + tempVzN2

        const vAt = {
          x: ballA.velocity.x - vAn * nx,
          y: ballA.velocity.y - vAn * ny,
          z: ballA.velocity.z - vAn * nz
        }
        const vBt = {
          x: ballB.velocity.x - vBn * nx,
          y: ballB.velocity.y - vBn * ny,
          z: ballB.velocity.z - vBn * nz
        }

        ballA.velocity.x = vAt.x + vBn * nx
        ballA.velocity.y = vAt.y + vBn * ny
        ballA.velocity.z = vAt.z + vBn * nz

        ballB.velocity.x = vBt.x + vAn * nx
        ballB.velocity.y = vBt.y + vAn * ny
        ballB.velocity.z = vBt.z + vAn * nz

        const overlap = minDistance - distance + SEPARATION_BUFFER
        const separationX = (overlap / 2) * nx
        const separationY = (overlap / 2) * ny
        const separationZ = (overlap / 2) * nz

        ballA.position.x -= separationX
        ballA.position.y -= separationY
        ballA.position.z -= separationZ

        ballB.position.x += separationX
        ballB.position.y += separationY
        ballB.position.z += separationZ
      }
    }
  }
}

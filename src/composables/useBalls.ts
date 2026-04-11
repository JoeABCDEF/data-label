import { ref } from 'vue'
import * as THREE from 'three'
import type { Ball } from '../utils/physics'

const MAX_BALLS = 30
let ballIdCounter = 0

const geometry = new THREE.SphereGeometry(1, 32, 32)

export function useBalls() {
  const balls = ref<Ball[]>([])

  function createBall(x: number, z: number): Ball {
    const radius = 0.3 + Math.random() * 0.5
    const color = new THREE.Color().setHSL(Math.random(), 0.8, 0.6)

    const material = new THREE.MeshPhongMaterial({ color })
    const mesh = new THREE.Mesh(geometry, material)
    mesh.scale.set(radius, radius, radius)
    mesh.castShadow = true
    mesh.receiveShadow = true

    const ball: Ball = {
      id: ballIdCounter++,
      position: { x, y: 5, z },
      velocity: { x: 0, y: 0, z: 0 },
      radius,
      mesh
    }

    return ball
  }

  function addBall(x: number, z: number, scene: THREE.Scene) {
    const ball = createBall(x, z)

    if (balls.value.length >= MAX_BALLS) {
      const oldest = balls.value.shift()
      if (oldest) {
        scene.remove(oldest.mesh)
      }
    }

    balls.value.push(ball)
    scene.add(ball.mesh)
  }

  function clearBalls(scene: THREE.Scene) {
    for (const ball of balls.value) {
      scene.remove(ball.mesh)
    }
    balls.value = []
  }

  function updateBallMeshes() {
    for (const ball of balls.value) {
      ball.mesh.position.set(
        ball.position.x,
        ball.position.y,
        ball.position.z
      )
    }
  }

  return {
    balls,
    addBall,
    clearBalls,
    updateBallMeshes
  }
}

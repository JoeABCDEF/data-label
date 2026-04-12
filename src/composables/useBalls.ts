import { ref, shallowRef } from 'vue'
import * as THREE from 'three'
import { Ball } from '../utils/physics'
import { CONTAINER_HEIGHT } from '../utils/sceneSetup'

const MAX_BALLS = 30
const sharedGeometry = new THREE.SphereGeometry(1, 32, 32)
let nextId = 0

function randomColor(): number {
  const r = Math.random()
  const g = Math.random()
  const b = Math.random()
  return new THREE.Color(r, g, b).getHex()
}

function randomRadius(): number {
  return 0.3 + Math.random() * 0.5
}

export function useBalls() {
  const balls = shallowRef<Ball[]>([])
  const ballCount = ref(0)
  const paused = ref(false)
  let sceneRef: THREE.Scene | null = null

  function setScene(scene: THREE.Scene): void {
    sceneRef = scene
  }

  function addBall(x: number, z: number): void {
    if (!sceneRef) return

    const radius = randomRadius()
    const color = randomColor()
    const material = new THREE.MeshPhongMaterial({ color })
    const geometry = sharedGeometry.clone()
    const mesh = new THREE.Mesh(geometry, material)
    mesh.scale.set(radius, radius, radius)
    mesh.castShadow = true
    mesh.receiveShadow = true

    const spawnY = CONTAINER_HEIGHT + 1

    mesh.position.set(x, spawnY, z)
    sceneRef.add(mesh)

    const ball: Ball = {
      id: nextId++,
      position: { x, y: spawnY, z },
      velocity: { x: 0, y: 0, z: 0 },
      radius,
      mesh,
      deformation: { x: 0, y: 0, z: 0 },
    }

    const currentBalls = [...balls.value, ball]

    if (currentBalls.length > MAX_BALLS) {
      const removed = currentBalls.shift()!
      sceneRef.remove(removed.mesh)
      ;((removed.mesh as THREE.Mesh).material as THREE.Material).dispose()
      ;(removed.mesh as THREE.Mesh).geometry.dispose()
    }

    balls.value = currentBalls
    ballCount.value = balls.value.length
  }

  function clearBalls(): void {
    if (!sceneRef) return
    for (const ball of balls.value) {
      sceneRef.remove(ball.mesh)
      ;((ball.mesh as THREE.Mesh).material as THREE.Material).dispose()
      ;(ball.mesh as THREE.Mesh).geometry.dispose()
    }
    balls.value = []
    ballCount.value = 0
  }

  function updateMeshPositions(): void {
    for (const ball of balls.value) {
      ball.mesh.position.set(ball.position.x, ball.position.y, ball.position.z)
    }
  }

  function getBalls(): Ball[] {
    return balls.value
  }

  function togglePause(): void {
    paused.value = !paused.value
  }

  return {
    balls,
    ballCount,
    paused,
    setScene,
    addBall,
    clearBalls,
    getBalls,
    updateMeshPositions,
    togglePause,
  }
}

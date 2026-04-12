import { ref, shallowRef } from 'vue'
import * as THREE from 'three'
import { Ball } from '../utils/physics'
import { CONTAINER_HEIGHT } from '../utils/sceneSetup'

const MAX_BALLS = 30
let nextId = 0

const originalVerticesMap = new Map<number, Float32Array>()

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
    const geometry = new THREE.SphereGeometry(1, 32, 32)
    const mesh = new THREE.Mesh(geometry, material)
    mesh.castShadow = true
    mesh.receiveShadow = true

    const posAttr = geometry.attributes.position
    const original = new Float32Array(posAttr.array.length)
    original.set(posAttr.array as Float32Array)

    const spawnY = CONTAINER_HEIGHT + 1

    mesh.position.set(x, spawnY, z)
    sceneRef.add(mesh)

    const ball: Ball = {
      id: nextId,
      position: { x, y: spawnY, z },
      velocity: { x: 0, y: 0, z: 0 },
      radius,
      mesh,
      deformation: { x: 0, y: 0, z: 0 },
    }

    originalVerticesMap.set(ball.id, original)
    nextId++

    const currentBalls = [...balls.value, ball]

    if (currentBalls.length > MAX_BALLS) {
      const removed = currentBalls.shift()!
      sceneRef.remove(removed.mesh)
      ;((removed.mesh as THREE.Mesh).material as THREE.Material).dispose()
      ;((removed.mesh as THREE.Mesh).geometry as THREE.BufferGeometry).dispose()
      originalVerticesMap.delete(removed.id)
    }

    balls.value = currentBalls
    ballCount.value = balls.value.length
  }

  function clearBalls(): void {
    if (!sceneRef) return
    for (const ball of balls.value) {
      sceneRef.remove(ball.mesh)
      ;((ball.mesh as THREE.Mesh).material as THREE.Material).dispose()
      ;((ball.mesh as THREE.Mesh).geometry as THREE.BufferGeometry).dispose()
      originalVerticesMap.delete(ball.id)
    }
    balls.value = []
    ballCount.value = 0
  }

  function updateMeshPositions(): void {
    for (const ball of balls.value) {
      ball.mesh.position.set(ball.position.x, ball.position.y, ball.position.z)

      const geometry = ball.mesh.geometry as THREE.BufferGeometry
      const posAttr = geometry.attributes.position
      const original = originalVerticesMap.get(ball.id)
      if (!original) continue

      const d = ball.deformation
      const r = ball.radius
      const hasDeform = d.x !== 0 || d.y !== 0 || d.z !== 0

      for (let i = 0; i < posAttr.count; i++) {
        const ox = original[i * 3]
        const oy = original[i * 3 + 1]
        const oz = original[i * 3 + 2]

        if (hasDeform) {
          const len = Math.sqrt(ox * ox + oy * oy + oz * oz)
          if (len > 0.0001) {
            const nx = ox / len
            const ny = oy / len
            const nz = oz / len
            const deformProj = d.x * nx + d.y * ny + d.z * nz
            posAttr.setXYZ(i, ox * (r + deformProj), oy * (r + deformProj), oz * (r + deformProj))
          } else {
            posAttr.setXYZ(i, ox * r, oy * r, oz * r)
          }
        } else {
          posAttr.setXYZ(i, ox * r, oy * r, oz * r)
        }
      }
      posAttr.needsUpdate = true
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

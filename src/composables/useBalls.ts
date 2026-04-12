import { ref, shallowRef } from 'vue'
import * as THREE from 'three'
import { Ball } from '../utils/physics'
import { CONTAINER_HEIGHT } from '../utils/sceneSetup'

const MAX_BALLS = 30
const sharedGeometry = new THREE.SphereGeometry(1, 32, 32)
let nextId = 0

interface BallData {
  ball: Ball
  originalPositions: Float32Array
}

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
  const ballOriginalPositions = new Map<number, Float32Array>()

  function setScene(scene: THREE.Scene): void {
    sceneRef = scene
  }

  function addBall(x: number, z: number): void {
    if (!sceneRef) return

    const radius = randomRadius()
    const color = randomColor()
    const material = new THREE.MeshPhongMaterial({ color })
    
    const geometry = sharedGeometry.clone()
    const originalPositions = new Float32Array(geometry.attributes.position.array)
    
    // 先把原始顶点缩放到正确的半径
    const positions = geometry.attributes.position.array as Float32Array
    for (let i = 0; i < positions.length; i += 3) {
      positions[i] *= radius
      positions[i + 1] *= radius
      positions[i + 2] *= radius
    }
    geometry.attributes.position.needsUpdate = true
    
    const mesh = new THREE.Mesh(geometry, material)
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

    ballOriginalPositions.set(ball.id, originalPositions)

    const currentBalls = [...balls.value, ball]

    if (currentBalls.length > MAX_BALLS) {
      const removed = currentBalls.shift()!
      sceneRef.remove(removed.mesh)
      ;((removed.mesh as THREE.Mesh).material as THREE.Material).dispose()
      ballOriginalPositions.delete(removed.id)
    }

    balls.value = currentBalls
    ballCount.value = balls.value.length
  }

  function clearBalls(): void {
    if (!sceneRef) return
    for (const ball of balls.value) {
      sceneRef.remove(ball.mesh)
      ;((ball.mesh as THREE.Mesh).material as THREE.Material).dispose()
      ballOriginalPositions.delete(ball.id)
    }
    balls.value = []
    ballCount.value = 0
  }

  function updateMeshPositions(): void {
    for (const ball of balls.value) {
      ball.mesh.position.set(ball.position.x, ball.position.y, ball.position.z)
      
      const originalPositions = ballOriginalPositions.get(ball.id)
      if (!originalPositions) continue
      
      const geometry = ball.mesh.geometry as THREE.BufferGeometry
      const positions = geometry.attributes.position.array as Float32Array
      
      for (let i = 0; i < originalPositions.length; i += 3) {
        const ox = originalPositions[i]
        const oy = originalPositions[i + 1]
        const oz = originalPositions[i + 2]
        
        const len = Math.sqrt(ox * ox + oy * oy + oz * oz)
        if (len === 0) {
          positions[i] = 0
          positions[i + 1] = 0
          positions[i + 2] = 0
          continue
        }
        
        const nx = ox / len
        const ny = oy / len
        const nz = oz / len
        
        const deformInDirection = 
          nx * ball.deformation.x + 
          ny * ball.deformation.y + 
          nz * ball.deformation.z
        
        const scale = 1 + deformInDirection
        
        positions[i] = ox * ball.radius * scale
        positions[i + 1] = oy * ball.radius * scale
        positions[i + 2] = oz * ball.radius * scale
      }
      
      geometry.attributes.position.needsUpdate = true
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

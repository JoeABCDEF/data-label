import { shallowRef, computed } from 'vue'
import * as THREE from 'three'
import type { Ball } from '@/utils/physics'

const MAX_BALLS = 30
const MIN_RADIUS = 0.3
const MAX_RADIUS = 0.8

let ballIdCounter = 0
let sharedSphereGeometry: THREE.SphereGeometry | null = null

function getSharedGeometry(): THREE.SphereGeometry {
  if (!sharedSphereGeometry) {
    sharedSphereGeometry = new THREE.SphereGeometry(1, 32, 32)
  }
  return sharedSphereGeometry
}

function randomColor(): number {
  const color = new THREE.Color()
  color.setHSL(Math.random(), 0.7 + Math.random() * 0.3, 0.5 + Math.random() * 0.2)
  return color.getHex()
}

export function useBalls() {
  const balls = shallowRef<Ball[]>([])
  const ballCount = computed(() => balls.value.length)

  function createBall(x: number, y: number, z: number): Ball {
    const radius = MIN_RADIUS + Math.random() * (MAX_RADIUS - MIN_RADIUS)
    const color = randomColor()
    
    const geometry = getSharedGeometry()
    const material = new THREE.MeshPhongMaterial({
      color,
      shininess: 60,
      specular: 0x444444
    })
    
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(x, y, z)
    mesh.scale.set(radius, radius, radius)
    mesh.castShadow = true
    mesh.receiveShadow = true

    return {
      id: ballIdCounter++,
      position: { x, y, z },
      velocity: { x: 0, y: 0, z: 0 },
      radius,
      mesh
    }
  }

  function addBall(x: number, y: number, z: number): void {
    const ball = createBall(x, y, z)
    const newBalls = [...balls.value]
    
    if (newBalls.length >= MAX_BALLS) {
      const removedBall = newBalls.shift()
      if (removedBall) {
        removedBall.mesh.geometry.dispose()
        if (removedBall.mesh.material instanceof THREE.Material) {
          removedBall.mesh.material.dispose()
        }
      }
    }
    
    newBalls.push(ball)
    balls.value = newBalls
  }

  function removeBall(ball: Ball): void {
    const index = balls.value.indexOf(ball)
    if (index > -1) {
      const newBalls = [...balls.value]
      newBalls.splice(index, 1)
      balls.value = newBalls
      
      ball.mesh.geometry.dispose()
      if (ball.mesh.material instanceof THREE.Material) {
        ball.mesh.material.dispose()
      }
    }
  }

  function clearAllBalls(): void {
    balls.value.forEach(ball => {
      ball.mesh.geometry.dispose()
      if (ball.mesh.material instanceof THREE.Material) {
        ball.mesh.material.dispose()
      }
    })
    balls.value = []
  }

  return {
    balls,
    ballCount,
    addBall,
    removeBall,
    clearAllBalls
  }
}

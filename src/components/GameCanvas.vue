<template>
  <canvas
    ref="canvasRef"
    class="w-full h-full cursor-crosshair"
    @click="handleCanvasClick"
  />
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import * as THREE from 'three'
import { initScene } from '@/utils/sceneSetup'
import { applyGravity, resolveWallCollisions, resolveBallCollisions, type Bounds, type Ball } from '@/utils/physics'

interface SceneContext {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  renderer: THREE.WebGLRenderer
  directionalLight: THREE.DirectionalLight
}

interface Props {
  balls: Ball[]
  isPaused: boolean
  onAddBall: (x: number, y: number, z: number) => void
}

const props = withDefaults(defineProps<Props>(), {
  isPaused: false
})

const canvasRef = ref<HTMLCanvasElement | null>(null)
let sceneContext: SceneContext | null = null
let animationFrameId: number = 0

const CONTAINER_BOUNDS: Bounds = {
  minX: -4,
  maxX: 4,
  minY: 0,
  maxY: 6,
  minZ: -3,
  maxZ: 3
}

const SPAWN_HEIGHT = 5

let previousBallsMap: Map<number, Ball> = new Map()

function syncBallsToScene(balls: Ball[], scene: THREE.Scene) {
  const currentBallsMap = new Map<number, Ball>()
  
  for (const ball of balls) {
    currentBallsMap.set(ball.id, ball)
    
    if (!previousBallsMap.has(ball.id)) {
      scene.add(ball.mesh)
    }
    
    ball.mesh.position.set(
      ball.position.x,
      ball.position.y,
      ball.position.z
    )
    ball.mesh.scale.set(ball.radius, ball.radius, ball.radius)
  }
  
  for (const [id, ball] of previousBallsMap) {
    if (!currentBallsMap.has(id)) {
      scene.remove(ball.mesh)
    }
  }
  
  previousBallsMap = currentBallsMap
}

function updateBallPositions(balls: Ball[]) {
  for (let i = 0; i < balls.length; i++) {
    const ball = balls[i]
    ball.position.x += ball.velocity.x
    ball.position.y += ball.velocity.y
    ball.position.z += ball.velocity.z
  }
}

function animate() {
  animationFrameId = requestAnimationFrame(animate)
  
  if (!sceneContext) return
  
  const { scene, camera, renderer } = sceneContext
  const balls = props.balls
  
  if (!props.isPaused) {
    applyGravity(balls)
    updateBallPositions(balls)
    resolveWallCollisions(balls, CONTAINER_BOUNDS)
    resolveBallCollisions(balls)
  }
  
  syncBallsToScene(balls, scene)
  renderer.render(scene, camera)
}

function handleResize() {
  if (!sceneContext || !canvasRef.value) return
  
  const { camera, renderer } = sceneContext
  const canvas = canvasRef.value
  const parent = canvas.parentElement
  
  const width = parent ? parent.clientWidth : window.innerWidth
  const height = parent ? parent.clientHeight : window.innerHeight
  
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setSize(width, height)
}

function handleCanvasClick(event: MouseEvent) {
  if (!sceneContext || !canvasRef.value) return
  
  const { camera } = sceneContext
  const canvas = canvasRef.value
  
  const rect = canvas.getBoundingClientRect()
  const x = ((event.clientX - rect.left) / rect.width) * 2 - 1
  const y = -((event.clientY - rect.top) / rect.height) * 2 + 1
  
  const raycaster = new THREE.Raycaster()
  raycaster.setFromCamera(new THREE.Vector2(x, y), camera)
  
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  const intersection = new THREE.Vector3()
  
  raycaster.ray.intersectPlane(plane, intersection)
  
  if (intersection) {
    const clickX = Math.max(
      CONTAINER_BOUNDS.minX + 0.5,
      Math.min(CONTAINER_BOUNDS.maxX - 0.5, intersection.x)
    )
    const clickZ = Math.max(
      CONTAINER_BOUNDS.minZ + 0.5,
      Math.min(CONTAINER_BOUNDS.maxZ - 0.5, intersection.z)
    )
    
    props.onAddBall(clickX, SPAWN_HEIGHT, clickZ)
  }
}

onMounted(async () => {
  await nextTick()
  
  if (!canvasRef.value) return
  
  sceneContext = initScene(canvasRef.value)
  
  window.addEventListener('resize', handleResize)
  
  animate()
})

onUnmounted(() => {
  cancelAnimationFrame(animationFrameId)
  window.removeEventListener('resize', handleResize)
  
  if (sceneContext) {
    sceneContext.renderer.dispose()
  }
})

watch(() => props.isPaused, () => {
})
</script>

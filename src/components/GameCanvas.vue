<template>
  <div class="relative w-full h-full" ref="containerRef">
    <canvas
      ref="canvasRef"
      class="w-full h-full block"
      @click="onCanvasClick"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'
import { initScene, BOUNDS } from '../utils/sceneSetup'
import { applyGravity, resolveWallCollisions, resolveBallCollisions, type Ball } from '../utils/physics'

const props = defineProps<{
  getBalls: () => Ball[]
  paused: boolean
  addBall: (x: number, z: number) => void
  updateMeshPositions: () => void
  setScene: (scene: THREE.Scene) => void
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)
const containerRef = ref<HTMLDivElement | null>(null)

let scene: THREE.Scene | null = null
let camera: THREE.PerspectiveCamera | null = null
let renderer: THREE.WebGLRenderer | null = null
let animationFrameId = 0

function onCanvasClick(event: MouseEvent): void {
  if (!camera || !renderer || !scene) return

  const rect = (event.target as HTMLCanvasElement).getBoundingClientRect()
  const mouse = new THREE.Vector2(
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    -((event.clientY - rect.top) / rect.height) * 2 + 1
  )

  const raycaster = new THREE.Raycaster()
  raycaster.setFromCamera(mouse, camera)

  const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  const intersectPoint = new THREE.Vector3()
  raycaster.ray.intersectPlane(floorPlane, intersectPoint)

  if (intersectPoint) {
    const clampedX = Math.max(BOUNDS.minX + 0.5, Math.min(BOUNDS.maxX - 0.5, intersectPoint.x))
    const clampedZ = Math.max(BOUNDS.minZ + 0.5, Math.min(BOUNDS.maxZ - 0.5, intersectPoint.z))
    props.addBall(clampedX, clampedZ)
  }
}

function animate(): void {
  animationFrameId = requestAnimationFrame(animate)

  if (!props.paused) {
    const currentBalls = props.getBalls()

    applyGravity(currentBalls)

    for (const ball of currentBalls) {
      ball.position.x += ball.velocity.x
      ball.position.y += ball.velocity.y
      ball.position.z += ball.velocity.z
    }

    resolveWallCollisions(currentBalls, BOUNDS)
    resolveBallCollisions(currentBalls)

    props.updateMeshPositions()
  }

  if (renderer && scene && camera) {
    renderer.render(scene, camera)
  }
}

function handleResize(): void {
  if (!containerRef.value || !camera || !renderer) return
  const width = containerRef.value.clientWidth
  const height = containerRef.value.clientHeight
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setSize(width, height)
}

onMounted(() => {
  if (!canvasRef.value) return

  const canvas = canvasRef.value
  const width = canvas.parentElement?.clientWidth || window.innerWidth
  const height = canvas.parentElement?.clientHeight || window.innerHeight

  canvas.width = width
  canvas.height = height

  const ctx = initScene(canvas)
  scene = ctx.scene
  camera = ctx.camera
  renderer = ctx.renderer

  props.setScene(scene)

  animate()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  cancelAnimationFrame(animationFrameId)
  window.removeEventListener('resize', handleResize)
  renderer?.dispose()
})
</script>

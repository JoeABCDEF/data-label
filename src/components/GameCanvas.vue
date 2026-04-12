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
import { applyGravity, resolveWallCollisions, resolveBallCollisions, applyDeformation, type Ball } from '../utils/physics'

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

const originalVerticesCache = new Map<number, Float32Array>()

function ensureOriginalVerticesCached(ball: Ball): void {
  if (originalVerticesCache.has(ball.id)) return
  const geometry = ball.mesh.geometry as THREE.BufferGeometry
  const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute
  const original = new Float32Array(posAttr.array.length)
  original.set(posAttr.array as Float32Array)
  originalVerticesCache.set(ball.id, original)
}

function updateBallVertices(ball: Ball): void {
  ensureOriginalVerticesCached(ball)
  const original = originalVerticesCache.get(ball.id)!
  const geometry = ball.mesh.geometry as THREE.BufferGeometry
  const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute
  const deform = ball.deformation

  for (let i = 0; i < original.length; i += 3) {
    const ox = original[i]
    const oy = original[i + 1]
    const oz = original[i + 2]

    const len = Math.sqrt(ox * ox + oy * oy + oz * oz)
    if (len < 0.0001) {
      posAttr.setXYZ(i / 3, ox, oy, oz)
      continue
    }

    const nx = ox / len
    const ny = oy / len
    const nz = oz / len

    const deformProjection = nx * deform.x + ny * deform.y + nz * deform.z
    const newRadius = 1 + deformProjection

    posAttr.setXYZ(i / 3, nx * newRadius, ny * newRadius, nz * newRadius)
  }

  posAttr.needsUpdate = true
  geometry.computeVertexNormals()
}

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
    applyDeformation(currentBalls)

    props.updateMeshPositions()
  }

  const currentBalls = props.getBalls()
  for (const ball of currentBalls) {
    updateBallVertices(ball)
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

function onFullscreenChange(): void {
  handleResize()
}

onMounted(() => {
  if (!canvasRef.value || !containerRef.value) return

  const canvas = canvasRef.value
  const container = containerRef.value
  const width = container.clientWidth || window.innerWidth
  const height = container.clientHeight || window.innerHeight

  canvas.width = width
  canvas.height = height

  const ctx = initScene(canvas)
  scene = ctx.scene
  camera = ctx.camera
  renderer = ctx.renderer

  props.setScene(scene)

  animate()
  handleResize()
  window.addEventListener('resize', handleResize)
  document.addEventListener('fullscreenchange', onFullscreenChange)
})

onUnmounted(() => {
  cancelAnimationFrame(animationFrameId)
  window.removeEventListener('resize', handleResize)
  document.removeEventListener('fullscreenchange', onFullscreenChange)
  originalVerticesCache.clear()
  renderer?.dispose()
})
</script>

<template>
  <div class="w-full h-full">
    <canvas ref="canvasRef" class="w-full h-full"></canvas>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'
import { initScene } from '../utils/sceneSetup'
import { applyGravity, resolveWallCollisions, resolveBallCollisions } from '../utils/physics'
import type { Bounds } from '../utils/physics'
import { useBalls } from '../composables/useBalls'

const props = defineProps<{
  paused: boolean
}>()

const emit = defineEmits<{
  'click-canvas': [x: number, z: number]
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)
const { balls, addBall, clearBalls, updateBallMeshes } = useBalls()

let scene: THREE.Scene | null = null
let camera: THREE.PerspectiveCamera | null = null
let renderer: THREE.WebGLRenderer | null = null
let animationId: number | null = null

const bounds: Bounds = {
  minX: -6,
  maxX: 6,
  minY: 0,
  maxY: 10,
  minZ: -4.5,
  maxZ: 4.5
}

function createSceneObjects(scene: THREE.Scene) {
  const floorGeometry = new THREE.PlaneGeometry(12, 9)
  const floorMaterial = new THREE.MeshPhongMaterial({ color: 0xcccccc })
  const floor = new THREE.Mesh(floorGeometry, floorMaterial)
  floor.rotation.x = -Math.PI / 2
  floor.position.y = 0
  floor.receiveShadow = true
  scene.add(floor)

  const wallMaterial = new THREE.MeshPhongMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.15,
    side: THREE.DoubleSide
  })

  const wallXGeometry = new THREE.PlaneGeometry(9, 10)
  const wallZGeometry = new THREE.PlaneGeometry(12, 10)

  const wallLeft = new THREE.Mesh(wallXGeometry, wallMaterial)
  wallLeft.position.set(-6, 5, 0)
  wallLeft.rotation.y = Math.PI / 2
  scene.add(wallLeft)

  const wallRight = new THREE.Mesh(wallXGeometry, wallMaterial)
  wallRight.position.set(6, 5, 0)
  wallRight.rotation.y = -Math.PI / 2
  scene.add(wallRight)

  const wallFront = new THREE.Mesh(wallZGeometry, wallMaterial)
  wallFront.position.set(0, 5, -4.5)
  scene.add(wallFront)

  const wallBack = new THREE.Mesh(wallZGeometry, wallMaterial)
  wallBack.position.set(0, 5, 4.5)
  wallBack.rotation.y = Math.PI
  scene.add(wallBack)
}

function animate() {
  if (!scene || !camera || !renderer) return

  if (!props.paused) {
    applyGravity(balls.value)

    for (const ball of balls.value) {
      ball.position.x += ball.velocity.x
      ball.position.y += ball.velocity.y
      ball.position.z += ball.velocity.z
    }

    resolveWallCollisions(balls.value, bounds)
    resolveBallCollisions(balls.value)
    updateBallMeshes()
  }

  renderer.render(scene, camera)
  animationId = requestAnimationFrame(animate)
}

function handleClick(event: MouseEvent) {
  if (!canvasRef.value || !camera || !scene) return

  const rect = canvasRef.value.getBoundingClientRect()
  const x = ((event.clientX - rect.left) / rect.width) * 2 - 1
  const y = -((event.clientY - rect.top) / rect.height) * 2 + 1

  const mouse = new THREE.Vector2(x, y)
  const raycaster = new THREE.Raycaster()
  raycaster.setFromCamera(mouse, camera)

  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  const intersection = new THREE.Vector3()
  raycaster.ray.intersectPlane(plane, intersection)

  if (intersection) {
    emit('click-canvas', intersection.x, intersection.z)
  }
}

function handleResize() {
  if (!camera || !renderer || !canvasRef.value) return

  const width = window.innerWidth
  const height = window.innerHeight

  camera.aspect = width / height
  camera.updateProjectionMatrix()

  renderer.setSize(width, height)
}

onMounted(() => {
  if (!canvasRef.value) return

  const result = initScene(canvasRef.value)
  scene = result.scene
  camera = result.camera
  renderer = result.renderer

  createSceneObjects(scene)

  window.addEventListener('resize', handleResize)
  canvasRef.value.addEventListener('click', handleClick)

  animate()
})

onUnmounted(() => {
  if (animationId !== null) {
    cancelAnimationFrame(animationId)
  }

  window.removeEventListener('resize', handleResize)
  if (canvasRef.value) {
    canvasRef.value.removeEventListener('click', handleClick)
  }

  if (renderer) {
    renderer.dispose()
  }
})

defineExpose({
  addBall: (x: number, z: number) => {
    if (scene) {
      addBall(x, z, scene)
    }
  },
  clearBalls: () => {
    if (scene) {
      clearBalls(scene)
    }
  }
})
</script>

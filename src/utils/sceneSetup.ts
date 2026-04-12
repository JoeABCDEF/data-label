import * as THREE from 'three'
import { Bounds } from './physics'

export const CONTAINER_WIDTH = 8
export const CONTAINER_HEIGHT = 6
export const CONTAINER_DEPTH = 8

export const BOUNDS: Bounds = {
  minX: -CONTAINER_WIDTH / 2,
  maxX: CONTAINER_WIDTH / 2,
  minY: 0,
  maxY: CONTAINER_HEIGHT,
  minZ: -CONTAINER_DEPTH / 2,
  maxZ: CONTAINER_DEPTH / 2,
}

export interface SceneContext {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  renderer: THREE.WebGLRenderer
  directionalLight: THREE.DirectionalLight
}

export function initScene(canvas: HTMLCanvasElement): SceneContext {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x1a1a2e)

  const aspect = canvas.clientWidth / canvas.clientHeight
  const camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 100)
  camera.position.set(0, 10, 12)
  camera.lookAt(0, CONTAINER_HEIGHT / 2, 0)

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setSize(canvas.clientWidth, canvas.clientHeight)
  renderer.setPixelRatio(window.devicePixelRatio)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.4)
  scene.add(ambientLight)

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
  directionalLight.position.set(5, 15, 8)
  directionalLight.castShadow = true
  directionalLight.shadow.mapSize.width = 2048
  directionalLight.shadow.mapSize.height = 2048
  directionalLight.shadow.camera.near = 0.5
  directionalLight.shadow.camera.far = 50
  directionalLight.shadow.camera.left = -10
  directionalLight.shadow.camera.right = 10
  directionalLight.shadow.camera.top = 10
  directionalLight.shadow.camera.bottom = -10
  scene.add(directionalLight)

  const floorGeometry = new THREE.PlaneGeometry(CONTAINER_WIDTH, CONTAINER_DEPTH)
  const floorMaterial = new THREE.MeshPhongMaterial({
    color: 0x4a4a6a,
    side: THREE.DoubleSide,
  })
  const floor = new THREE.Mesh(floorGeometry, floorMaterial)
  floor.rotation.x = -Math.PI / 2
  floor.position.y = 0
  floor.receiveShadow = true
  scene.add(floor)

  const wallMaterial = new THREE.MeshPhongMaterial({
    color: 0x88ccff,
    transparent: true,
    opacity: 0.15,
    side: THREE.DoubleSide,
  })

  const backWall = new THREE.Mesh(
    new THREE.PlaneGeometry(CONTAINER_WIDTH, CONTAINER_HEIGHT),
    wallMaterial
  )
  backWall.position.set(0, CONTAINER_HEIGHT / 2, -CONTAINER_DEPTH / 2)
  backWall.receiveShadow = true
  scene.add(backWall)

  const frontWall = new THREE.Mesh(
    new THREE.PlaneGeometry(CONTAINER_WIDTH, CONTAINER_HEIGHT),
    wallMaterial
  )
  frontWall.position.set(0, CONTAINER_HEIGHT / 2, CONTAINER_DEPTH / 2)
  scene.add(frontWall)

  const leftWall = new THREE.Mesh(
    new THREE.PlaneGeometry(CONTAINER_DEPTH, CONTAINER_HEIGHT),
    wallMaterial
  )
  leftWall.position.set(-CONTAINER_WIDTH / 2, CONTAINER_HEIGHT / 2, 0)
  leftWall.rotation.y = Math.PI / 2
  leftWall.receiveShadow = true
  scene.add(leftWall)

  const rightWall = new THREE.Mesh(
    new THREE.PlaneGeometry(CONTAINER_DEPTH, CONTAINER_HEIGHT),
    wallMaterial
  )
  rightWall.position.set(CONTAINER_WIDTH / 2, CONTAINER_HEIGHT / 2, 0)
  rightWall.rotation.y = -Math.PI / 2
  rightWall.receiveShadow = true
  scene.add(rightWall)

  const edgeMaterial = new THREE.LineBasicMaterial({ color: 0x88ccff, transparent: true, opacity: 0.5 })
  const edges = [
    [[-1, -1], [-1, 1]],
    [[1, -1], [1, 1]],
    [[-1, 1], [1, 1]],
    [[-1, -1], [1, -1]],
  ]

  for (const [[x1, z1], [x2, z2]] of edges) {
    const points = [
      new THREE.Vector3(x1 * CONTAINER_WIDTH / 2, 0, z1 * CONTAINER_DEPTH / 2),
      new THREE.Vector3(x2 * CONTAINER_WIDTH / 2, CONTAINER_HEIGHT, z2 * CONTAINER_DEPTH / 2),
    ]
    const geom = new THREE.BufferGeometry().setFromPoints(points)
    scene.add(new THREE.Line(geom, edgeMaterial))
  }

  const topEdges = [
    [[-1, -1], [1, -1]],
    [[1, -1], [1, 1]],
    [[1, 1], [-1, 1]],
    [[-1, 1], [-1, -1]],
  ]
  for (const [[x1, z1], [x2, z2]] of topEdges) {
    const points = [
      new THREE.Vector3(x1 * CONTAINER_WIDTH / 2, CONTAINER_HEIGHT, z1 * CONTAINER_DEPTH / 2),
      new THREE.Vector3(x2 * CONTAINER_WIDTH / 2, CONTAINER_HEIGHT, z2 * CONTAINER_DEPTH / 2),
    ]
    const geom = new THREE.BufferGeometry().setFromPoints(points)
    scene.add(new THREE.Line(geom, edgeMaterial))
  }

  const bottomEdges = [
    [[-1, -1], [1, -1]],
    [[1, -1], [1, 1]],
    [[1, 1], [-1, 1]],
    [[-1, 1], [-1, -1]],
  ]
  for (const [[x1, z1], [x2, z2]] of bottomEdges) {
    const points = [
      new THREE.Vector3(x1 * CONTAINER_WIDTH / 2, 0, z1 * CONTAINER_DEPTH / 2),
      new THREE.Vector3(x2 * CONTAINER_WIDTH / 2, 0, z2 * CONTAINER_DEPTH / 2),
    ]
    const geom = new THREE.BufferGeometry().setFromPoints(points)
    scene.add(new THREE.Line(geom, edgeMaterial))
  }

  return { scene, camera, renderer, directionalLight }
}

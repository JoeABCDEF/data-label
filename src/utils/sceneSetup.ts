import * as THREE from 'three'

export function initScene(canvas: HTMLCanvasElement) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x1a1a2e)

  const parent = canvas.parentElement
  const width = parent ? parent.clientWidth : window.innerWidth
  const height = parent ? parent.clientHeight : window.innerHeight

  const camera = new THREE.PerspectiveCamera(
    60,
    width / height,
    0.1,
    1000
  )
  camera.position.set(8, 12, 10)
  camera.lookAt(0, 0, 0)

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true
  })
  renderer.setSize(width, height)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.4)
  scene.add(ambientLight)

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
  directionalLight.position.set(10, 15, 10)
  directionalLight.castShadow = true
  directionalLight.shadow.mapSize.width = 2048
  directionalLight.shadow.mapSize.height = 2048
  directionalLight.shadow.camera.near = 0.5
  directionalLight.shadow.camera.far = 50
  directionalLight.shadow.camera.left = -15
  directionalLight.shadow.camera.right = 15
  directionalLight.shadow.camera.top = 15
  directionalLight.shadow.camera.bottom = -15
  scene.add(directionalLight)

  const containerWidth = 8
  const containerHeight = 6
  const containerDepth = 6

  const floorGeometry = new THREE.PlaneGeometry(containerWidth, containerDepth)
  const floorMaterial = new THREE.MeshPhongMaterial({
    color: 0x2d3436,
    shininess: 30
  })
  const floor = new THREE.Mesh(floorGeometry, floorMaterial)
  floor.rotation.x = -Math.PI / 2
  floor.position.y = 0
  floor.receiveShadow = true
  scene.add(floor)

  const wallMaterial = new THREE.MeshPhongMaterial({
    color: 0x74b9ff,
    transparent: true,
    opacity: 0.15,
    side: THREE.DoubleSide
  })

  const halfW = containerWidth / 2
  const halfD = containerDepth / 2
  const wallH = containerHeight

  const leftWall = new THREE.Mesh(
    new THREE.PlaneGeometry(wallH, containerDepth),
    wallMaterial
  )
  leftWall.rotation.y = Math.PI / 2
  leftWall.position.set(-halfW, wallH / 2, 0)
  scene.add(leftWall)

  const rightWall = new THREE.Mesh(
    new THREE.PlaneGeometry(wallH, containerDepth),
    wallMaterial
  )
  rightWall.rotation.y = -Math.PI / 2
  rightWall.position.set(halfW, wallH / 2, 0)
  scene.add(rightWall)

  const backWall = new THREE.Mesh(
    new THREE.PlaneGeometry(containerWidth, wallH),
    wallMaterial
  )
  backWall.position.set(0, wallH / 2, -halfD)
  scene.add(backWall)

  const frontWall = new THREE.Mesh(
    new THREE.PlaneGeometry(containerWidth, wallH),
    wallMaterial
  )
  frontWall.rotation.y = Math.PI
  frontWall.position.set(0, wallH / 2, halfD)
  scene.add(frontWall)

  return {
    scene,
    camera,
    renderer,
    directionalLight
  }
}

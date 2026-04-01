import { useEffect, useRef, useCallback } from 'react'
import * as THREE from 'three'
import { PLANETS, SUN_DATA, type PlanetData } from '../constants/planets'

interface UseSolarSystemOptions {
  canvasRef: React.RefObject<HTMLCanvasElement | null>
  onPlanetHover: (planet: PlanetData | null, position: { x: number; y: number }) => void
  onPlanetClick: (planet: PlanetData) => void
  speedMultiplier: number
  isPaused: boolean
}

export function useSolarSystem(options: UseSolarSystemOptions) {
  const { canvasRef, onPlanetHover, onPlanetClick, speedMultiplier, isPaused } = options
  
  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const planetsRef = useRef<Map<string, { mesh: THREE.Mesh; data: PlanetData; angle: number }>>(new Map())
  const sunRef = useRef<THREE.Mesh | null>(null)
  const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster())
  const mouseRef = useRef<THREE.Vector2>(new THREE.Vector2())
  const isDraggingRef = useRef(false)
  const isPanningRef = useRef(false)
  const previousMouseRef = useRef({ x: 0, y: 0 })
  const cameraAngleRef = useRef({ theta: 0, phi: Math.PI / 3 })
  const cameraDistanceRef = useRef(300)
  const cameraTargetRef = useRef(new THREE.Vector3(0, 0, 0))
  const followPlanetRef = useRef<string | null>(null)
  const animationIdRef = useRef<number>(0)
  const highlightedPlanetRef = useRef<string | null>(null)

  const createStarField = useCallback((scene: THREE.Scene) => {
    const geometry = new THREE.BufferGeometry()
    const vertices: number[] = []
    const colors: number[] = []

    for (let i = 0; i < 10000; i++) {
      const x = (Math.random() - 0.5) * 4000
      const y = (Math.random() - 0.5) * 4000
      const z = (Math.random() - 0.5) * 4000
      vertices.push(x, y, z)

      const brightness = 0.5 + Math.random() * 0.5
      colors.push(brightness, brightness * 0.95, brightness * 1.1)
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))

    const material = new THREE.PointsMaterial({
      size: 0.8,
      vertexColors: true,
      transparent: true,
      opacity: 0.9
    })

    const stars = new THREE.Points(geometry, material)
    scene.add(stars)
  }, [])

  const createSun = useCallback((scene: THREE.Scene) => {
    const geometry = new THREE.SphereGeometry(SUN_DATA.radiusScale, 64, 64)
    
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 256
    const ctx = canvas.getContext('2d')!
    
    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
    gradient.addColorStop(0, '#ffffff')
    gradient.addColorStop(0.2, '#ffee88')
    gradient.addColorStop(0.5, '#ffdd55')
    gradient.addColorStop(0.8, '#ffaa33')
    gradient.addColorStop(1, '#ff7700')
    
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 256, 256)
    
    for (let i = 0; i < 50; i++) {
      const x = Math.random() * 256
      const y = Math.random() * 256
      const size = Math.random() * 15 + 5
      ctx.beginPath()
      ctx.arc(x, y, size, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(255, 150, 50, ${Math.random() * 0.3})`
      ctx.fill()
    }

    const texture = new THREE.CanvasTexture(canvas)
    
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      color: 0xffdd55
    })

    const sun = new THREE.Mesh(geometry, material)
    scene.add(sun)

    const glowGeometry = new THREE.SphereGeometry(SUN_DATA.radiusScale * 1.5, 32, 32)
    const glowMaterial = new THREE.ShaderMaterial({
      uniforms: {
        c: { value: 0.1 },
        p: { value: 4.5 },
        glowColor: { value: new THREE.Color(0xffaa00) },
        viewVector: { value: new THREE.Vector3(0, 0, 1) }
      },
      vertexShader: `
        uniform vec3 viewVector;
        varying float intensity;
        void main() {
          vec3 vNormal = normalize(normalMatrix * normal);
          vec3 vNormel = normalize(normalMatrix * viewVector);
          intensity = pow(0.7 - dot(vNormal, vNormel), 2.0);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 glowColor;
        varying float intensity;
        void main() {
          vec3 glow = glowColor * intensity;
          gl_FragColor = vec4(glow, intensity * 0.8);
        }
      `,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true
    })

    const sunGlow = new THREE.Mesh(glowGeometry, glowMaterial)
    scene.add(sunGlow)

    const pointLight = new THREE.PointLight(0xffffff, 15, 0)
    pointLight.position.set(0, 0, 0)
    pointLight.decay = 0.5
    scene.add(pointLight)

    const ambientLight = new THREE.AmbientLight(0x333344, 0.3)
    scene.add(ambientLight)

    sunRef.current = sun
  }, [])

  const createOrbit = useCallback((scene: THREE.Scene, distance: number) => {
    const points: THREE.Vector3[] = []
    const segments = 128

    for (let i = 0; i <= segments; i++) {
      const angle = (i / segments) * Math.PI * 2
      points.push(new THREE.Vector3(
        Math.cos(angle) * distance,
        0,
        Math.sin(angle) * distance
      ))
    }

    const geometry = new THREE.BufferGeometry().setFromPoints(points)
    const material = new THREE.LineBasicMaterial({
      color: 0x4466aa,
      transparent: true,
      opacity: 0.3
    })

    const line = new THREE.Line(geometry, material)
    scene.add(line)
  }, [])

  const createPlanet = useCallback((scene: THREE.Scene, planetData: PlanetData) => {
    const geometry = new THREE.SphereGeometry(planetData.radiusScale, 32, 32)
    
    const canvas = document.createElement('canvas')
    canvas.width = 128
    canvas.height = 128
    const ctx = canvas.getContext('2d')!
    
    ctx.fillStyle = planetData.color
    ctx.fillRect(0, 0, 128, 128)
    
    for (let i = 0; i < 100; i++) {
      const x = Math.random() * 128
      const y = Math.random() * 128
      const size = Math.random() * 10 + 2
      ctx.beginPath()
      ctx.arc(x, y, size, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(0, 0, 0, ${Math.random() * 0.2})`
      ctx.fill()
    }
    
    for (let i = 0; i < 20; i++) {
      const y = Math.random() * 128
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(128, y + (Math.random() - 0.5) * 20)
      ctx.strokeStyle = `rgba(255, 255, 255, ${Math.random() * 0.1})`
      ctx.lineWidth = Math.random() * 3 + 1
      ctx.stroke()
    }

    const texture = new THREE.CanvasTexture(canvas)
    
    const material = new THREE.MeshPhongMaterial({
      map: texture,
      shininess: 5,
      specular: 0x111111,
      emissive: 0x000000,
      emissiveIntensity: 0
    })

    const planet = new THREE.Mesh(geometry, material)

    const angle = Math.random() * Math.PI * 2
    planet.position.x = Math.cos(angle) * planetData.distanceScale
    planet.position.z = Math.sin(angle) * planetData.distanceScale

    scene.add(planet)

    if (planetData.id === 'saturn') {
      const ringGeometry = new THREE.RingGeometry(
        planetData.radiusScale * 1.4,
        planetData.radiusScale * 2.2,
        64
      )
      const ringMaterial = new THREE.MeshBasicMaterial({
        color: 0xd4b87a,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.7
      })
      const ring = new THREE.Mesh(ringGeometry, ringMaterial)
      ring.rotation.x = Math.PI / 2.5
      planet.add(ring)
    }

    planetsRef.current.set(planetData.id, {
      mesh: planet,
      data: planetData,
      angle
    })
  }, [])

  const updateCameraPosition = useCallback(() => {
    if (!cameraRef.current) return

    const { theta, phi } = cameraAngleRef.current
    const distance = cameraDistanceRef.current
    const target = cameraTargetRef.current

    cameraRef.current.position.x = target.x + distance * Math.sin(phi) * Math.cos(theta)
    cameraRef.current.position.y = target.y + distance * Math.cos(phi)
    cameraRef.current.position.z = target.z + distance * Math.sin(phi) * Math.sin(theta)
    cameraRef.current.lookAt(target)
  }, [])

  const focusOnPlanet = useCallback((planetId: string) => {
    const planet = planetsRef.current.get(planetId)
    if (planet) {
      cameraTargetRef.current.copy(planet.mesh.position)
      cameraDistanceRef.current = planet.data.radiusScale * 15
      followPlanetRef.current = planetId
    }
  }, [])

  const resetView = useCallback(() => {
    cameraTargetRef.current.set(0, 0, 0)
    cameraDistanceRef.current = 300
    followPlanetRef.current = null
  }, [])

  const setFollowPlanet = useCallback((planetId: string | null) => {
    followPlanetRef.current = planetId
    if (planetId) {
      const planet = planetsRef.current.get(planetId)
      if (planet) {
        cameraTargetRef.current.copy(planet.mesh.position)
      }
    }
  }, [])

  useEffect(() => {
    if (!canvasRef.current) return

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x0a0a1a)
    sceneRef.current = scene

    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      5000
    )
    cameraRef.current = camera

    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true
    })
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    rendererRef.current = renderer

    createStarField(scene)
    createSun(scene)

    PLANETS.forEach(planet => {
      createOrbit(scene, planet.distanceScale)
      createPlanet(scene, planet)
    })

    updateCameraPosition()

    const handleResize = () => {
      if (!cameraRef.current || !rendererRef.current) return
      cameraRef.current.aspect = window.innerWidth / window.innerHeight
      cameraRef.current.updateProjectionMatrix()
      rendererRef.current.setSize(window.innerWidth, window.innerHeight)
    }

    const handleMouseDown = (e: MouseEvent) => {
      if (e.button === 0) isDraggingRef.current = true
      if (e.button === 2) isPanningRef.current = true
      previousMouseRef.current = { x: e.clientX, y: e.clientY }
    }

    const handleMouseUp = () => {
      isDraggingRef.current = false
      isPanningRef.current = false
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (isDraggingRef.current) {
        const deltaX = e.clientX - previousMouseRef.current.x
        const deltaY = e.clientY - previousMouseRef.current.y
        cameraAngleRef.current.theta += deltaX * 0.005
        cameraAngleRef.current.phi = Math.max(0.1, Math.min(Math.PI - 0.1, cameraAngleRef.current.phi + deltaY * 0.005))
        followPlanetRef.current = null
      }

      if (isPanningRef.current) {
        const deltaX = e.clientX - previousMouseRef.current.x
        const deltaY = e.clientY - previousMouseRef.current.y
        cameraTargetRef.current.x -= deltaX * 0.1
        cameraTargetRef.current.y += deltaY * 0.1
        followPlanetRef.current = null
      }

      previousMouseRef.current = { x: e.clientX, y: e.clientY }

      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1
      mouseRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1

      if (!cameraRef.current) return

      raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current)
      const meshes = Array.from(planetsRef.current.values()).map(p => p.mesh)
      const intersects = raycasterRef.current.intersectObjects(meshes)

      if (intersects.length > 0) {
        const intersectedMesh = intersects[0].object as THREE.Mesh
        const planetEntry = Array.from(planetsRef.current.entries()).find(
          ([_, p]) => p.mesh === intersectedMesh
        )

        if (planetEntry) {
          const [planetId, planet] = planetEntry
          
          if (highlightedPlanetRef.current && highlightedPlanetRef.current !== planetId) {
            const prevPlanet = planetsRef.current.get(highlightedPlanetRef.current)
            if (prevPlanet) {
              (prevPlanet.mesh.material as THREE.MeshPhongMaterial).emissive.setHex(0x000000)
            }
          }

          (planet.mesh.material as THREE.MeshPhongMaterial).emissive.setHex(0x333366)
          highlightedPlanetRef.current = planetId
          
          onPlanetHover(planet.data, { x: e.clientX, y: e.clientY })
        }
      } else {
        if (highlightedPlanetRef.current) {
          const prevPlanet = planetsRef.current.get(highlightedPlanetRef.current)
          if (prevPlanet) {
            (prevPlanet.mesh.material as THREE.MeshPhongMaterial).emissive.setHex(0x000000)
          }
          highlightedPlanetRef.current = null
        }
        onPlanetHover(null, { x: 0, y: 0 })
      }

      updateCameraPosition()
    }

    const handleClick = (e: MouseEvent) => {
      if (isDraggingRef.current || isPanningRef.current) return

      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1
      mouseRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1

      if (!cameraRef.current) return

      raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current)
      const meshes = Array.from(planetsRef.current.values()).map(p => p.mesh)
      const intersects = raycasterRef.current.intersectObjects(meshes)

      if (intersects.length > 0) {
        const intersectedMesh = intersects[0].object as THREE.Mesh
        const planetEntry = Array.from(planetsRef.current.entries()).find(
          ([_, p]) => p.mesh === intersectedMesh
        )

        if (planetEntry) {
          onPlanetClick(planetEntry[1].data)
        }
      }
    }

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault()
      cameraDistanceRef.current = Math.max(30, Math.min(800, cameraDistanceRef.current + e.deltaY * 0.3))
      followPlanetRef.current = null
      updateCameraPosition()
    }

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault()
    }

    window.addEventListener('resize', handleResize)
    window.addEventListener('mousedown', handleMouseDown)
    window.addEventListener('mouseup', handleMouseUp)
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('click', handleClick)
    window.addEventListener('wheel', handleWheel, { passive: false })
    window.addEventListener('contextmenu', handleContextMenu)

    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate)

      if (!isPaused) {
        planetsRef.current.forEach((planet, id) => {
          planet.angle += planet.data.orbitalSpeed * speedMultiplier * 0.0002
          planet.mesh.position.x = Math.cos(planet.angle) * planet.data.distanceScale
          planet.mesh.position.z = Math.sin(planet.angle) * planet.data.distanceScale
          planet.mesh.rotation.y += 0.002

          if (followPlanetRef.current === id) {
            cameraTargetRef.current.copy(planet.mesh.position)
          }
        })
      }

      if (sunRef.current) {
        sunRef.current.rotation.y += 0.0005
      }

      updateCameraPosition()
      renderer.render(scene, camera)
    }

    animate()

    return () => {
      cancelAnimationFrame(animationIdRef.current)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('mousedown', handleMouseDown)
      window.removeEventListener('mouseup', handleMouseUp)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('click', handleClick)
      window.removeEventListener('wheel', handleWheel)
      window.removeEventListener('contextmenu', handleContextMenu)
      renderer.dispose()
    }
  }, [canvasRef, onPlanetHover, onPlanetClick, speedMultiplier, isPaused, createStarField, createSun, createOrbit, createPlanet, updateCameraPosition])

  return {
    focusOnPlanet,
    resetView,
    setFollowPlanet
  }
}

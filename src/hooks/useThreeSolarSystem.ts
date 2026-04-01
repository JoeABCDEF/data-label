import { useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';
import { PLANETS_DATA, SUN_DATA } from '../constants/planets';
import type { PlanetData } from '../types';

interface PlanetMesh {
  mesh: THREE.Mesh;
  data: PlanetData;
  group: THREE.Group;
}

interface UseSolarSystemOptions {
  onPlanetHover: (planet: PlanetData | null) => void;
  onPlanetClick: (planet: PlanetData | null) => void;
  speedMultiplier: number;
  isPaused: boolean;
  followedPlanetId: string | null;
}

export function useThreeSolarSystem(options: UseSolarSystemOptions) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const planetsRef = useRef<PlanetMesh[]>([]);
  const sunRef = useRef<THREE.Mesh | null>(null);
  const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster());
  const mouseRef = useRef<THREE.Vector2>(new THREE.Vector2());
  const isDraggingRef = useRef(false);
  const isPanningRef = useRef(false);
  const previousMouseRef = useRef({ x: 0, y: 0 });
  const cameraAngleRef = useRef({ theta: Math.PI / 4, phi: Math.PI / 3 });
  const cameraDistanceRef = useRef(400);
  const panOffsetRef = useRef({ x: 0, y: 0 });
  const animationIdRef = useRef<number>(0);
  const timeRef = useRef(0);

  const createProceduralTexture = useCallback((color: number, seed: number) => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    const baseColor = new THREE.Color(color);
    
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 512; x++) {
        const noise = Math.sin(x * 0.05 + seed) * Math.cos(y * 0.08 + seed) * 0.3 +
                      Math.sin(x * 0.02 - y * 0.01) * 0.2;
        const r = Math.min(255, Math.floor(baseColor.r * 255 * (1 + noise)));
        const g = Math.min(255, Math.floor(baseColor.g * 255 * (1 + noise * 0.8)));
        const b = Math.min(255, Math.floor(baseColor.b * 255 * (1 + noise * 0.6)));
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return new THREE.CanvasTexture(canvas);
  }, []);

  const createSun = useCallback((scene: THREE.Scene) => {
    const geometry = new THREE.SphereGeometry(SUN_DATA.scale, 64, 64);
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 512; x++) {
        const noise = Math.sin(x * 0.1 + y * 0.05) * 0.2 + Math.sin(x * 0.2) * 0.1;
        const intensity = 0.8 + noise + Math.random() * 0.1;
        const r = Math.min(255, Math.floor(255 * intensity));
        const g = Math.min(255, Math.floor(200 * intensity));
        const b = Math.floor(50 * intensity);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      color: 0xffff00,
    });
    
    const sun = new THREE.Mesh(geometry, material);
    scene.add(sun);
    sunRef.current = sun;

    const glowGeometry = new THREE.SphereGeometry(SUN_DATA.scale * 1.5, 32, 32);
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
    });
    
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    scene.add(glow);

    const pointLight = new THREE.PointLight(0xffffff, 2, 1000);
    pointLight.position.set(0, 0, 0);
    scene.add(pointLight);

    const ambientLight = new THREE.AmbientLight(0x333344, 0.4);
    scene.add(ambientLight);
  }, []);

  const createOrbit = useCallback((scene: THREE.Scene, radius: number) => {
    const points: THREE.Vector3[] = [];
    for (let i = 0; i <= 128; i++) {
      const angle = (i / 128) * Math.PI * 2;
      points.push(new THREE.Vector3(
        Math.cos(angle) * radius,
        0,
        Math.sin(angle) * radius
      ));
    }
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({ 
      color: 0x4488ff, 
      transparent: true, 
      opacity: 0.3 
    });
    const line = new THREE.Line(geometry, material);
    scene.add(line);
  }, []);

  const createPlanets = useCallback((scene: THREE.Scene) => {
    PLANETS_DATA.forEach((planetData, index) => {
      const group = new THREE.Group();
      
      const geometry = new THREE.SphereGeometry(planetData.scale, 32, 32);
      const texture = createProceduralTexture(planetData.color, index * 10);
      const material = new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.8,
        metalness: 0.2,
      });
      
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.x = planetData.orbitScale;
      group.add(mesh);

      if (planetData.hasRings && planetData.id === 'saturn') {
        const ringGeometry = new THREE.RingGeometry(planetData.scale * 1.4, planetData.scale * 2.2, 64);
        const ringMaterial = new THREE.MeshBasicMaterial({
          color: 0xc4a661,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.7,
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.rotation.x = Math.PI / 2.5;
        ring.position.x = planetData.orbitScale;
        group.add(ring);
      }

      scene.add(group);
      createOrbit(scene, planetData.orbitScale);
      
      planetsRef.current.push({ mesh, data: planetData, group });
    });
  }, [createProceduralTexture, createOrbit]);

  const createStarfield = useCallback((scene: THREE.Scene) => {
    const geometry = new THREE.BufferGeometry();
    const vertices: number[] = [];
    const colors: number[] = [];
    
    for (let i = 0; i < 10000; i++) {
      const x = (Math.random() - 0.5) * 2000;
      const y = (Math.random() - 0.5) * 2000;
      const z = (Math.random() - 0.5) * 2000;
      vertices.push(x, y, z);
      
      const color = new THREE.Color();
      color.setHSL(0.55 + Math.random() * 0.2, 0.5 + Math.random() * 0.5, 0.6 + Math.random() * 0.4);
      colors.push(color.r, color.g, color.b);
    }
    
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    
    const material = new THREE.PointsMaterial({
      size: 1,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
    });
    
    const starField = new THREE.Points(geometry, material);
    scene.add(starField);
  }, []);

  const updateCameraPosition = useCallback(() => {
    if (!cameraRef.current) return;
    
    const camera = cameraRef.current;
    let targetX = 0;
    let targetZ = 0;

    if (options.followedPlanetId) {
      const followed = planetsRef.current.find(p => p.data.id === options.followedPlanetId);
      if (followed) {
        targetX = followed.group.position.x;
        targetZ = followed.group.position.z;
      }
    }

    const { theta, phi } = cameraAngleRef.current;
    const distance = cameraDistanceRef.current;
    
    camera.position.x = targetX + distance * Math.sin(phi) * Math.cos(theta) + panOffsetRef.current.x;
    camera.position.y = distance * Math.cos(phi) + panOffsetRef.current.y;
    camera.position.z = targetZ + distance * Math.sin(phi) * Math.sin(theta);
    
    camera.lookAt(targetX, 0, targetZ);
  }, [options.followedPlanetId]);

  const handleMouseMove = useCallback((event: MouseEvent) => {
    if (!containerRef.current || !cameraRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouseRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    if (isDraggingRef.current && !isPanningRef.current) {
      const deltaX = event.clientX - previousMouseRef.current.x;
      const deltaY = event.clientY - previousMouseRef.current.y;
      
      cameraAngleRef.current.theta -= deltaX * 0.005;
      cameraAngleRef.current.phi = Math.max(0.1, Math.min(Math.PI - 0.1, 
        cameraAngleRef.current.phi + deltaY * 0.005));
      
      updateCameraPosition();
    }

    if (isPanningRef.current) {
      const deltaX = event.clientX - previousMouseRef.current.x;
      const deltaY = event.clientY - previousMouseRef.current.y;
      
      panOffsetRef.current.x -= deltaX * 0.5;
      panOffsetRef.current.y += deltaY * 0.5;
      
      updateCameraPosition();
    }

    previousMouseRef.current = { x: event.clientX, y: event.clientY };

    raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current);
    const intersects = raycasterRef.current.intersectObjects(
      planetsRef.current.map(p => p.mesh)
    );

    if (intersects.length > 0) {
      const planetMesh = planetsRef.current.find(p => p.mesh === intersects[0].object);
      if (planetMesh) {
        document.body.style.cursor = 'pointer';
        options.onPlanetHover(planetMesh.data);
      }
    } else {
      document.body.style.cursor = isDraggingRef.current ? 'grabbing' : 'default';
      options.onPlanetHover(null);
    }
  }, [options, updateCameraPosition]);

  const handleMouseDown = useCallback((event: MouseEvent) => {
    if (event.button === 0) {
      isDraggingRef.current = true;
      document.body.style.cursor = 'grabbing';
    } else if (event.button === 2) {
      isPanningRef.current = true;
    }
    previousMouseRef.current = { x: event.clientX, y: event.clientY };
  }, []);

  const handleMouseUp = useCallback((event: MouseEvent) => {
    if (event.button === 0) {
      isDraggingRef.current = false;
      document.body.style.cursor = 'default';
      
      raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current!);
      const intersects = raycasterRef.current.intersectObjects(
        planetsRef.current.map(p => p.mesh)
      );

      if (intersects.length > 0) {
        const planetMesh = planetsRef.current.find(p => p.mesh === intersects[0].object);
        if (planetMesh) {
          options.onPlanetClick(planetMesh.data);
        }
      }
    } else if (event.button === 2) {
      isPanningRef.current = false;
    }
  }, [options]);

  const handleWheel = useCallback((event: WheelEvent) => {
    event.preventDefault();
    cameraDistanceRef.current = Math.max(30, Math.min(800, 
      cameraDistanceRef.current + event.deltaY * 0.5));
    updateCameraPosition();
  }, [updateCameraPosition]);

  const handleContextMenu = useCallback((event: MouseEvent) => {
    event.preventDefault();
  }, []);

  const focusOnPlanet = useCallback((planetId: string | null) => {
    if (!planetId) {
      cameraDistanceRef.current = 400;
      panOffsetRef.current = { x: 0, y: 0 };
      updateCameraPosition();
      return;
    }

    const planet = planetsRef.current.find(p => p.data.id === planetId);
    if (planet) {
      cameraDistanceRef.current = Math.max(30, planet.data.scale * 8);
      updateCameraPosition();
    }
  }, [updateCameraPosition]);

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a1a);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      3000
    );
    cameraRef.current = camera;
    updateCameraPosition();

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    createSun(scene);
    createPlanets(scene);
    createStarfield(scene);

    containerRef.current.addEventListener('mousemove', handleMouseMove);
    containerRef.current.addEventListener('mousedown', handleMouseDown);
    containerRef.current.addEventListener('mouseup', handleMouseUp);
    containerRef.current.addEventListener('mouseleave', () => {
      isDraggingRef.current = false;
      isPanningRef.current = false;
    });
    containerRef.current.addEventListener('wheel', handleWheel, { passive: false });
    containerRef.current.addEventListener('contextmenu', handleContextMenu);

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate);
      
      if (!options.isPaused) {
        timeRef.current += 0.016 * options.speedMultiplier;
      }

      planetsRef.current.forEach((planet) => {
        const angle = timeRef.current * planet.data.orbitSpeed * 0.3;
        planet.group.position.x = Math.cos(angle) * planet.data.orbitScale;
        planet.group.position.z = Math.sin(angle) * planet.data.orbitScale;
        planet.mesh.rotation.y += 0.01 * options.speedMultiplier;
      });

      if (sunRef.current) {
        sunRef.current.rotation.y += 0.002;
      }

      if (options.followedPlanetId) {
        updateCameraPosition();
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationIdRef.current);
      window.removeEventListener('resize', handleResize);
      containerRef.current?.removeEventListener('mousemove', handleMouseMove);
      containerRef.current?.removeEventListener('mousedown', handleMouseDown);
      containerRef.current?.removeEventListener('mouseup', handleMouseUp);
      containerRef.current?.removeEventListener('wheel', handleWheel);
      containerRef.current?.removeEventListener('contextmenu', handleContextMenu);
      renderer.dispose();
      containerRef.current?.removeChild(renderer.domElement);
    };
  }, [createSun, createPlanets, createStarfield, handleMouseMove, handleMouseDown, 
      handleMouseUp, handleWheel, handleContextMenu, options, updateCameraPosition]);

  return { containerRef, focusOnPlanet };
}

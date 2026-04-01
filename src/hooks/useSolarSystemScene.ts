import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { PlanetData } from '../types';
import { PLANETS } from '../constants/planets';

interface UseSolarSystemSceneReturn {
  containerRef: React.MutableRefObject<HTMLDivElement | null>;
  scene: THREE.Scene | null;
  camera: THREE.PerspectiveCamera | null;
  renderer: THREE.WebGLRenderer | null;
  controls: OrbitControls | null;
  planetMeshes: Map<string, THREE.Mesh>;
  planetGroups: Map<string, THREE.Group>;
  orbitLines: Map<string, THREE.Line>;
}

export const useSolarSystemScene = (): UseSolarSystemSceneReturn => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const planetMeshesRef = useRef<Map<string, THREE.Mesh>>(new Map());
  const planetGroupsRef = useRef<Map<string, THREE.Group>>(new Map());
  const orbitLinesRef = useRef<Map<string, THREE.Line>>(new Map());

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050a14);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      2000
    );
    camera.position.set(0, 80, 120);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 10;
    controls.maxDistance = 500;
    controlsRef.current = controls;

    const ambientLight = new THREE.AmbientLight(0x333344, 0.5);
    scene.add(ambientLight);

    const sunLight = new THREE.PointLight(0xffdd44, 2, 500);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    createStarfield(scene);

    PLANETS.forEach((planet) => {
      if (planet.id === 'sun') {
        createSun(scene, planet);
      } else {
        createPlanet(scene, planet);
      }
    });

    const handleResize = () => {
      if (!cameraRef.current || !rendererRef.current) return;
      cameraRef.current.aspect = window.innerWidth / window.innerHeight;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      containerRef.current?.removeChild(renderer.domElement);
    };
  }, []);

  const createStarfield = (scene: THREE.Scene) => {
    const starsGeometry = new THREE.BufferGeometry();
    const starsMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.5,
      transparent: true,
      opacity: 0.8,
    });

    const starsVertices: number[] = [];
    for (let i = 0; i < 10000; i++) {
      const x = (Math.random() - 0.5) * 2000;
      const y = (Math.random() - 0.5) * 2000;
      const z = (Math.random() - 0.5) * 2000;
      starsVertices.push(x, y, z);
    }
    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
    const starField = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(starField);
  };

  const createSun = (scene: THREE.Scene, planet: PlanetData) => {
    const geometry = new THREE.SphereGeometry(planet.radiusRelative, 64, 64);
    
    const sunMaterial = new THREE.MeshBasicMaterial({
      color: planet.color,
    });
    const sunMesh = new THREE.Mesh(geometry, sunMaterial);
    scene.add(sunMesh);
    planetMeshesRef.current.set(planet.id, sunMesh);

    const glowGeometry = new THREE.SphereGeometry(planet.radiusRelative * 1.2, 32, 32);
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: 0xffaa00,
      transparent: true,
      opacity: 0.3,
      side: THREE.BackSide,
    });
    const glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
    scene.add(glowMesh);
  };

  const createPlanet = (scene: THREE.Scene, planet: PlanetData) => {
    const orbitGroup = new THREE.Group();
    scene.add(orbitGroup);
    planetGroupsRef.current.set(planet.id, orbitGroup);

    const orbitGeometry = new THREE.RingGeometry(
      planet.distanceRelative - 0.1,
      planet.distanceRelative + 0.1,
      128
    );
    const orbitMaterial = new THREE.MeshBasicMaterial({
      color: 0x4dd0e1,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide,
    });
    const orbitMesh = new THREE.Mesh(orbitGeometry, orbitMaterial);
    orbitMesh.rotation.x = -Math.PI / 2;
    orbitGroup.add(orbitMesh);

    const geometry = new THREE.SphereGeometry(planet.radiusRelative, 32, 32);
    const material = new THREE.MeshPhongMaterial({
      color: planet.color,
      shininess: 30,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.x = planet.distanceRelative;
    orbitGroup.add(mesh);
    planetMeshesRef.current.set(planet.id, mesh);

    if (planet.id === 'saturn') {
      createSaturnRings(mesh, planet);
    }
  };

  const createSaturnRings = (planetMesh: THREE.Mesh, planet: PlanetData) => {
    const ringGeometry = new THREE.RingGeometry(
      planet.radiusRelative * 1.4,
      planet.radiusRelative * 2.2,
      64
    );
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0xc9b896,
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(ringGeometry, ringMaterial);
    ringMesh.rotation.x = -Math.PI / 2.5;
    planetMesh.add(ringMesh);
  };

  return {
    containerRef,
    scene: sceneRef.current,
    camera: cameraRef.current,
    renderer: rendererRef.current,
    controls: controlsRef.current,
    planetMeshes: planetMeshesRef.current,
    planetGroups: planetGroupsRef.current,
    orbitLines: orbitLinesRef.current,
  };
};

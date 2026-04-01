import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { PlanetData } from '../types';
import { PLANETS } from '../constants/planets';

interface UseSolarSystemInteractionParams {
  camera: THREE.PerspectiveCamera | null;
  renderer: THREE.WebGLRenderer | null;
  controls: OrbitControls | null;
  planetMeshes: Map<string, THREE.Mesh>;
  onPlanetHover: (planet: PlanetData | null) => void;
  onPlanetClick: (planet: PlanetData | null) => void;
  tooltipPosition: { x: number; y: number };
  setTooltipPosition: (pos: { x: number; y: number }) => void;
}

interface UseSolarSystemInteractionReturn {
  hoveredPlanet: PlanetData | null;
  focusOnPlanet: (planet: PlanetData) => void;
}

export const useSolarSystemInteraction = ({
  camera,
  renderer,
  controls,
  planetMeshes,
  onPlanetHover,
  onPlanetClick,
  setTooltipPosition,
}: UseSolarSystemInteractionParams): UseSolarSystemInteractionReturn => {
  const [hoveredPlanet, setHoveredPlanet] = useState<PlanetData | null>(null);
  const raycasterRef = useRef(new THREE.Raycaster());
  const mouseRef = useRef(new THREE.Vector2());
  const originalScalesRef = useRef<Map<string, THREE.Vector3>>(new Map());

  useEffect(() => {
    if (!camera || !renderer || !controls) return;

    const handlePointerMove = (event: MouseEvent) => {
      if (!camera) return;

      mouseRef.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(event.clientY / window.innerHeight) * 2 + 1;

      setTooltipPosition({ x: event.clientX, y: event.clientY });

      raycasterRef.current.setFromCamera(mouseRef.current, camera);

      const meshes = Array.from(planetMeshes.values());
      const intersects = raycasterRef.current.intersectObjects(meshes);

      if (originalScalesRef.current.size === 0) {
        planetMeshes.forEach((mesh, id) => {
          originalScalesRef.current.set(id, mesh.scale.clone());
        });
      }

      planetMeshes.forEach((mesh, id) => {
        const originalScale = originalScalesRef.current.get(id);
        if (originalScale) {
          mesh.scale.lerp(originalScale, 0.1);
        }
      });

      if (intersects.length > 0) {
        const intersectedMesh = intersects[0].object as THREE.Mesh;
        const planetId = Array.from(planetMeshes.entries()).find(
          ([, mesh]) => mesh === intersectedMesh
        )?.[0];

        if (planetId) {
          const planet = PLANETS.find((p) => p.id === planetId);
          if (planet) {
            setHoveredPlanet(planet);
            onPlanetHover(planet);
            
            const originalScale = originalScalesRef.current.get(planetId);
            if (originalScale) {
              intersectedMesh.scale.lerp(originalScale.clone().multiplyScalar(1.2), 0.1);
            }
          }
        }
      } else {
        setHoveredPlanet(null);
        onPlanetHover(null);
      }
    };

    const handleClick = (event: MouseEvent) => {
      if (!camera) return;

      mouseRef.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(event.clientY / window.innerHeight) * 2 + 1;

      raycasterRef.current.setFromCamera(mouseRef.current, camera);

      const meshes = Array.from(planetMeshes.values());
      const intersects = raycasterRef.current.intersectObjects(meshes);

      if (intersects.length > 0) {
        const intersectedMesh = intersects[0].object as THREE.Mesh;
        const planetId = Array.from(planetMeshes.entries()).find(
          ([, mesh]) => mesh === intersectedMesh
        )?.[0];

        if (planetId) {
          const planet = PLANETS.find((p) => p.id === planetId);
          if (planet) {
            onPlanetClick(planet);
          }
        }
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('click', handleClick);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('click', handleClick);
    };
  }, [camera, renderer, controls, planetMeshes, onPlanetHover, onPlanetClick, setTooltipPosition]);

  const focusOnPlanet = (planet: PlanetData) => {
    if (!camera || !controls || !planetMeshes.has(planet.id)) return;

    const mesh = planetMeshes.get(planet.id);
    if (!mesh) return;

    const worldPosition = new THREE.Vector3();
    mesh.getWorldPosition(worldPosition);

    const distance = planet.radiusRelative * 10 + 20;
    const targetPosition = new THREE.Vector3(
      worldPosition.x + distance,
      worldPosition.y + distance * 0.5,
      worldPosition.z + distance
    );

    animateCamera(camera, controls, targetPosition, worldPosition);
  };

  const animateCamera = (
    camera: THREE.PerspectiveCamera,
    controls: OrbitControls,
    targetPosition: THREE.Vector3,
    lookAt: THREE.Vector3
  ) => {
    const startPosition = camera.position.clone();
    const startTarget = controls.target.clone();
    const duration = 1000;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3);

      camera.position.lerpVectors(startPosition, targetPosition, easeProgress);
      controls.target.lerpVectors(startTarget, lookAt, easeProgress);
      controls.update();

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    animate();
  };

  return {
    hoveredPlanet,
    focusOnPlanet,
  };
};

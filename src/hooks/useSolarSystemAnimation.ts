import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { PlanetData } from '../types';
import { PLANETS } from '../constants/planets';

interface UseSolarSystemAnimationParams {
  renderer: THREE.WebGLRenderer | null;
  scene: THREE.Scene | null;
  camera: THREE.PerspectiveCamera | null;
  controls: OrbitControls | null;
  planetMeshes: Map<string, THREE.Mesh>;
  planetGroups: Map<string, THREE.Group>;
  isPaused: boolean;
  speedMultiplier: number;
  followedPlanet: PlanetData | null;
}

export const useSolarSystemAnimation = ({
  renderer,
  scene,
  camera,
  controls,
  planetMeshes,
  planetGroups,
  isPaused,
  speedMultiplier,
  followedPlanet,
}: UseSolarSystemAnimationParams) => {
  const animationIdRef = useRef<number | null>(null);
  const timeRef = useRef(0);

  useEffect(() => {
    if (!renderer || !scene || !camera || !controls) return;

    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate);

      const delta = 0.016;
      if (!isPaused) {
        timeRef.current += delta * speedMultiplier;
      }

      PLANETS.forEach((planet) => {
        if (planet.id === 'sun') {
          const sunMesh = planetMeshes.get('sun');
          if (sunMesh) {
            sunMesh.rotation.y += 0.001 * speedMultiplier;
          }
        } else {
          const group = planetGroups.get(planet.id);
          const mesh = planetMeshes.get(planet.id);
          
          if (group) {
            const orbitalSpeed = (0.5 / Math.sqrt(planet.distanceRelative)) * speedMultiplier;
            group.rotation.y += orbitalSpeed * delta;
          }
          
          if (mesh) {
            mesh.rotation.y += 0.01 * speedMultiplier;
          }
        }
      });

      if (followedPlanet && followedPlanet.id !== 'sun') {
        const group = planetGroups.get(followedPlanet.id);
        const mesh = planetMeshes.get(followedPlanet.id);
        if (group && mesh) {
          const worldPosition = new THREE.Vector3();
          mesh.getWorldPosition(worldPosition);
          
          const targetPosition = new THREE.Vector3(
            worldPosition.x + followedPlanet.radiusRelative * 5,
            worldPosition.y + followedPlanet.radiusRelative * 3,
            worldPosition.z + followedPlanet.radiusRelative * 5
          );
          
          camera.position.lerp(targetPosition, 0.05);
          controls.target.lerp(worldPosition, 0.05);
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
  }, [renderer, scene, camera, controls, planetMeshes, planetGroups, isPaused, speedMultiplier, followedPlanet]);
};

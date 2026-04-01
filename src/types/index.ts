import * as THREE from 'three';

export interface PlanetData {
  id: string;
  name: string;
  nameCn: string;
  radius: number;
  mass: string;
  distanceFromSun: number;
  orbitalPeriod: number;
  rotationPeriod: number;
  averageTemp: string;
  hasRings: boolean;
  moons: number;
  color: number;
  description: string;
  orbitSpeed: number;
  scale: number;
  orbitScale: number;
}



export type CameraMode = 'free' | 'follow';

export interface SolarSystemState {
  isPaused: boolean;
  speedMultiplier: number;
  selectedPlanet: PlanetData | null;
  hoveredPlanet: PlanetData | null;
  cameraMode: CameraMode;
  followedPlanet: string | null;
}

export interface PlanetData {
  id: string;
  name: string;
  nameCN: string;
  radius: number;
  radiusRelative: number;
  mass: number;
  massRelative: number;
  distanceFromSun: number;
  distanceRelative: number;
  orbitalPeriod: number;
  rotationPeriod: number;
  avgTemperature: number;
  hasMoons: boolean;
  moonCount: number;
  color: string;
  description: string;
}

export interface SolarSystemState {
  isPaused: boolean;
  speedMultiplier: number;
  selectedPlanet: PlanetData | null;
  followedPlanet: PlanetData | null;
  hoveredPlanet: PlanetData | null;
}

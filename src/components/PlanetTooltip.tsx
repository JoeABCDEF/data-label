import type { PlanetData } from '../types';

interface PlanetTooltipProps {
  planet: PlanetData;
  position: { x: number; y: number };
}

export function PlanetTooltip({ planet, position }: PlanetTooltipProps) {
  return (
    <div
      className="fixed z-50 pointer-events-none glass-panel rounded-lg px-4 py-3 text-blue-100"
      style={{
        left: position.x + 15,
        top: position.y + 15,
        maxWidth: '280px',
      }}
    >
      <div className="flex items-center gap-2 mb-2">
        <div
          className="w-4 h-4 rounded-full"
          style={{ backgroundColor: `#${planet.color.toString(16).padStart(6, '0')}` }}
        />
        <span className="font-bold text-lg text-white">{planet.nameCn}</span>
        <span className="text-blue-300 text-sm">({planet.name})</span>
      </div>
      <div className="space-y-1 text-sm">
        <div className="flex justify-between gap-4">
          <span className="text-blue-300">半径:</span>
          <span className="text-white">{planet.radius.toLocaleString()} km</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-blue-300">质量:</span>
          <span className="text-white">{planet.mass}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-blue-300">距太阳:</span>
          <span className="text-white">{planet.distanceFromSun} 百万 km</span>
        </div>
      </div>
    </div>
  );
}

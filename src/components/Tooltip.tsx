import React from 'react';
import { PlanetData } from '../types';

interface TooltipProps {
  planet: PlanetData | null;
  position: { x: number; y: number };
}

export const Tooltip: React.FC<TooltipProps> = ({ planet, position }) => {
  if (!planet) return null;

  return (
    <div
      className="fixed pointer-events-none z-50 glass rounded-lg px-4 py-3 min-w-[200px]"
      style={{
        left: position.x + 15,
        top: position.y + 15,
        transform: 'translate(0, 0)',
      }}
    >
      <div className="flex items-center gap-2 mb-2">
        <div
          className="w-4 h-4 rounded-full"
          style={{ backgroundColor: planet.color }}
        />
        <h3 className="text-accent-cyan font-bold text-lg">{planet.nameCN}</h3>
        <span className="text-gray-400 text-sm">({planet.name})</span>
      </div>
      <div className="space-y-1 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-400">半径</span>
          <span className="text-white">{planet.radius.toLocaleString()} km</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">质量</span>
          <span className="text-white">{planet.massRelative.toFixed(3)} 地球质量</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">距太阳距离</span>
          <span className="text-white">{planet.distanceFromSun.toLocaleString()} km</span>
        </div>
      </div>
    </div>
  );
};

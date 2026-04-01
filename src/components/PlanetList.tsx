import React from 'react';
import { PlanetData } from '../types';
import { PLANETS } from '../constants/planets';

interface PlanetListProps {
  onPlanetSelect: (planet: PlanetData) => void;
  selectedPlanet: PlanetData | null;
}

export const PlanetList: React.FC<PlanetListProps> = ({
  onPlanetSelect,
  selectedPlanet,
}) => {
  return (
    <div className="fixed bottom-4 right-4 z-40 glass rounded-xl p-4 w-72">
      <h3 className="text-accent-cyan font-bold text-lg mb-3 flex items-center gap-2">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
        </svg>
        星球列表
      </h3>
      
      <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
        {PLANETS.map((planet) => (
          <button
            key={planet.id}
            onClick={() => onPlanetSelect(planet)}
            className={`w-full flex items-center gap-3 p-2 rounded-lg transition-all duration-200 text-left planet-card ${
              selectedPlanet?.id === planet.id
                ? 'bg-accent-cyan/20 border border-accent-cyan/40'
                : 'glass-light border border-transparent'
            }`}
          >
            <div
              className="w-8 h-8 rounded-full flex-shrink-0"
              style={{
                backgroundColor: planet.color,
                boxShadow: selectedPlanet?.id === planet.id ? `0 0 15px ${planet.color}` : 'none',
              }}
            />
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-white">{planet.nameCN}</div>
              <div className="text-xs text-gray-400 truncate">{planet.name}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

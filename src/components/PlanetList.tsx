import { PLANETS_DATA } from '../constants/planets';

interface PlanetListProps {
  onSelectPlanet: (planetId: string) => void;
  selectedPlanetId: string | null;
}

export function PlanetList({ onSelectPlanet, selectedPlanetId }: PlanetListProps) {
  return (
    <div className="fixed bottom-4 right-4 z-40 glass-panel rounded-xl p-4 w-64">
      <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
        🪐 快速跳转
      </h3>
      
      <div className="space-y-1">
        <button
          onClick={() => onSelectPlanet('')}
          className={`w-full px-3 py-2 rounded-lg text-left transition-all flex items-center gap-3 ${
            !selectedPlanetId
              ? 'bg-blue-500/40 text-white'
              : 'text-blue-300 hover:bg-blue-500/20'
          }`}
        >
          <div
            className="w-5 h-5 rounded-full"
            style={{ backgroundColor: '#ffdd00', boxShadow: '0 0 10px #ffdd0060' }}
          />
          <span>太阳 (总览)</span>
        </button>

        {PLANETS_DATA.map((planet) => (
          <button
            key={planet.id}
            onClick={() => onSelectPlanet(planet.id)}
            className={`w-full px-3 py-2 rounded-lg text-left transition-all flex items-center gap-3 ${
              selectedPlanetId === planet.id
                ? 'bg-blue-500/40 text-white'
                : 'text-blue-300 hover:bg-blue-500/20'
            }`}
          >
            <div
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: `#${planet.color.toString(16).padStart(6, '0')}` }}
            />
            <span className="text-sm">{planet.nameCn}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

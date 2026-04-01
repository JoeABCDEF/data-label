import type { PlanetData } from '../types';
import { SUN_DATA } from '../constants/planets';

interface DetailPanelProps {
  planet: PlanetData | null;
  onClose: () => void;
  onFollow: (planetId: string | null) => void;
  isFollowing: boolean;
}

export function DetailPanel({ planet, onClose, onFollow, isFollowing }: DetailPanelProps) {
  const displayData = planet || SUN_DATA;

  return (
    <div className={`fixed left-4 top-1/2 -translate-y-1/2 z-40 transition-all duration-300 ${planet || isFollowing ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'}`}>
      <div className="glass-panel rounded-xl p-6 w-80 max-h-[90vh] overflow-y-auto scrollbar-thin">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-full shadow-lg"
              style={{ 
                backgroundColor: `#${displayData.color.toString(16).padStart(6, '0')}`,
                boxShadow: `0 0 20px #${displayData.color.toString(16).padStart(6, '0')}40`
              }}
            />
            <div>
              <h2 className="text-xl font-bold text-white">{displayData.nameCn}</h2>
              <p className="text-blue-300 text-sm">{displayData.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-blue-300 hover:text-white transition-colors text-xl"
          >
            ✕
          </button>
        </div>

        <p className="text-blue-100 text-sm leading-relaxed mb-6">
          {displayData.description}
        </p>

        <div className="space-y-3 mb-6">
          <div className="flex justify-between py-2 border-b border-blue-500/20">
            <span className="text-blue-300">半径</span>
            <span className="text-white font-medium">{displayData.radius.toLocaleString()} km</span>
          </div>
          <div className="flex justify-between py-2 border-b border-blue-500/20">
            <span className="text-blue-300">质量</span>
            <span className="text-white font-medium">{displayData.mass}</span>
          </div>
          {planet && (
            <>
              <div className="flex justify-between py-2 border-b border-blue-500/20">
                <span className="text-blue-300">公转周期</span>
                <span className="text-white font-medium">{planet.orbitalPeriod} 地球日</span>
              </div>
              <div className="flex justify-between py-2 border-b border-blue-500/20">
                <span className="text-blue-300">自转周期</span>
                <span className="text-white font-medium">{Math.abs(planet.rotationPeriod)} 地球日</span>
              </div>
            </>
          )}
          <div className="flex justify-between py-2 border-b border-blue-500/20">
            <span className="text-blue-300">平均温度</span>
            <span className="text-white font-medium">{displayData.averageTemp}</span>
          </div>
          {planet && (
            <>
              <div className="flex justify-between py-2 border-b border-blue-500/20">
                <span className="text-blue-300">已知卫星</span>
                <span className="text-white font-medium">{planet.moons} 颗</span>
              </div>
              <div className="flex justify-between py-2 border-b border-blue-500/20">
                <span className="text-blue-300">行星环</span>
                <span className="text-white font-medium">{planet.hasRings ? '有' : '无'}</span>
              </div>
            </>
          )}
        </div>

        {planet && (
          <button
            onClick={() => onFollow(isFollowing ? null : planet.id)}
            className={`w-full py-3 rounded-lg font-medium transition-all ${
              isFollowing
                ? 'bg-red-500/30 text-red-300 border border-red-500/50 hover:bg-red-500/40'
                : 'bg-blue-500/30 text-blue-100 border border-blue-500/50 hover:bg-blue-500/40'
            }`}
          >
            {isFollowing ? '🔓 取消跟随' : '🔒 锁定跟随'}
          </button>
        )}
      </div>
    </div>
  );
}

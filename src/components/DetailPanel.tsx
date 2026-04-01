import React from 'react';
import { PlanetData } from '../types';

interface DetailPanelProps {
  planet: PlanetData | null;
  onClose: () => void;
  onFollow: (planet: PlanetData) => void;
  isFollowing: boolean;
  onStopFollowing: () => void;
}

export const DetailPanel: React.FC<DetailPanelProps> = ({
  planet,
  onClose,
  onFollow,
  isFollowing,
  onStopFollowing,
}) => {
  if (!planet) return null;

  return (
    <div className="fixed left-4 top-1/2 -translate-y-1/2 z-40 w-80 glass rounded-xl p-5 transition-all duration-300">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-full shadow-lg"
            style={{
              backgroundColor: planet.color,
              boxShadow: `0 0 20px ${planet.color}`,
            }}
          />
          <div>
            <h2 className="text-accent-cyan font-bold text-2xl">{planet.nameCN}</h2>
            <p className="text-gray-400 text-sm">{planet.name}</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="space-y-4">
        <div className="glass-light rounded-lg p-3 space-y-2">
          <h3 className="text-accent-blue font-semibold text-sm uppercase tracking-wider">基本参数</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-gray-400 block">半径</span>
              <span className="text-white font-medium">{planet.radius.toLocaleString()} km</span>
            </div>
            <div>
              <span className="text-gray-400 block">质量</span>
              <span className="text-white font-medium">{planet.massRelative.toFixed(3)} 地球</span>
            </div>
            <div>
              <span className="text-gray-400 block">公转周期</span>
              <span className="text-white font-medium">{planet.orbitalPeriod > 0 ? `${planet.orbitalPeriod} 天` : '-'}</span>
            </div>
            <div>
              <span className="text-gray-400 block">自转周期</span>
              <span className="text-white font-medium">{planet.rotationPeriod} 天</span>
            </div>
            <div>
              <span className="text-gray-400 block">平均温度</span>
              <span className="text-white font-medium">{planet.avgTemperature}°C</span>
            </div>
            <div>
              <span className="text-gray-400 block">卫星数量</span>
              <span className="text-white font-medium">{planet.hasMoons ? planet.moonCount : '无'}</span>
            </div>
          </div>
        </div>

        <div className="glass-light rounded-lg p-3">
          <h3 className="text-accent-blue font-semibold text-sm uppercase tracking-wider mb-2">简介</h3>
          <p className="text-gray-300 text-sm leading-relaxed">{planet.description}</p>
        </div>

        <button
          onClick={() => isFollowing ? onStopFollowing() : onFollow(planet)}
          className={`w-full py-3 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
            isFollowing
              ? 'bg-accent-purple text-white hover:bg-purple-600'
              : 'bg-accent-cyan text-space-blue hover:bg-cyan-400'
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {isFollowing ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            )}
            {!isFollowing && (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            )}
          </svg>
          {isFollowing ? '停止跟随' : '锁定跟随'}
        </button>
      </div>
    </div>
  );
};

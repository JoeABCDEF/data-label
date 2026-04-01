import React from 'react';

interface ControlPanelProps {
  isPaused: boolean;
  speedMultiplier: number;
  onTogglePause: () => void;
  onSpeedChange: (speed: number) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  isPaused,
  speedMultiplier,
  onTogglePause,
  onSpeedChange,
}) => {
  return (
    <div className="fixed top-4 right-4 z-40 glass rounded-xl p-4 w-64">
      <h3 className="text-accent-cyan font-bold text-lg mb-4 flex items-center gap-2">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        控制面板
      </h3>

      <div className="space-y-4">
        <div className="flex gap-2">
          <button
            onClick={onTogglePause}
            className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
              isPaused
                ? 'bg-green-500 text-white hover:bg-green-600'
                : 'bg-accent-blue text-white hover:bg-blue-600'
            }`}
          >
            {isPaused ? (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
              </svg>
            )}
            {isPaused ? '继续' : '暂停'}
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-gray-300 text-sm">公转速度</span>
            <span className="text-accent-cyan font-semibold">{speedMultiplier.toFixed(1)}x</span>
          </div>
          <input
            type="range"
            min="0.1"
            max="10"
            step="0.1"
            value={speedMultiplier}
            onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
            className="w-full h-2 bg-space-light rounded-lg appearance-none cursor-pointer slider-thumb"
          />
        </div>
      </div>
    </div>
  );
};

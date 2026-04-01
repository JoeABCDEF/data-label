interface ControlPanelProps {
  speedMultiplier: number;
  onSpeedChange: (speed: number) => void;
  isPaused: boolean;
  onPauseToggle: () => void;
}

export function ControlPanel({ speedMultiplier, onSpeedChange, isPaused, onPauseToggle }: ControlPanelProps) {
  return (
    <div className="fixed top-4 right-4 z-40 glass-panel rounded-xl p-4 w-64">
      <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
        ⚙️ 控制面板
      </h3>
      
      <div className="mb-4">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-blue-300">公转速度</span>
          <span className="text-white font-mono">{speedMultiplier.toFixed(1)}x</span>
        </div>
        <input
          type="range"
          min="0.1"
          max="10"
          step="0.1"
          value={speedMultiplier}
          onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
          className="w-full"
        />
      </div>

      <button
        onClick={onPauseToggle}
        className={`w-full py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${
          isPaused
            ? 'bg-green-500/30 text-green-300 border border-green-500/50 hover:bg-green-500/40'
            : 'bg-amber-500/30 text-amber-300 border border-amber-500/50 hover:bg-amber-500/40'
        }`}
      >
        {isPaused ? '▶️ 恢复' : '⏸️ 暂停'}
      </button>
    </div>
  );
}

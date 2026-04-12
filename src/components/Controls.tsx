import React from 'react';

interface ControlsProps {
  onScramble: () => void;
  onReset: () => void;
  isPaused: boolean;
  onTogglePause: () => void;
}

export const Controls: React.FC<ControlsProps> = ({
  onScramble,
  onReset,
  isPaused,
  onTogglePause
}) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gray-800 p-4 flex justify-center gap-4">
      <button
        onClick={onScramble}
        className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
      >
        打乱
      </button>
      <button
        onClick={onReset}
        className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
      >
        还原
      </button>
      <button
        onClick={onTogglePause}
        className="px-6 py-3 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg font-medium transition-colors"
      >
        {isPaused ? '继续旋转' : '暂停旋转'}
      </button>
    </div>
  );
};

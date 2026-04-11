import React from 'react';

interface ControlsProps {
  onScramble: () => void;
  onReset: () => void;
  togglePause: () => void;
  isPaused: boolean;
}

export const Controls: React.FC<ControlsProps> = ({
  onScramble,
  onReset,
  togglePause,
  isPaused
}) => {
  return (
    <div className="flex gap-4 justify-center items-center p-6 bg-gray-800 rounded-lg shadow-xl">
      <button
        onClick={onScramble}
        className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg"
      >
        打乱
      </button>
      <button
        onClick={onReset}
        className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg"
      >
        还原
      </button>
      <button
        onClick={togglePause}
        className={`px-6 py-3 font-semibold rounded-lg transition-colors duration-200 shadow-md hover:shadow-lg ${
          isPaused
            ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
            : 'bg-red-600 hover:bg-red-700 text-white'
        }`}
      >
        {isPaused ? '继续旋转' : '暂停旋转'}
      </button>
    </div>
  );
};

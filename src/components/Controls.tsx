import React from 'react';

interface ControlsProps {
  onGenerateMaze: (size: number) => void;
  isAutoPath: boolean;
  onToggleAutoPath: () => void;
}

const Controls: React.FC<ControlsProps> = ({
  onGenerateMaze,
  isAutoPath,
  onToggleAutoPath,
}) => {
  return (
    <div className="flex flex-col gap-2 p-4 bg-gray-800">
      <div className="flex gap-2">
        <button
          onClick={() => onGenerateMaze(10)}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition-colors"
        >
          小 (10×10)
        </button>
        <button
          onClick={() => onGenerateMaze(20)}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition-colors"
        >
          中 (20×20)
        </button>
        <button
          onClick={() => onGenerateMaze(30)}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition-colors"
        >
          大 (30×30)
        </button>
      </div>
      <button
        onClick={onToggleAutoPath}
        className={`font-bold py-2 px-4 rounded transition-colors ${
          isAutoPath
            ? 'bg-green-600 hover:bg-green-700 text-white'
            : 'bg-gray-600 hover:bg-gray-700 text-white'
        }`}
      >
        自动寻路: {isAutoPath ? '开启' : '关闭'}
      </button>
    </div>
  );
};

export default Controls;

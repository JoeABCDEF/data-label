interface ControlsProps {
  onSizeChange: (size: number) => void;
  autoPathEnabled: boolean;
  onAutoPathToggle: () => void;
}

export default function Controls({
  onSizeChange,
  autoPathEnabled,
  onAutoPathToggle
}: ControlsProps) {
  return (
    <div className="flex flex-col gap-4 p-4 bg-gray-900 border-t-2 border-gray-700">
      <div className="flex flex-col gap-2">
        <span className="text-gray-400 text-sm font-medium mb-2">迷宫尺寸</span>
        <div className="flex gap-2">
          <button
            onClick={() => onSizeChange(10)}
            className="flex-1 py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded transition-colors"
          >
            小 (10×10)
          </button>
          <button
            onClick={() => onSizeChange(20)}
            className="flex-1 py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded transition-colors"
          >
            中 (20×20)
          </button>
          <button
            onClick={() => onSizeChange(30)}
            className="flex-1 py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded transition-colors"
          >
            大 (30×30)
          </button>
        </div>
      </div>
      
      <button
        onClick={onAutoPathToggle}
        className={`py-3 px-6 font-medium rounded transition-colors ${
          autoPathEnabled
            ? 'bg-green-600 hover:bg-green-700 text-white'
            : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
        }`}
      >
        {autoPathEnabled ? '自动寻路: 开启' : '自动寻路: 关闭'}
      </button>
    </div>
  );
}

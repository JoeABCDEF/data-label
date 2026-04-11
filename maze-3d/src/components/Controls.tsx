interface ControlsProps {
  onSizeChange: (size: 'small' | 'medium' | 'large') => void;
  autoPathEnabled: boolean;
  onAutoPathToggle: () => void;
}

export default function Controls({ onSizeChange, autoPathEnabled, onAutoPathToggle }: ControlsProps) {
  return (
    <div className="flex flex-col gap-2 mt-3">
      <div className="flex gap-2">
        <button
          onClick={() => onSizeChange('small')}
          className="flex-1 px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm font-medium transition-colors"
        >
          小 (10×10)
        </button>
        <button
          onClick={() => onSizeChange('medium')}
          className="flex-1 px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm font-medium transition-colors"
        >
          中 (20×20)
        </button>
        <button
          onClick={() => onSizeChange('large')}
          className="flex-1 px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm font-medium transition-colors"
        >
          大 (30×30)
        </button>
      </div>
      <button
        onClick={onAutoPathToggle}
        className={`w-full px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
          autoPathEnabled
            ? 'bg-yellow-600 hover:bg-yellow-500 text-white'
            : 'bg-gray-700 hover:bg-gray-600 text-white'
        }`}
      >
        {autoPathEnabled ? '自动寻路: 开启' : '自动寻路: 关闭'}
      </button>
    </div>
  );
}

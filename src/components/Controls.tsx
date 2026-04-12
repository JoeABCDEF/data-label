interface ControlsProps {
  onScramble: () => void;
  onReset: () => void;
  isPaused: boolean;
  onTogglePause: () => void;
  isScrambling: boolean;
  onSolve: () => void;
  isSolving: boolean;
}

export function Controls({ onScramble, onReset, isPaused, onTogglePause, isScrambling, onSolve, isSolving }: ControlsProps) {
  return (
    <div className="flex gap-4 justify-center items-center p-6 bg-gray-800">
      <button
        onClick={onScramble}
        disabled={isScrambling || isSolving}
        className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors duration-200"
      >
        {isScrambling ? '打乱中...' : '打乱'}
      </button>
      <button
        onClick={onSolve}
        disabled={isScrambling || isSolving}
        className="px-6 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors duration-200"
      >
        {isSolving ? '求解中...' : '求解'}
      </button>
      <button
        onClick={onReset}
        disabled={isScrambling || isSolving}
        className="px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors duration-200"
      >
        还原
      </button>
      <button
        onClick={onTogglePause}
        disabled={isScrambling || isSolving}
        className={`px-6 py-3 font-semibold rounded-lg transition-colors duration-200 ${
          isPaused
            ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
            : 'bg-red-600 hover:bg-red-700 text-white'
        } disabled:bg-gray-600 disabled:cursor-not-allowed`}
      >
        {isPaused ? '继续旋转' : '暂停旋转'}
      </button>
    </div>
  );
}

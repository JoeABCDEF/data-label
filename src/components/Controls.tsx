interface ControlsProps {
  onScramble: () => void;
  onReset: () => void;
  isPaused: boolean;
  onTogglePause: () => void;
  isScrambling: boolean;
  onSolve: () => void;
  isSolving: boolean;
  showSolvedMessage: boolean;
}

export function Controls({ onScramble, onReset, isPaused, onTogglePause, isScrambling, onSolve, isSolving, showSolvedMessage }: ControlsProps) {
  return (
    <div className="flex flex-col gap-4 justify-center items-center p-6 bg-gray-800">
      <div className="flex gap-4 justify-center items-center">
        <button
          onClick={onScramble}
          disabled={isScrambling}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors duration-200"
        >
          {isScrambling ? '打乱中...' : '打乱'}
        </button>
        <button
          onClick={onReset}
          className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors duration-200"
        >
          还原
        </button>
        <button
          onClick={onTogglePause}
          className={`px-6 py-3 font-semibold rounded-lg transition-colors duration-200 ${
            isPaused
              ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
              : 'bg-red-600 hover:bg-red-700 text-white'
          }`}
        >
          {isPaused ? '继续旋转' : '暂停旋转'}
        </button>
        <button
          onClick={onSolve}
          disabled={isSolving}
          className="px-6 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors duration-200"
        >
          {isSolving ? '求解中...' : '求解'}
        </button>
      </div>
      {showSolvedMessage && (
        <div className="text-yellow-400 font-semibold text-lg">
          魔方已还原
        </div>
      )}
    </div>
  );
}

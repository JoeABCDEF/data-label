import { useRef, useState, useCallback } from 'react';
import { CubeCanvas } from './components/CubeCanvas';
import { Controls } from './components/Controls';
import { createInitialState, rotateFaceColors, type CubeState } from './utils/cubeState';
import { CubeRenderer, type ClickedLayerInfo } from './utils/cubeRenderer';
import { solveCube, type Move } from './utils/solver';

const INITIAL_STATE = createInitialState();

type ScrambleMove = {
  axis: 'x' | 'y' | 'z';
  layer: -1 | 0 | 1;
  direction: 1 | -1;
};

function generateScrambleMoves(count: number): ScrambleMove[] {
  const moves: ScrambleMove[] = [];
  const axes: ('x' | 'y' | 'z')[] = ['x', 'y', 'z'];
  const layers: (-1 | 0 | 1)[] = [-1, 0, 1];
  const directions: (1 | -1)[] = [1, -1];

  for (let i = 0; i < count; i++) {
    const axis = axes[Math.floor(Math.random() * axes.length)];
    const layer = layers[Math.floor(Math.random() * layers.length)];
    const direction = directions[Math.floor(Math.random() * directions.length)];
    moves.push({ axis, layer, direction });
  }

  return moves;
}

function App() {
  const [_cubeState, setCubeState] = useState<CubeState>(() => createInitialState());
  const [isPaused, setIsPaused] = useState(false);
  const [isScrambling, setIsScrambling] = useState(false);
  const [isSolving, setIsSolving] = useState(false);
  const [solvedMessage, setSolvedMessage] = useState<string>('');
  const rendererRef = useRef<CubeRenderer | null>(null);
  const isAnimatingRef = useRef(false);

  const executeRotation = useCallback(
    async (axis: 'x' | 'y' | 'z', layer: -1 | 0 | 1, direction: 1 | -1 = 1) => {
      if (isAnimatingRef.current || !rendererRef.current) return;

      isAnimatingRef.current = true;

      try {
        await rendererRef.current.rotateFace(axis, layer, direction);
        setCubeState((prev) => rotateFaceColors(prev, axis, layer, direction));
      } finally {
        isAnimatingRef.current = false;
      }
    },
    []
  );

  const handleCubeClick = useCallback(
    (layerInfo: ClickedLayerInfo) => {
      if (isPaused || isAnimatingRef.current) return;
      executeRotation(layerInfo.axis, layerInfo.layer, 1);
    },
    [isPaused, executeRotation]
  );

  const handleScramble = useCallback(async () => {
    if (isAnimatingRef.current || isScrambling || isSolving) return;

    const moves = generateScrambleMoves(20);
    setIsScrambling(true);

    try {
      for (const move of moves) {
        if (!rendererRef.current) break;
        await rendererRef.current.rotateFace(move.axis, move.layer, move.direction);
        setCubeState((prev) => rotateFaceColors(prev, move.axis, move.layer, move.direction));
      }
    } finally {
      setIsScrambling(false);
    }
  }, [isScrambling, isSolving]);

  const handleSolve = useCallback(async () => {
    if (isAnimatingRef.current || isScrambling || isSolving) return;

    setIsSolving(true);
    setSolvedMessage('');

    try {
      const currentState = _cubeState;
      
      const moves = solveCube(currentState);
      
      if (moves.length === 0) {
        const isAlreadySolved = (() => {
          const targetKey = (() => {
            const t = createInitialState();
            return t.map(c => 
              `${c.right},${c.left},${c.top},${c.bottom},${c.front},${c.back}`
            ).join('|');
          })();
          const currentKey = currentState.map(c => 
            `${c.right},${c.left},${c.top},${c.bottom},${c.front},${c.back}`
          ).join('|');
          return currentKey === targetKey;
        })();
        
        if (isAlreadySolved) {
          setSolvedMessage('魔方已还原');
          setTimeout(() => setSolvedMessage(''), 2000);
        }
        return;
      }

      for (const move of moves) {
        if (!rendererRef.current) break;
        await rendererRef.current.rotateFace(move.axis, move.layer, move.direction);
        setCubeState((prev) => rotateFaceColors(prev, move.axis, move.layer, move.direction));
      }
    } finally {
      setIsSolving(false);
    }
  }, [_cubeState, isScrambling, isSolving]);

  const handleReset = useCallback(() => {
    if (isAnimatingRef.current) return;
    if (rendererRef.current) {
      rendererRef.current.resetCube(INITIAL_STATE);
    }
    setCubeState(createInitialState());
  }, []);

  const handleTogglePause = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-gray-900">
      <header className="p-6 text-center">
        <h1 className="text-3xl font-bold text-white">3D 魔方</h1>
        <p className="text-gray-400 mt-2">点击魔方的方块旋转对应层，拖拽空白区域旋转视角</p>
        {solvedMessage && (
          <p className="text-green-400 mt-4 text-xl font-semibold">{solvedMessage}</p>
        )}
      </header>
      <CubeCanvas
        initialState={INITIAL_STATE}
        onCubeClick={handleCubeClick}
        rendererRef={rendererRef}
      />
      <Controls
        onScramble={handleScramble}
        onReset={handleReset}
        isPaused={isPaused}
        onTogglePause={handleTogglePause}
        isScrambling={isScrambling}
        onSolve={handleSolve}
        isSolving={isSolving}
      />
    </div>
  );
}

export default App;

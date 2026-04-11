import { useRef, useEffect, useState, useCallback } from 'react';
import { generateMaze } from './utils/mazeGenerator';
import { findPath } from './utils/bfs';
import { SceneManager } from './utils/sceneManager';
import Minimap from './components/Minimap';
import Controls from './components/Controls';

const SIZE_MAP = { small: 10, medium: 20, large: 30 } as const;
type MazeSize = keyof typeof SIZE_MAP;

function createExplored(maze: number[][]): boolean[][] {
  return Array.from({ length: maze.length }, () => Array(maze[0].length).fill(false));
}

function revealAround(explored: boolean[][], maze: number[][], r: number, c: number): boolean[][] {
  const newExplored = explored.map((row) => [...row]);
  const rows = maze.length;
  const cols = maze[0].length;
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        newExplored[nr][nc] = true;
      }
    }
  }
  return newExplored;
}

export default function App() {
  const [size, setSize] = useState<MazeSize>('small');
  const [maze, setMaze] = useState<number[][]>(() => generateMaze(10, 10));
  const [playerPos, setPlayerPos] = useState<[number, number]>([1, 1]);
  const [playerYaw, setPlayerYaw] = useState(0);
  const [explored, setExplored] = useState<boolean[][]>(() => {
    const m = generateMaze(10, 10);
    return revealAround(createExplored(m), m, 1, 1);
  });
  const [path, setPath] = useState<[number, number][] | null>(null);
  const [autoPathEnabled, setAutoPathEnabled] = useState(false);
  const [won, setWon] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneManagerRef = useRef<SceneManager | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const exitPos = useRef<[number, number]>([
    maze.length - 2,
    maze[0].length - 2,
  ]);

  useEffect(() => {
    exitPos.current = [maze.length - 2, maze[0].length - 2];
  }, [maze]);

  useEffect(() => {
    if (!canvasRef.current) return;
    const sm = new SceneManager(canvasRef.current);
    sceneManagerRef.current = sm;

    sm.onPositionUpdate((pos) => {
      setPlayerPos([...pos]);
      setPlayerYaw(sm.getPlayerYaw());
    });

    sm.onWin(() => {
      setWon(true);
      setAutoPathEnabled(false);
      sm.setAutoPath(null);
      setPath(null);
    });

    return () => {
      sm.dispose();
      sceneManagerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (sceneManagerRef.current) {
      sceneManagerRef.current.loadMaze(maze);
    }
    const initialExplored = revealAround(createExplored(maze), maze, 1, 1);
    setExplored(initialExplored);
    setPlayerPos([1, 1]);
    setWon(false);
    setAutoPathEnabled(false);
    setPath(null);
  }, [maze]);

  useEffect(() => {
    setExplored((prev) => revealAround(prev, maze, playerPos[0], playerPos[1]));
  }, [playerPos, maze]);

  useEffect(() => {
    const handleResize = () => {
      if (!containerRef.current || !sceneManagerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      sceneManagerRef.current.resize(rect.width, rect.height);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleSizeChange = useCallback((newSize: MazeSize) => {
    const gridRows = SIZE_MAP[newSize];
    const gridCols = SIZE_MAP[newSize];
    const newMaze = generateMaze(gridRows, gridCols);
    setSize(newSize);
    setMaze(newMaze);
  }, []);

  const handleAutoPathToggle = useCallback(() => {
    if (autoPathEnabled) {
      setAutoPathEnabled(false);
      setPath(null);
      if (sceneManagerRef.current) {
        sceneManagerRef.current.setAutoPath(null);
      }
    } else {
      const start: [number, number] = playerPos;
      const end: [number, number] = exitPos.current;
      const result = findPath(maze, start, end);
      if (result) {
        setPath(result);
        setAutoPathEnabled(true);
        if (sceneManagerRef.current) {
          sceneManagerRef.current.setAutoPath(result);
        }
      }
    }
  }, [autoPathEnabled, playerPos, maze]);

  return (
    <div className="flex h-screen w-screen bg-gray-950 overflow-hidden">
      <div className="w-1/4 min-w-[220px] max-w-[340px] flex flex-col p-3 bg-gray-900 border-r border-gray-700">
        <h2 className="text-white text-lg font-bold mb-2 text-center">迷宫地图</h2>
        <Minimap
          maze={maze}
          playerPos={playerPos}
          playerYaw={playerYaw}
          explored={explored}
          path={path}
        />
        <Controls
          onSizeChange={handleSizeChange}
          autoPathEnabled={autoPathEnabled}
          onAutoPathToggle={handleAutoPathToggle}
        />
        <div className="mt-auto pt-3 text-gray-500 text-xs text-center">
          <p>W/S 前进/后退 · A/D 左/右平移</p>
          <p>鼠标控制视角 · 点击画面锁定</p>
          <p>ESC 解锁鼠标</p>
        </div>
      </div>

      <div ref={containerRef} className="flex-1 relative">
        <canvas ref={canvasRef} className="w-full h-full block" />

        {won && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/70 z-10">
            <div className="bg-gray-800 rounded-2xl p-8 text-center shadow-2xl">
              <h2 className="text-4xl font-bold text-yellow-400 mb-4">
                🎉 恭喜通关！
              </h2>
              <p className="text-gray-300 mb-6">你成功走出了迷宫！</p>
              <button
                onClick={() => handleSizeChange(size)}
                className="px-6 py-3 bg-yellow-600 hover:bg-yellow-500 text-white rounded-lg text-lg font-semibold transition-colors"
              >
                生成新迷宫
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { generateMaze } from './utils/mazeGenerator';
import { findPath } from './utils/bfs';
import { SceneManager } from './utils/sceneManager';
import Minimap from './components/Minimap';
import Controls from './components/Controls';

const App: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneManagerRef = useRef<SceneManager | null>(null);
  const [maze, setMaze] = useState<number[][]>([]);
  const [isAutoPath, setIsAutoPath] = useState(false);
  const [path, setPath] = useState<[number, number][]>([]);
  const [showWinModal, setShowWinModal] = useState(false);
  const [minimapSize, setMinimapSize] = useState({ width: 300, height: 300 });
  const [rendererSize, setRendererSize] = useState({ width: 800, height: 600 });

  const initMaze = useCallback((size: number) => {
    const newMaze = generateMaze(size, size);
    setMaze(newMaze);
    setPath([]);
    setIsAutoPath(false);
    setShowWinModal(false);

    if (sceneManagerRef.current) {
      sceneManagerRef.current.loadMaze(newMaze);
      sceneManagerRef.current.setIsAutoPath(false);
    }
  }, []);

  useEffect(() => {
    if (canvasRef.current && !sceneManagerRef.current) {
      sceneManagerRef.current = new SceneManager(canvasRef.current);
      sceneManagerRef.current.setOnReachEnd(() => {
        setShowWinModal(true);
        setIsAutoPath(false);
      });
      initMaze(20);
    }
  }, [initMaze]);

  useEffect(() => {
    const updateSizes = () => {
      const totalWidth = window.innerWidth;
      const totalHeight = window.innerHeight;
      const leftWidth = Math.floor(totalWidth * 0.25);
      const rightWidth = totalWidth - leftWidth;

      setMinimapSize({ width: leftWidth, height: Math.floor(totalHeight * 0.6) });
      setRendererSize({ width: rightWidth, height: totalHeight });
    };

    updateSizes();
    window.addEventListener('resize', updateSizes);
    return () => window.removeEventListener('resize', updateSizes);
  }, []);

  useEffect(() => {
    if (!sceneManagerRef.current || maze.length === 0) return;

    const interval = setInterval(() => {
      const sm = sceneManagerRef.current!;
      const playerCell = sm.getPlayerCell();
      const playerPos = sm.getPlayerPosition();
      const explored = sm.getExploredCells();

      if (isAutoPath) {
        const rows = maze.length;
        const cols = maze[0].length;
        const newPath = findPath(
          maze,
          [playerCell.r, playerCell.c],
          [rows - 2, cols - 2]
        );
        if (newPath) {
          setPath(newPath);
          sm.setAutoPath(newPath);
        }
      } else {
        setPath([]);
      }

      setMaze(prev => [...prev]);
    }, 100);

    return () => clearInterval(interval);
  }, [isAutoPath, maze]);

  const handleGenerateMaze = (size: number) => {
    initMaze(size);
  };

  const handleToggleAutoPath = () => {
    const newState = !isAutoPath;
    setIsAutoPath(newState);
    if (sceneManagerRef.current) {
      sceneManagerRef.current.setIsAutoPath(newState);
    }
  };

  const getPlayerPos = () => {
    if (!sceneManagerRef.current) return { r: 1, c: 1 };
    return sceneManagerRef.current.getPlayerCell();
  };

  const getPlayerRotation = () => {
    if (!sceneManagerRef.current) return 0;
    return sceneManagerRef.current.getPlayerPosition().rotation;
  };

  const getExploredCells = () => {
    if (!sceneManagerRef.current) return new Set<string>();
    return sceneManagerRef.current.getExploredCells();
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-900">
      <div className="flex flex-col" style={{ width: `${minimapSize.width}px` }}>
        <div className="flex-1 bg-gray-800">
          <Minimap
            maze={maze}
            playerPos={getPlayerPos()}
            playerRotation={getPlayerRotation()}
            exploredCells={getExploredCells()}
            path={path}
            canvasWidth={minimapSize.width}
            canvasHeight={minimapSize.height}
          />
        </div>
        <Controls
          onGenerateMaze={handleGenerateMaze}
          isAutoPath={isAutoPath}
          onToggleAutoPath={handleToggleAutoPath}
        />
      </div>

      <div className="relative" style={{ width: `${rendererSize.width}px`, height: `${rendererSize.height}px` }}>
        <canvas
          ref={canvasRef}
          width={rendererSize.width}
          height={rendererSize.height}
          className="w-full h-full cursor-pointer"
        />
        <div className="absolute bottom-4 left-4 bg-black bg-opacity-60 text-white p-3 rounded text-sm">
          <p>WASD: 移动</p>
          <p>鼠标: 视角</p>
          <p>点击画布锁定鼠标</p>
          <p>ESC: 解锁</p>
        </div>
      </div>

      {showWinModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-8 rounded-lg text-center">
            <h2 className="text-3xl font-bold text-green-400 mb-4">🎉 恭喜你！</h2>
            <p className="text-white text-lg mb-6">你成功走出了迷宫！</p>
            <button
              onClick={() => handleGenerateMaze(20)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg transition-colors"
            >
              生成新迷宫
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;

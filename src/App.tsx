import { useState, useEffect, useRef, useCallback } from 'react';
import { generateMaze } from './utils/mazeGenerator';
import { findPath } from './utils/bfs';
import { SceneManager } from './utils/sceneManager';
import Minimap from './components/Minimap';
import Controls from './components/Controls';

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneManagerRef = useRef<SceneManager | null>(null);
  
  const [mazeSize, setMazeSize] = useState<number>(10);
  const [maze, setMaze] = useState<number[][]>([]);
  const [playerRow, setPlayerRow] = useState<number>(0);
  const [playerCol, setPlayerCol] = useState<number>(1);
  const [playerRotation, setPlayerRotation] = useState<number>(0);
  const [exploredCells, setExploredCells] = useState<Set<string>>(new Set());
  const [autoPathEnabled, setAutoPathEnabled] = useState<boolean>(false);
  const [currentPath, setCurrentPath] = useState<[number, number][] | null>(null);
  const [showCongratulations, setShowCongratulations] = useState<boolean>(false);
  
  const exploredCellsRef = useRef<Set<string>>(new Set());
  const mazeRef = useRef<number[][]>([]);
  const autoPathEnabledRef = useRef<boolean>(false);
  
  useEffect(() => {
    exploredCellsRef.current = exploredCells;
  }, [exploredCells]);
  
  useEffect(() => {
    mazeRef.current = maze;
  }, [maze]);
  
  useEffect(() => {
    autoPathEnabledRef.current = autoPathEnabled;
  }, [autoPathEnabled]);
  
  const initializeMaze = useCallback((size: number) => {
    const newMaze = generateMaze(size, size);
    setMaze(newMaze);
    setPlayerRow(0);
    setPlayerCol(1);
    setPlayerRotation(0);
    
    const initialExplored = new Set<string>();
    const directions = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1], [0, 0]];
    
    for (let i = 0; i < newMaze.length; i++) {
      for (let j = 0; j < newMaze[0].length; j++) {
        const rowDist = Math.abs(i - 0);
        const colDist = Math.abs(j - 1);
        if (rowDist <= 2 && colDist <= 2) {
          initialExplored.add(`${i},${j}`);
        }
      }
    }
    
    setExploredCells(initialExplored);
    exploredCellsRef.current = initialExplored;
    setAutoPathEnabled(false);
    autoPathEnabledRef.current = false;
    setCurrentPath(null);
    setShowCongratulations(false);
    
    if (sceneManagerRef.current) {
      sceneManagerRef.current.setMaze(newMaze);
    }
  }, []);
  
  useEffect(() => {
    if (!canvasRef.current) return;
    
    const sceneManager = new SceneManager(canvasRef.current);
    sceneManagerRef.current = sceneManager;
    
    sceneManager.setOnPositionChange((row, col, rotation) => {
      setPlayerRow(row);
      setPlayerCol(col);
      setPlayerRotation(rotation);
      
      const currentExplored = new Set(exploredCellsRef.current);
      let hasNew = false;
      
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const newRow = row + dr;
          const newCol = col + dc;
          const key = `${newRow},${newCol}`;
          if (!currentExplored.has(key)) {
            currentExplored.add(key);
            hasNew = true;
          }
        }
      }
      
      if (hasNew) {
        setExploredCells(currentExplored);
        exploredCellsRef.current = currentExplored;
      }
    });
    
    sceneManager.setOnReachExit(() => {
      setShowCongratulations(true);
      setAutoPathEnabled(false);
      autoPathEnabledRef.current = false;
      if (sceneManagerRef.current) {
        sceneManagerRef.current.stopAutoPath();
      }
    });
    
    initializeMaze(10);
    
    return () => {
      sceneManager.dispose();
    };
  }, []);
  
  const handleSizeChange = useCallback((size: number) => {
    setMazeSize(size);
    initializeMaze(size);
  }, [initializeMaze]);
  
  const handleAutoPathToggle = useCallback(() => {
    const newEnabled = !autoPathEnabledRef.current;
    setAutoPathEnabled(newEnabled);
    autoPathEnabledRef.current = newEnabled;
    
    if (!sceneManagerRef.current) return;
    
    if (newEnabled) {
      const currentMaze = mazeRef.current;
      if (currentMaze.length === 0) return;
      
      const playerPos = sceneManagerRef.current.getPlayerPosition();
      const exitPos = sceneManagerRef.current.getExitPosition();
      
      const path = findPath(
        currentMaze,
        [playerPos.row, playerPos.col],
        [exitPos.row, exitPos.col]
      );
      
      if (path) {
        setCurrentPath(path);
        sceneManagerRef.current.startAutoPath(path);
      }
    } else {
      setCurrentPath(null);
      sceneManagerRef.current.stopAutoPath();
    }
  }, []);
  
  const handleGenerateNewMaze = useCallback(() => {
    initializeMaze(mazeSize);
  }, [mazeSize, initializeMaze]);
  
  return (
    <div className="flex h-full w-full bg-gray-950">
      <div className="w-1/4 flex flex-col h-full border-r-2 border-gray-800">
        <div className="flex-1 flex flex-col min-h-0">
          <div className="bg-gray-900 px-4 py-2 border-b-2 border-gray-700">
            <h2 className="text-white text-lg font-bold">小地图</h2>
          </div>
          <div className="flex-1 min-h-0">
            {maze.length > 0 && (
              <Minimap
                maze={maze}
                playerRow={playerRow}
                playerCol={playerCol}
                playerRotation={playerRotation}
                exploredCells={exploredCells}
                path={currentPath}
              />
            )}
          </div>
        </div>
        <Controls
          onSizeChange={handleSizeChange}
          autoPathEnabled={autoPathEnabled}
          onAutoPathToggle={handleAutoPathToggle}
        />
      </div>
      
      <div className="flex-1 relative">
        <canvas
          ref={canvasRef}
          className="w-full h-full cursor-pointer"
        />
        
        {showCongratulations && (
          <div className="absolute inset-0 bg-black bg-opacity-70 flex items-center justify-center">
            <div className="bg-gray-800 p-8 rounded-lg shadow-2xl text-center max-w-md">
              <h2 className="text-3xl font-bold text-green-400 mb-4">恭喜通关！</h2>
              <p className="text-gray-300 mb-6">你成功找到了迷宫的出口！</p>
              <button
                onClick={handleGenerateNewMaze}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg transition-colors text-lg"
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

export default App;

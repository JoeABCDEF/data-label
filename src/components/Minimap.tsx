import { useEffect, useRef } from 'react';

interface MinimapProps {
  maze: number[][];
  playerRow: number;
  playerCol: number;
  playerRotation: number;
  exploredCells: Set<string>;
  path?: [number, number][] | null;
}

export default function Minimap({
  maze,
  playerRow,
  playerCol,
  playerRotation,
  exploredCells,
  path
}: MinimapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cellSizeRef = useRef<number>(0);
  const canvasSizeRef = useRef<{ width: number; height: number }>({ width: 0, height: 0 });
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || maze.length === 0) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const rows = maze.length;
    const cols = maze[0].length;
    
    const container = canvas.parentElement;
    if (!container) return;
    
    const maxSize = Math.min(container.clientWidth - 32, 400);
    const cellSize = Math.floor(maxSize / Math.max(rows, cols));
    
    if (canvasSizeRef.current.width !== cols * cellSize || canvasSizeRef.current.height !== rows * cellSize) {
      canvas.width = cols * cellSize;
      canvas.height = rows * cellSize;
      canvasSizeRef.current = { width: cols * cellSize, height: rows * cellSize };
    }
    cellSizeRef.current = cellSize;
    
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const x = col * cellSize;
        const y = row * cellSize;
        const cellKey = `${row},${col}`;
        const isExplored = exploredCells.has(cellKey);
        
        if (maze[row][col] === 1) {
          ctx.fillStyle = isExplored ? '#5c4033' : '#2d2d2d';
          ctx.fillRect(x, y, cellSize, cellSize);
        } else {
          ctx.fillStyle = isExplored ? '#4a4a4a' : '#1a1a2e';
          ctx.fillRect(x, y, cellSize, cellSize);
          
          if (!isExplored) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
            ctx.fillRect(x, y, cellSize, cellSize);
          }
        }
      }
    }
    
    if (path && path.length > 0) {
      ctx.fillStyle = 'rgba(255, 255, 0, 0.5)';
      for (const [row, col] of path) {
        const x = col * cellSize;
        const y = row * cellSize;
        ctx.fillRect(x, y, cellSize, cellSize);
      }
    }
    
    ctx.save();
    ctx.translate(
      playerCol * cellSize + cellSize / 2,
      playerRow * cellSize + cellSize / 2
    );
    ctx.rotate(playerRotation);
    
    ctx.fillStyle = '#00ffff';
    ctx.beginPath();
    const size = cellSize * 0.4;
    ctx.moveTo(0, -size);
    ctx.lineTo(-size * 0.6, size * 0.6);
    ctx.lineTo(size * 0.6, size * 0.6);
    ctx.closePath();
    ctx.fill();
    
    ctx.restore();
    
  }, [maze, playerRow, playerCol, playerRotation, exploredCells, path]);
  
  return (
    <div className="flex items-center justify-center w-full h-full bg-gray-900 p-4">
      <canvas
        ref={canvasRef}
        className="border-2 border-gray-700 rounded"
      />
    </div>
  );
}

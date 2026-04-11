import React, { useEffect, useRef } from 'react';

interface MinimapProps {
  maze: number[][];
  playerPos: { r: number; c: number };
  playerRotation: number;
  exploredCells: Set<string>;
  path: [number, number][];
  canvasWidth: number;
  canvasHeight: number;
}

const Minimap: React.FC<MinimapProps> = ({
  maze,
  playerPos,
  playerRotation,
  exploredCells,
  path,
  canvasWidth,
  canvasHeight,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || maze.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvasWidth;
    canvas.height = canvasHeight;

    const rows = maze.length;
    const cols = maze[0].length;
    const cellSize = Math.min(canvasWidth / cols, canvasHeight / rows);

    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    const offsetX = (canvasWidth - cols * cellSize) / 2;
    const offsetY = (canvasHeight - rows * cellSize) / 2;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = offsetX + c * cellSize;
        const y = offsetY + r * cellSize;

        if (!exploredCells.has(`${r},${c}`)) {
          ctx.fillStyle = '#0a0a15';
          ctx.fillRect(x, y, cellSize, cellSize);
        } else {
          if (maze[r][c] === 1) {
            ctx.fillStyle = '#4a5568';
          } else {
            if (r === 1 && c === 1) {
              ctx.fillStyle = '#48bb78';
            } else if (r === rows - 2 && c === cols - 2) {
              ctx.fillStyle = '#f56565';
            } else {
              ctx.fillStyle = '#2d3748';
            }
          }
          ctx.fillRect(x, y, cellSize, cellSize);
        }
      }
    }

    if (path.length > 0) {
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = Math.max(2, cellSize * 0.3);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let i = 0; i < path.length; i++) {
        const [r, c] = path[i];
        const x = offsetX + c * cellSize + cellSize / 2;
        const y = offsetY + r * cellSize + cellSize / 2;
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    }

    const px = offsetX + playerPos.c * cellSize + cellSize / 2;
    const py = offsetY + playerPos.r * cellSize + cellSize / 2;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(playerRotation);

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -cellSize * 0.4);
    ctx.lineTo(-cellSize * 0.3, cellSize * 0.3);
    ctx.lineTo(cellSize * 0.3, cellSize * 0.3);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }, [maze, playerPos, playerRotation, exploredCells, path, canvasWidth, canvasHeight]);

  return <canvas ref={canvasRef} width={canvasWidth} height={canvasHeight} />;
};

export default Minimap;

import { useRef, useEffect } from 'react';

interface MinimapProps {
  maze: number[][];
  playerPos: [number, number];
  playerYaw: number;
  explored: boolean[][];
  path: [number, number][] | null;
}

export default function Minimap({ maze, playerPos, playerYaw, explored, path }: MinimapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || maze.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rows = maze.length;
    const cols = maze[0].length;
    const cellW = canvas.width / cols;
    const cellH = canvas.height / rows;

    ctx.fillStyle = '#0a0a14';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * cellW;
        const y = r * cellH;

        if (!explored[r] || !explored[r][c]) {
          ctx.fillStyle = '#0d0d1a';
          ctx.fillRect(x, y, cellW + 0.5, cellH + 0.5);
        } else if (maze[r][c] === 1) {
          ctx.fillStyle = '#4a5568';
          ctx.fillRect(x, y, cellW + 0.5, cellH + 0.5);
        } else {
          if (r === 1 && c === 1) {
            ctx.fillStyle = '#22c55e';
          } else if (r === rows - 2 && c === cols - 2) {
            ctx.fillStyle = '#ef4444';
          } else {
            ctx.fillStyle = '#1e293b';
          }
          ctx.fillRect(x, y, cellW + 0.5, cellH + 0.5);
        }
      }
    }

    if (path && path.length > 1) {
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = Math.max(cellW * 0.4, 1.5);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(path[0][1] * cellW + cellW / 2, path[0][0] * cellH + cellH / 2);
      for (let i = 1; i < path.length; i++) {
        ctx.lineTo(path[i][1] * cellW + cellW / 2, path[i][0] * cellH + cellH / 2);
      }
      ctx.stroke();
    }

    const px = playerPos[1] * cellW + cellW / 2;
    const py = playerPos[0] * cellH + cellH / 2;
    const size = Math.max(cellW, cellH) * 1.2;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-playerYaw + Math.PI);
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(-size * 0.6, size * 0.5);
    ctx.lineTo(size * 0.6, size * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }, [maze, playerPos, playerYaw, explored, path]);

  return (
    <canvas
      ref={canvasRef}
      width={500}
      height={500}
      className="w-full aspect-square rounded-lg border border-gray-700"
    />
  );
}

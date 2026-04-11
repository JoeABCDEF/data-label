export function generateMaze(rows: number, cols: number): number[][] {
  const maze: number[][] = Array.from({ length: rows }, () => Array(cols).fill(1));

  function carve(r: number, c: number) {
    maze[r][c] = 0;
    const directions = [
      [0, 2],
      [2, 0],
      [0, -2],
      [-2, 0],
    ].sort(() => Math.random() - 0.5);

    for (const [dr, dc] of directions) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && maze[nr][nc] === 1) {
        maze[r + dr / 2][c + dc / 2] = 0;
        carve(nr, nc);
      }
    }
  }

  carve(1, 1);
  maze[1][1] = 0;
  maze[rows - 2][cols - 2] = 0;
  return maze;
}

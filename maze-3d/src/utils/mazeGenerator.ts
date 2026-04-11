export function generateMaze(rows: number, cols: number): number[][] {
  const height = 2 * rows + 1;
  const width = 2 * cols + 1;
  const maze: number[][] = Array.from({ length: height }, () => Array(width).fill(1));

  const visited: boolean[][] = Array.from({ length: rows }, () => Array(cols).fill(false));
  const directions = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ];

  function shuffle<T>(arr: T[]): T[] {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function carve(r: number, c: number): void {
    visited[r][c] = true;
    maze[2 * r + 1][2 * c + 1] = 0;

    for (const [dr, dc] of shuffle(directions)) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !visited[nr][nc]) {
        maze[2 * r + 1 + dr][2 * c + 1 + dc] = 0;
        carve(nr, nc);
      }
    }
  }

  carve(0, 0);
  return maze;
}

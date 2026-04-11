export function findPath(
  maze: number[][],
  start: [number, number],
  end: [number, number]
): [number, number][] | null {
  const rows = maze.length;
  const cols = maze[0].length;
  const [sr, sc] = start;
  const [er, ec] = end;

  if (maze[sr][sc] === 1 || maze[er][ec] === 1) return null;

  const visited: boolean[][] = Array.from({ length: rows }, () => Array(cols).fill(false));
  const parent: ([number, number] | null)[][] = Array.from({ length: rows }, () =>
    Array(cols).fill(null)
  );

  const queue: [number, number][] = [[sr, sc]];
  visited[sr][sc] = true;

  const directions = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ];

  while (queue.length > 0) {
    const [cr, cc] = queue.shift()!;

    if (cr === er && cc === ec) {
      const path: [number, number][] = [];
      let cur: [number, number] | null = [er, ec];
      while (cur) {
        path.unshift(cur);
        cur = parent[cur[0]][cur[1]];
      }
      return path;
    }

    for (const [dr, dc] of directions) {
      const nr = cr + dr;
      const nc = cc + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !visited[nr][nc] && maze[nr][nc] === 0) {
        visited[nr][nc] = true;
        parent[nr][nc] = [cr, cc];
        queue.push([nr, nc]);
      }
    }
  }

  return null;
}

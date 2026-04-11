export function findPath(
  maze: number[][],
  start: [number, number],
  end: [number, number]
): [number, number][] | null {
  const rows = maze.length;
  const cols = maze[0].length;
  const visited = new Set<string>();
  const queue: { pos: [number, number]; path: [number, number][] }[] = [
    { pos: start, path: [start] },
  ];

  visited.add(`${start[0]},${start[1]}`);

  const directions = [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
  ];

  while (queue.length > 0) {
    const { pos, path } = queue.shift()!;
    const [r, c] = pos;

    if (r === end[0] && c === end[1]) {
      return path;
    }

    for (const [dr, dc] of directions) {
      const nr = r + dr;
      const nc = c + dc;
      const key = `${nr},${nc}`;

      if (
        nr >= 0 &&
        nr < rows &&
        nc >= 0 &&
        nc < cols &&
        maze[nr][nc] === 0 &&
        !visited.has(key)
      ) {
        visited.add(key);
        queue.push({ pos: [nr, nc], path: [...path, [nr, nc]] });
      }
    }
  }

  return null;
}

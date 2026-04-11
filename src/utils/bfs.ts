export function findPath(
  maze: number[][],
  start: [number, number],
  end: [number, number]
): [number, number][] | null {
  const rows = maze.length;
  const cols = maze[0].length;
  
  const visited: boolean[][] = Array(rows).fill(null).map(() => Array(cols).fill(false));
  const parent: ([number, number] | null)[][] = Array(rows).fill(null).map(() => Array(cols).fill(null));
  
  const queue: [number, number][] = [start];
  visited[start[0]][start[1]] = true;
  
  const directions = [
    [0, -1],
    [0, 1],
    [-1, 0],
    [1, 0]
  ];
  
  while (queue.length > 0) {
    const [currentRow, currentCol] = queue.shift()!;
    
    if (currentRow === end[0] && currentCol === end[1]) {
      const path: [number, number][] = [];
      let current: [number, number] | null = [currentRow, currentCol];
      
      while (current !== null) {
        path.unshift(current);
        current = parent[current[0]][current[1]];
      }
      
      return path;
    }
    
    for (const [dRow, dCol] of directions) {
      const newRow = currentRow + dRow;
      const newCol = currentCol + dCol;
      
      if (newRow >= 0 && newRow < rows && 
          newCol >= 0 && newCol < cols && 
          !visited[newRow][newCol] && 
          maze[newRow][newCol] === 0) {
        
        visited[newRow][newCol] = true;
        parent[newRow][newCol] = [currentRow, currentCol];
        queue.push([newRow, newCol]);
      }
    }
  }
  
  return null;
}

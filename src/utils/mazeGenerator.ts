export function generateMaze(rows: number, cols: number): number[][] {
  const gridRows = rows * 2 + 1;
  const gridCols = cols * 2 + 1;
  
  const maze: number[][] = Array(gridRows).fill(null).map(() => Array(gridCols).fill(1));
  
  function carvePassages(startRow: number, startCol: number): void {
    const stack: [number, number][] = [[startRow, startCol]];
    maze[startRow][startCol] = 0;
    
    const directions = [
      [0, -2],
      [0, 2],
      [-2, 0],
      [2, 0]
    ];
    
    while (stack.length > 0) {
      const [currentRow, currentCol] = stack[stack.length - 1];
      
      const shuffledDirs = [...directions].sort(() => Math.random() - 0.5);
      let found = false;
      
      for (const [dRow, dCol] of shuffledDirs) {
        const newRow = currentRow + dRow;
        const newCol = currentCol + dCol;
        
        if (newRow > 0 && newRow < gridRows - 1 && 
            newCol > 0 && newCol < gridCols - 1 && 
            maze[newRow][newCol] === 1) {
          
          maze[newRow][newCol] = 0;
          maze[currentRow + dRow / 2][currentCol + dCol / 2] = 0;
          stack.push([newRow, newCol]);
          found = true;
          break;
        }
      }
      
      if (!found) {
        stack.pop();
      }
    }
  }
  
  carvePassages(1, 1);
  
  maze[0][1] = 0;
  maze[gridRows - 1][gridCols - 2] = 0;
  
  return maze;
}

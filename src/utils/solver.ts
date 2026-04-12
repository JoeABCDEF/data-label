import { rotateFaceColors, createInitialState, type CubeState, CUBIE_POSITIONS } from './cubeState';

export type Move = {
  axis: 'x' | 'y' | 'z';
  layer: -1 | 0 | 1;
  direction: 1 | -1;
};

const TARGET_STATE = createInitialState();

function generateBasicMoves(): Move[] {
  const moves: Move[] = [];
  const axes: ('x' | 'y' | 'z')[] = ['x', 'y', 'z'];
  const layers: (-1 | 0 | 1)[] = [-1, 0, 1];
  
  for (const axis of axes) {
    for (const layer of layers) {
      moves.push({ axis, layer, direction: 1 });
      moves.push({ axis, layer, direction: -1 });
    }
  }
  return moves;
}

const ALL_MOVES = generateBasicMoves();

function stateIsSolved(state: CubeState): boolean {
  for (let i = 0; i < state.length; i++) {
    const target = TARGET_STATE[i];
    const current = state[i];
    if (
      current.right !== target.right ||
      current.left !== target.left ||
      current.top !== target.top ||
      current.bottom !== target.bottom ||
      current.front !== target.front ||
      current.back !== target.back
    ) {
      return false;
    }
  }
  return true;
}

function getVisibleMisplacedCount(state: CubeState): number {
  let misplaced = 0;
  
  for (let i = 0; i < state.length; i++) {
    const [x, y, z] = CUBIE_POSITIONS[i];
    const target = TARGET_STATE[i];
    const current = state[i];
    
    if (x === 1 && current.right !== target.right) misplaced++;
    if (x === -1 && current.left !== target.left) misplaced++;
    if (y === 1 && current.top !== target.top) misplaced++;
    if (y === -1 && current.bottom !== target.bottom) misplaced++;
    if (z === 1 && current.front !== target.front) misplaced++;
    if (z === -1 && current.back !== target.back) misplaced++;
  }
  
  return misplaced;
}

function heuristic(state: CubeState): number {
  const misplaced = getVisibleMisplacedCount(state);
  return Math.ceil(misplaced / 8);
}

function movesAreOnSameAxisAndLayer(m1: Move, m2: Move): boolean {
  return m1.axis === m2.axis && m1.layer === m2.layer;
}

function shouldPrune(lastTwoMoves: [Move | null, Move | null], currentMove: Move): boolean {
  const [prev1, prev2] = lastTwoMoves;
  
  if (prev1) {
    if (movesAreOnSameAxisAndLayer(prev1, currentMove)) {
      return true;
    }
  }
  
  if (prev2 && prev1) {
    if (prev2.axis === prev1.axis && prev1.axis === currentMove.axis) {
      if (prev2.layer === prev1.layer || prev1.layer === currentMove.layer || prev2.layer === currentMove.layer) {
        return true;
      }
    }
  }
  
  return false;
}

interface SearchResult {
  found: boolean;
  moves: Move[];
  nodesExplored: number;
}

function idaStarRecursive(
  state: CubeState,
  path: Move[],
  g: number,
  bound: number,
  lastTwoMoves: [Move | null, Move | null],
  startTime: number,
  timeLimit: number,
  nodesExplored: { count: number }
): SearchResult {
  nodesExplored.count++;
  
  const h = heuristic(state);
  const f = g + h;
  
  if (f > bound) {
    return { found: false, moves: [], nodesExplored: nodesExplored.count };
  }
  
  if (stateIsSolved(state)) {
    return { found: true, moves: [...path], nodesExplored: nodesExplored.count };
  }
  
  const elapsed = Date.now() - startTime;
  if (elapsed > timeLimit) {
    return { found: false, moves: [], nodesExplored: nodesExplored.count };
  }
  
  for (const move of ALL_MOVES) {
    if (shouldPrune(lastTwoMoves, move)) {
      continue;
    }
    
    const newState = rotateFaceColors(state, move.axis, move.layer, move.direction);
    path.push(move);
    
    const newLastTwo: [Move | null, Move | null] = [lastTwoMoves[1], move];
    
    const result = idaStarRecursive(
      newState,
      path,
      g + 1,
      bound,
      newLastTwo,
      startTime,
      timeLimit,
      nodesExplored
    );
    
    if (result.found) {
      return result;
    }
    
    path.pop();
  }
  
  return { found: false, moves: [], nodesExplored: nodesExplored.count };
}

export function solveCube(state: CubeState): Move[] {
  if (stateIsSolved(state)) {
    return [];
  }
  
  const startTime = Date.now();
  const timeLimit = 15000;
  
  const initialH = heuristic(state);
  
  for (let bound = initialH; bound <= 20; bound++) {
    const nodesExplored = { count: 0 };
    const result = idaStarRecursive(
      state,
      [],
      0,
      bound,
      [null, null],
      startTime,
      timeLimit,
      nodesExplored
    );
    
    if (result.found) {
      return result.moves;
    }
    
    const elapsed = Date.now() - startTime;
    if (elapsed > timeLimit) {
      break;
    }
  }
  
  return [];
}

import { rotateFaceColors, createInitialState } from './cubeState';

export type Move = {
  axis: 'x' | 'y' | 'z';
  layer: -1 | 0 | 1;
  direction: 1 | -1;
};

type CubieColors = {
  right: string;
  left: string;
  top: string;
  bottom: string;
  front: string;
  back: string;
};

type CubeState = CubieColors[];

const INITIAL_STATE = createInitialState();

function cloneState(state: CubeState): CubeState {
  return state.map(c => ({ ...c }));
}

function stateKey(state: CubeState): string {
  return state.map(c => 
    `${c.right},${c.left},${c.top},${c.bottom},${c.front},${c.back}`
  ).join('|');
}

function isSolved(state: CubeState): boolean {
  return stateKey(state) === stateKey(INITIAL_STATE);
}

const allPossibleMoves: Move[] = [];
(function initMoves() {
  const axes: ('x' | 'y' | 'z')[] = ['x', 'y', 'z'];
  const layers: (-1 | 0 | 1)[] = [-1, 0, 1];
  const directions: (1 | -1)[] = [1, -1];
  for (const axis of axes) {
    for (const layer of layers) {
      for (const direction of directions) {
        allPossibleMoves.push({ axis, layer, direction });
      }
    }
  }
})();

export function solveCube(state: CubeState): Move[] {
  if (isSolved(state)) {
    return [];
  }

  for (let maxDepth = 1; maxDepth <= 6; maxDepth++) {
    const queue: Array<{ s: CubeState; path: Move[] }> = [
      { s: cloneState(state), path: [] }
    ];
    const visited = new Set<string>();
    visited.add(stateKey(state));

    while (queue.length > 0) {
      const { s, path } = queue.shift()!;

      if (path.length >= maxDepth) {
        if (isSolved(s)) {
          return path;
        }
        continue;
      }

      for (const move of allPossibleMoves) {
        const newState = rotateFaceColors(s, move.axis, move.layer, move.direction);
        const newKey = stateKey(newState);

        if (isSolved(newState)) {
          return [...path, move];
        }

        if (!visited.has(newKey)) {
          visited.add(newKey);
          queue.push({ s: newState, path: [...path, move] });
        }
      }
    }
  }

  return [];
}

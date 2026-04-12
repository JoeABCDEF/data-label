export type CubieColors = [
  string,
  string,
  string,
  string,
  string,
  string
];

export type CubeState = CubieColors[];

const WHITE = '#ffffff';
const YELLOW = '#ffff00';
const RED = '#ff0000';
const ORANGE = '#ff8800';
const GREEN = '#00ff00';
const BLUE = '#0000ff';
const DARK_GRAY = '#333333';

export function createInitialState(): CubeState {
  const state: CubeState = [];
  
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        if (x === 0 && y === 0 && z === 0) continue;
        
        const colors: CubieColors = [
          x === 1 ? BLUE : DARK_GRAY,
          x === -1 ? GREEN : DARK_GRAY,
          y === 1 ? WHITE : DARK_GRAY,
          y === -1 ? YELLOW : DARK_GRAY,
          z === 1 ? RED : DARK_GRAY,
          z === -1 ? ORANGE : DARK_GRAY
        ];
        
        state.push(colors);
      }
    }
  }
  
  return state;
}

export function getCubieIndicesForLayer(
  axis: 'x' | 'y' | 'z',
  layer: -1 | 0 | 1
): number[] {
  const indices: number[] = [];
  let idx = 0;
  
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        if (x === 0 && y === 0 && z === 0) continue;
        
        let match = false;
        if (axis === 'x' && x === layer) match = true;
        if (axis === 'y' && y === layer) match = true;
        if (axis === 'z' && z === layer) match = true;
        
        if (match) {
          indices.push(idx);
        }
        idx++;
      }
    }
  }
  
  return indices;
}

export function rotateFaceColors(
  state: CubeState,
  axis: 'x' | 'y' | 'z',
  layer: -1 | 0 | 1,
  direction: 1 | -1
): CubeState {
  const newState: CubeState = [...state];
  
  const indices = getCubieIndicesForLayer(axis, layer);
  
  const rotatedIndices = [...indices];
  
  if (direction === 1) {
    rotatedIndices[0] = indices[6];
    rotatedIndices[1] = indices[3];
    rotatedIndices[2] = indices[0];
    rotatedIndices[3] = indices[7];
    rotatedIndices[4] = indices[4];
    rotatedIndices[5] = indices[1];
    rotatedIndices[6] = indices[8];
    rotatedIndices[7] = indices[5];
    rotatedIndices[8] = indices[2];
  } else {
    rotatedIndices[0] = indices[2];
    rotatedIndices[1] = indices[5];
    rotatedIndices[2] = indices[8];
    rotatedIndices[3] = indices[1];
    rotatedIndices[4] = indices[4];
    rotatedIndices[5] = indices[7];
    rotatedIndices[6] = indices[0];
    rotatedIndices[7] = indices[3];
    rotatedIndices[8] = indices[6];
  }
  
  const oldColors: CubieColors[] = indices.map(i => [...state[i]] as CubieColors);
  
  for (let i = 0; i < indices.length; i++) {
    const targetIdx = rotatedIndices[i];
    let rotatedColors = [...oldColors[i]] as CubieColors;
    
    if (axis === 'x') {
      if (direction === 1) {
        rotatedColors = [
          rotatedColors[0],
          rotatedColors[1],
          rotatedColors[5],
          rotatedColors[4],
          rotatedColors[2],
          rotatedColors[3]
        ];
      } else {
        rotatedColors = [
          rotatedColors[0],
          rotatedColors[1],
          rotatedColors[4],
          rotatedColors[5],
          rotatedColors[3],
          rotatedColors[2]
        ];
      }
    } else if (axis === 'y') {
      if (direction === 1) {
        rotatedColors = [
          rotatedColors[4],
          rotatedColors[5],
          rotatedColors[2],
          rotatedColors[3],
          rotatedColors[1],
          rotatedColors[0]
        ];
      } else {
        rotatedColors = [
          rotatedColors[5],
          rotatedColors[4],
          rotatedColors[2],
          rotatedColors[3],
          rotatedColors[0],
          rotatedColors[1]
        ];
      }
    } else if (axis === 'z') {
      if (direction === 1) {
        rotatedColors = [
          rotatedColors[3],
          rotatedColors[2],
          rotatedColors[0],
          rotatedColors[1],
          rotatedColors[4],
          rotatedColors[5]
        ];
      } else {
        rotatedColors = [
          rotatedColors[2],
          rotatedColors[3],
          rotatedColors[1],
          rotatedColors[0],
          rotatedColors[4],
          rotatedColors[5]
        ];
      }
    }
    
    newState[targetIdx] = rotatedColors;
  }
  
  return newState;
}

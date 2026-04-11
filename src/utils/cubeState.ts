export type CubieColors = [string, string, string, string, string, string];

export type CubeState = CubieColors[];

export const COLORS = {
  WHITE: '#ffffff',
  YELLOW: '#ffff00',
  RED: '#ff0000',
  ORANGE: '#ff8800',
  GREEN: '#00ff00',
  BLUE: '#0000ff',
  DARK_GRAY: '#333333'
};

const CUBIE_POSITIONS: [number, number, number][] = [];

for (let x = -1; x <= 1; x++) {
  for (let y = -1; y <= 1; y++) {
    for (let z = -1; z <= 1; z++) {
      if (x === 0 && y === 0 && z === 0) continue;
      CUBIE_POSITIONS.push([x, y, z]);
    }
  }
}

export function createInitialState(): CubeState {
  const state: CubeState = [];
  
  for (const [x, y, z] of CUBIE_POSITIONS) {
    const colors: CubieColors = [
      z === 1 ? COLORS.RED : COLORS.DARK_GRAY,
      z === -1 ? COLORS.ORANGE : COLORS.DARK_GRAY,
      y === 1 ? COLORS.WHITE : COLORS.DARK_GRAY,
      y === -1 ? COLORS.YELLOW : COLORS.DARK_GRAY,
      x === -1 ? COLORS.GREEN : COLORS.DARK_GRAY,
      x === 1 ? COLORS.BLUE : COLORS.DARK_GRAY
    ];
    state.push(colors);
  }
  
  return state;
}

function rotateArray(arr: any[], times: number): any[] {
  const result = [...arr];
  for (let i = 0; i < Math.abs(times); i++) {
    if (times > 0) {
      result.unshift(result.pop()!);
    } else {
      result.push(result.shift()!);
    }
  }
  return result;
}

export function rotateFaceColors(
  state: CubeState,
  axis: 'x' | 'y' | 'z',
  layer: -1 | 0 | 1,
  direction: 1 | -1
): CubeState {
  const newState: CubeState = JSON.parse(JSON.stringify(state));
  
  const indicesToRotate: number[] = [];
  const cubiesToRotate: CubieColors[] = [];
  
  for (let i = 0; i < CUBIE_POSITIONS.length; i++) {
    const [x, y, z] = CUBIE_POSITIONS[i];
    let match = false;
    if (axis === 'x' && x === layer) match = true;
    if (axis === 'y' && y === layer) match = true;
    if (axis === 'z' && z === layer) match = true;
    if (match) {
      indicesToRotate.push(i);
      cubiesToRotate.push([...newState[i]]);
    }
  }
  
  const rotatedCubies: CubieColors[] = [];
  
  for (const cubie of cubiesToRotate) {
    const newCubie: CubieColors = [...cubie];
    
    if (axis === 'x') {
      if (direction === 1) {
        const temp = newCubie[2];
        newCubie[2] = newCubie[4];
        newCubie[4] = newCubie[3];
        newCubie[3] = newCubie[5];
        newCubie[5] = temp;
      } else {
        const temp = newCubie[2];
        newCubie[2] = newCubie[5];
        newCubie[5] = newCubie[3];
        newCubie[3] = newCubie[4];
        newCubie[4] = temp;
      }
    } else if (axis === 'y') {
      if (direction === 1) {
        const temp = newCubie[0];
        newCubie[0] = newCubie[4];
        newCubie[4] = newCubie[1];
        newCubie[1] = newCubie[5];
        newCubie[5] = temp;
      } else {
        const temp = newCubie[0];
        newCubie[0] = newCubie[5];
        newCubie[5] = newCubie[1];
        newCubie[1] = newCubie[4];
        newCubie[4] = temp;
      }
    } else if (axis === 'z') {
      if (direction === 1) {
        const temp = newCubie[2];
        newCubie[2] = newCubie[0];
        newCubie[0] = newCubie[3];
        newCubie[3] = newCubie[1];
        newCubie[1] = temp;
      } else {
        const temp = newCubie[2];
        newCubie[2] = newCubie[1];
        newCubie[1] = newCubie[3];
        newCubie[3] = newCubie[0];
        newCubie[0] = temp;
      }
    }
    
    rotatedCubies.push(newCubie);
  }
  
  const orderedIndices: number[] = [];
  
  if (axis === 'y') {
    for (let z = 1; z >= -1; z--) {
      for (let x = -1; x <= 1; x++) {
        const pos: [number, number, number] = [x, layer, z];
        const idx = CUBIE_POSITIONS.findIndex(p => 
          p[0] === pos[0] && p[1] === pos[1] && p[2] === pos[2]
        );
        if (idx !== -1 && indicesToRotate.includes(idx)) {
          orderedIndices.push(idx);
        }
      }
    }
  } else if (axis === 'x') {
    for (let z = 1; z >= -1; z--) {
      for (let y = 1; y >= -1; y--) {
        const pos: [number, number, number] = [layer, y, z];
        const idx = CUBIE_POSITIONS.findIndex(p => 
          p[0] === pos[0] && p[1] === pos[1] && p[2] === pos[2]
        );
        if (idx !== -1 && indicesToRotate.includes(idx)) {
          orderedIndices.push(idx);
        }
      }
    }
  } else if (axis === 'z') {
    for (let y = 1; y >= -1; y--) {
      for (let x = -1; x <= 1; x++) {
        const pos: [number, number, number] = [x, y, layer];
        const idx = CUBIE_POSITIONS.findIndex(p => 
          p[0] === pos[0] && p[1] === pos[1] && p[2] === pos[2]
        );
        if (idx !== -1 && indicesToRotate.includes(idx)) {
          orderedIndices.push(idx);
        }
      }
    }
  }
  
  const rotatedOrdered = rotateArray(orderedIndices, direction === 1 ? 2 : -2);
  
  for (let i = 0; i < orderedIndices.length; i++) {
    const targetIdx = orderedIndices[i];
    const sourceIdx = rotatedOrdered[i];
    const sourceCubieIdx = indicesToRotate.indexOf(sourceIdx);
    if (sourceCubieIdx !== -1) {
      newState[targetIdx] = rotatedCubies[sourceCubieIdx];
    }
  }
  
  return newState;
}

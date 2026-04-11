export type CubieColors = {
  right: string;
  left: string;
  top: string;
  bottom: string;
  front: string;
  back: string;
};

export type CubeState = CubieColors[];

const CUBIE_POSITIONS: [number, number, number][] = [];
const POSITION_TO_INDEX = new Map<string, number>();

let index = 0;
for (let x = -1; x <= 1; x++) {
  for (let y = -1; y <= 1; y++) {
    for (let z = -1; z <= 1; z++) {
      if (x === 0 && y === 0 && z === 0) continue;
      const key = `${x},${y},${z}`;
      CUBIE_POSITIONS.push([x, y, z]);
      POSITION_TO_INDEX.set(key, index);
      index++;
    }
  }
}

const COLORS = {
  white: '#ffffff',
  yellow: '#ffff00',
  red: '#ff0000',
  orange: '#ff8800',
  green: '#00ff00',
  blue: '#0000ff',
  darkGray: '#333333',
};

export function createInitialState(): CubeState {
  const state: CubeState = [];
  
  for (const [x, y, z] of CUBIE_POSITIONS) {
    const colors: CubieColors = {
      right: x === 1 ? COLORS.blue : COLORS.darkGray,
      left: x === -1 ? COLORS.green : COLORS.darkGray,
      top: y === 1 ? COLORS.white : COLORS.darkGray,
      bottom: y === -1 ? COLORS.yellow : COLORS.darkGray,
      front: z === 1 ? COLORS.red : COLORS.darkGray,
      back: z === -1 ? COLORS.orange : COLORS.darkGray,
    };
    state.push(colors);
  }
  
  return state;
}

function getIndex(x: number, y: number, z: number): number {
  const key = `${x},${y},${z}`;
  const idx = POSITION_TO_INDEX.get(key);
  if (idx === undefined) {
    throw new Error(`Invalid position: ${x}, ${y}, ${z}`);
  }
  return idx;
}

function rotatePointAroundAxis(
  x: number,
  y: number,
  z: number,
  axis: 'x' | 'y' | 'z',
  direction: 1 | -1
): [number, number, number] {
  if (axis === 'x') {
    if (direction === 1) {
      return [x, -z, y];
    } else {
      return [x, z, -y];
    }
  } else if (axis === 'y') {
    if (direction === 1) {
      return [z, y, -x];
    } else {
      return [-z, y, x];
    }
  } else {
    if (direction === 1) {
      return [-y, x, z];
    } else {
      return [y, -x, z];
    }
  }
}

function rotateCubieColors(colors: CubieColors, axis: 'x' | 'y' | 'z', direction: 1 | -1): CubieColors {
  const newColors = { ...colors };
  
  if (axis === 'x') {
    if (direction === 1) {
      newColors.top = colors.front;
      newColors.front = colors.bottom;
      newColors.bottom = colors.back;
      newColors.back = colors.top;
    } else {
      newColors.top = colors.back;
      newColors.back = colors.bottom;
      newColors.bottom = colors.front;
      newColors.front = colors.top;
    }
  } else if (axis === 'y') {
    if (direction === 1) {
      newColors.front = colors.right;
      newColors.right = colors.back;
      newColors.back = colors.left;
      newColors.left = colors.front;
    } else {
      newColors.front = colors.left;
      newColors.left = colors.back;
      newColors.back = colors.right;
      newColors.right = colors.front;
    }
  } else {
    if (direction === 1) {
      newColors.top = colors.left;
      newColors.left = colors.bottom;
      newColors.bottom = colors.right;
      newColors.right = colors.top;
    } else {
      newColors.top = colors.right;
      newColors.right = colors.bottom;
      newColors.bottom = colors.left;
      newColors.left = colors.top;
    }
  }
  
  return newColors;
}

export function rotateFaceColors(
  state: CubeState,
  axis: 'x' | 'y' | 'z',
  layer: -1 | 0 | 1,
  direction: 1 | -1
): CubeState {
  const newState: CubeState = state.map((colors) => ({ ...colors }));
  
  const layerCubies: { x: number; y: number; z: number; idx: number }[] = [];
  
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        if (x === 0 && y === 0 && z === 0) continue;
        
        const isInLayer =
          (axis === 'x' && x === layer) ||
          (axis === 'y' && y === layer) ||
          (axis === 'z' && z === layer);
        
        if (isInLayer) {
          layerCubies.push({ x, y, z, idx: getIndex(x, y, z) });
        }
      }
    }
  }
  
  for (const cubie of layerCubies) {
    const [newX, newY, newZ] = rotatePointAroundAxis(cubie.x, cubie.y, cubie.z, axis, direction);
    const targetIdx = getIndex(newX, newY, newZ);
    const rotatedColors = rotateCubieColors(state[cubie.idx], axis, direction);
    newState[targetIdx] = rotatedColors;
  }
  
  return newState;
}

export { CUBIE_POSITIONS };

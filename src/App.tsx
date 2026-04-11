import React, { useState, useRef, useEffect } from 'react';
import { CubeCanvas } from './components/CubeCanvas';
import { Controls } from './components/Controls';
import {
  createInitialState,
  rotateFaceColors,
  CubeState
} from './utils/cubeState';
import { CubeRenderer } from './utils/cubeRenderer';

const App: React.FC = () => {
  const [cubeState, setCubeState] = useState<CubeState>(createInitialState);
  const [isPaused, setIsPaused] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const rendererRef = useRef<CubeRenderer | null>(null);

  useEffect(() => {
    const canvas = document.querySelector('canvas');
    if (canvas && !rendererRef.current) {
      rendererRef.current = new CubeRenderer(canvas);
      rendererRef.current.init(cubeState);
    }
  }, []);

  useEffect(() => {
    if (rendererRef.current) {
      rendererRef.current.updateMaterials(cubeState);
    }
  }, [cubeState]);

  const handleLayerClick = (
    axis: 'x' | 'y' | 'z',
    layer: -1 | 0 | 1,
    direction: 1 | -1
  ) => {
    if (isAnimating || isPaused) return;

    setIsAnimating(true);
    const newState = rotateFaceColors(cubeState, axis, layer, direction);

    if (rendererRef.current) {
      rendererRef.current.rotateFace(axis, layer, direction, () => {
        setCubeState(newState);
        setIsAnimating(false);
      });
    } else {
      setCubeState(newState);
      setIsAnimating(false);
    }
  };

  const handleScramble = async () => {
    if (isAnimating) return;

    setIsAnimating(true);
    let currentState = cubeState;

    const axes: ('x' | 'y' | 'z')[] = ['x', 'y', 'z'];
    const layers: (-1 | 0 | 1)[] = [-1, 0, 1];
    const directions: (1 | -1)[] = [1, -1];

    const doScrambleStep = (step: number) => {
      if (step >= 20) {
        setIsAnimating(false);
        return;
      }

      const axis = axes[Math.floor(Math.random() * axes.length)];
      const layer = layers[Math.floor(Math.random() * layers.length)];
      const direction = directions[Math.floor(Math.random() * directions.length)];

      currentState = rotateFaceColors(currentState, axis, layer, direction);

      if (rendererRef.current) {
        rendererRef.current.rotateFace(axis, layer, direction, () => {
          setCubeState(currentState);
          doScrambleStep(step + 1);
        });
      } else {
        setCubeState(currentState);
        doScrambleStep(step + 1);
      }
    };

    doScrambleStep(0);
  };

  const handleReset = () => {
    if (isAnimating) return;

    const initialState = createInitialState();
    setCubeState(initialState);

    if (rendererRef.current) {
      rendererRef.current.resetCube(initialState);
    }
  };

  const handleTogglePause = () => {
    setIsPaused(!isPaused);
  };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      <div className="flex-1 relative">
        <CubeCanvas
          colors={cubeState}
          onLayerClick={handleLayerClick}
          enabled={!isPaused && !isAnimating}
        />
      </div>
      <div className="p-4">
        <Controls
          onScramble={handleScramble}
          onReset={handleReset}
          togglePause={handleTogglePause}
          isPaused={isPaused}
        />
      </div>
    </div>
  );
};

export default App;

import React, { useState, useRef, useCallback } from 'react';
import { CubeCanvas } from './components/CubeCanvas';
import { Controls } from './components/Controls';
import { CubeRenderer, ClickInfo } from './utils/cubeRenderer';
import { createInitialState, rotateFaceColors, CubeState } from './utils/cubeState';

const App: React.FC = () => {
  const [cubeState, setCubeState] = useState<CubeState>(createInitialState);
  const [isPaused, setIsPaused] = useState(false);
  const rendererRef = useRef<CubeRenderer | null>(null);
  const isAnimatingRef = useRef(false);

  const handleRendererInit = useCallback((renderer: CubeRenderer) => {
    rendererRef.current = renderer;
    renderer.updateMaterials(cubeState);
  }, []);

  const handleCanvasClick = useCallback(async (clickInfo: ClickInfo | null) => {
    if (isPaused || !clickInfo || !rendererRef.current || isAnimatingRef.current) {
      return;
    }

    isAnimatingRef.current = true;

    const { axis, layer } = clickInfo;
    const direction: 1 | -1 = 1;

    await rendererRef.current.rotateFace(axis, layer, direction);

    const newState = rotateFaceColors(cubeState, axis, layer, direction);
    setCubeState(newState);
    rendererRef.current.updateMaterials(newState);

    isAnimatingRef.current = false;
  }, [isPaused, cubeState]);

  const scramble = useCallback(async () => {
    if (!rendererRef.current || isAnimatingRef.current) return;
    
    isAnimatingRef.current = true;
    
    const axes: ('x' | 'y' | 'z')[] = ['x', 'y', 'z'];
    const layers: (-1 | 0 | 1)[] = [-1, 0, 1];
    
    let currentState = cubeState;
    
    for (let i = 0; i < 20; i++) {
      const axis = axes[Math.floor(Math.random() * axes.length)];
      const layer = layers[Math.floor(Math.random() * layers.length)];
      const direction: 1 | -1 = Math.random() > 0.5 ? 1 : -1;
      
      await rendererRef.current.rotateFace(axis, layer, direction);
      
      currentState = rotateFaceColors(currentState, axis, layer, direction);
      setCubeState(currentState);
      rendererRef.current.updateMaterials(currentState);
    }
    
    isAnimatingRef.current = false;
  }, [cubeState]);

  const reset = useCallback(() => {
    if (!rendererRef.current || isAnimatingRef.current) return;
    
    const initialState = createInitialState();
    setCubeState(initialState);
    rendererRef.current.resetCube();
    rendererRef.current.updateMaterials(initialState);
  }, []);

  const togglePause = useCallback(() => {
    setIsPaused(prev => !prev);
  }, []);

  return (
    <div className="w-screen h-screen bg-gray-900 relative">
      <CubeCanvas
        onCanvasClick={handleCanvasClick}
        onRendererInit={handleRendererInit}
      />
      <Controls
        onScramble={scramble}
        onReset={reset}
        isPaused={isPaused}
        onTogglePause={togglePause}
      />
    </div>
  );
};

export default App;

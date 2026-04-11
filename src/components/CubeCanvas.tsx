import React, { useRef, useEffect } from 'react';
import { CubeRenderer } from '../utils/cubeRenderer';
import { CubeState } from '../utils/cubeState';

interface CubeCanvasProps {
  colors: CubeState;
  onLayerClick: (axis: 'x' | 'y' | 'z', layer: -1 | 0 | 1, direction: 1 | -1) => void;
  enabled: boolean;
}

export const CubeCanvas: React.FC<CubeCanvasProps> = ({ colors, onLayerClick, enabled }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<CubeRenderer | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const renderer = new CubeRenderer(canvasRef.current);
    renderer.init(colors);
    rendererRef.current = renderer;

    return () => {
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    if (rendererRef.current) {
      rendererRef.current.updateMaterials(colors);
    }
  }, [colors]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!enabled || !rendererRef.current) return;

    const result = rendererRef.current.getClickedLayer(e.clientX, e.clientY);
    if (result) {
      onLayerClick(result.axis, result.layer, result.direction);
    }
  };

  return (
    <canvas
      ref={canvasRef}
      onClick={handleClick}
      className="w-full h-full"
    />
  );
};

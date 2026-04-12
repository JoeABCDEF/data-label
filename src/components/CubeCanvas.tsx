import React, { useRef, useEffect } from 'react';
import { CubeRenderer, ClickInfo } from '../utils/cubeRenderer';

interface CubeCanvasProps {
  onCanvasClick: (clickInfo: ClickInfo | null) => void;
  onRendererInit: (renderer: CubeRenderer) => void;
}

export const CubeCanvas: React.FC<CubeCanvasProps> = ({
  onCanvasClick,
  onRendererInit
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<CubeRenderer | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const renderer = new CubeRenderer(canvasRef.current);
    renderer.init();
    rendererRef.current = renderer;
    onRendererInit(renderer);

    return () => {
      renderer.dispose();
    };
  }, []);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!rendererRef.current) return;
    const clickInfo = rendererRef.current.getClickedLayer(e.nativeEvent);
    onCanvasClick(clickInfo);
  };

  return (
    <canvas
      ref={canvasRef}
      onClick={handleClick}
      className="w-full h-full"
    />
  );
};

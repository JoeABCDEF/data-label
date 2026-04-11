import { useEffect, useRef } from 'react';
import { CubeRenderer, type ClickedLayerInfo } from '../utils/cubeRenderer';
import type { CubeState } from '../utils/cubeState';

interface CubeCanvasProps {
  initialState: CubeState;
  onCubeClick: (layerInfo: ClickedLayerInfo) => void;
  rendererRef: React.MutableRefObject<CubeRenderer | null>;
}

export function CubeCanvas({ initialState, onCubeClick, rendererRef }: CubeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const initializedRef = useRef(false);
  const mouseDownPosRef = useRef<{ x: number; y: number; time: number } | null>(null);

  useEffect(() => {
    if (!canvasRef.current || initializedRef.current) return;

    const canvas = canvasRef.current;
    const renderer = new CubeRenderer(canvas);
    renderer.init(initialState);
    rendererRef.current = renderer;
    initializedRef.current = true;

    const handleResize = () => {
      if (!canvasRef.current) return;
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (rendererRef.current) {
        rendererRef.current.dispose();
        rendererRef.current = null;
      }
      initializedRef.current = false;
    };
  }, [initialState, rendererRef]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    mouseDownPosRef.current = {
      x: e.clientX,
      y: e.clientY,
      time: Date.now(),
    };
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!mouseDownPosRef.current || !rendererRef.current) {
      mouseDownPosRef.current = null;
      return;
    }

    const downPos = mouseDownPosRef.current;
    const dx = e.clientX - downPos.x;
    const dy = e.clientY - downPos.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const elapsed = Date.now() - downPos.time;

    mouseDownPosRef.current = null;

    if (distance < 10 && elapsed < 300) {
      const layerInfo = rendererRef.current.getClickedLayer(e.clientX, e.clientY);
      if (layerInfo) {
        onCubeClick(layerInfo);
      }
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-4">
      <canvas
        ref={canvasRef}
        width={800}
        height={600}
        className="w-full max-w-2xl h-auto cursor-pointer"
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
      />
    </div>
  );
}

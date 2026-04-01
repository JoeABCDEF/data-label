import { useState, useCallback } from 'react';
import { useSolarSystemScene } from './hooks/useSolarSystemScene';
import { useSolarSystemAnimation } from './hooks/useSolarSystemAnimation';
import { useSolarSystemInteraction } from './hooks/useSolarSystemInteraction';
import { Tooltip } from './components/Tooltip';
import { DetailPanel } from './components/DetailPanel';
import { ControlPanel } from './components/ControlPanel';
import { PlanetList } from './components/PlanetList';
import { PlanetData } from './types';

function App() {
  const [isPaused, setIsPaused] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetData | null>(null);
  const [followedPlanet, setFollowedPlanet] = useState<PlanetData | null>(null);
  const [hoveredPlanet, setHoveredPlanet] = useState<PlanetData | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });

  const {
    containerRef,
    scene,
    camera,
    renderer,
    controls,
    planetMeshes,
    planetGroups,
    orbitLines,
  } = useSolarSystemScene();

  useSolarSystemAnimation({
    renderer,
    scene,
    camera,
    controls,
    planetMeshes,
    planetGroups,
    isPaused,
    speedMultiplier,
    followedPlanet,
  });

  const handlePlanetHover = useCallback((planet: PlanetData | null) => {
    setHoveredPlanet(planet);
  }, []);

  const handlePlanetClick = useCallback((planet: PlanetData | null) => {
    setSelectedPlanet(planet);
  }, []);

  const { focusOnPlanet } = useSolarSystemInteraction({
    camera,
    renderer,
    controls,
    planetMeshes,
    onPlanetHover: handlePlanetHover,
    onPlanetClick: handlePlanetClick,
    tooltipPosition,
    setTooltipPosition,
  });

  const handlePlanetSelect = useCallback((planet: PlanetData) => {
    setSelectedPlanet(planet);
    focusOnPlanet(planet);
  }, [focusOnPlanet]);

  const handleFollow = useCallback((planet: PlanetData) => {
    setFollowedPlanet(planet);
  }, []);

  const handleStopFollowing = useCallback(() => {
    setFollowedPlanet(null);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setSelectedPlanet(null);
    if (followedPlanet) {
      setFollowedPlanet(null);
    }
  }, [followedPlanet]);

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={containerRef} className="absolute inset-0" />
      
      <div className="absolute top-4 left-4 z-40 glass rounded-xl px-5 py-3">
        <h1 className="text-2xl font-bold text-accent-cyan">🌌 3D 太阳系</h1>
        <p className="text-sm text-gray-400 mt-1">拖拽旋转 · 滚轮缩放 · 点击探索</p>
      </div>

      <Tooltip planet={hoveredPlanet} position={tooltipPosition} />

      <DetailPanel
        planet={selectedPlanet}
        onClose={handleCloseDetail}
        onFollow={handleFollow}
        isFollowing={followedPlanet?.id === selectedPlanet?.id}
        onStopFollowing={handleStopFollowing}
      />

      <ControlPanel
        isPaused={isPaused}
        speedMultiplier={speedMultiplier}
        onTogglePause={() => setIsPaused(!isPaused)}
        onSpeedChange={setSpeedMultiplier}
      />

      <PlanetList
        onPlanetSelect={handlePlanetSelect}
        selectedPlanet={selectedPlanet}
      />
    </div>
  );
}

export default App;

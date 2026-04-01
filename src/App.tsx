import { useState, useCallback, useEffect } from 'react';
import { useThreeSolarSystem } from './hooks/useThreeSolarSystem';
import { PlanetTooltip } from './components/PlanetTooltip';
import { DetailPanel } from './components/DetailPanel';
import { ControlPanel } from './components/ControlPanel';
import { PlanetList } from './components/PlanetList';
import { PLANETS_DATA } from './constants/planets';
import type { PlanetData } from './types';

function App() {
  const [hoveredPlanet, setHoveredPlanet] = useState<PlanetData | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetData | null>(null);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [followedPlanetId, setFollowedPlanetId] = useState<string | null>(null);

  const handlePlanetHover = useCallback((planet: PlanetData | null) => {
    setHoveredPlanet(planet);
  }, []);

  const handlePlanetClick = useCallback((planet: PlanetData | null) => {
    setSelectedPlanet(planet);
    if (planet) {
      setFollowedPlanetId(null);
    }
  }, []);

  const { containerRef, focusOnPlanet } = useThreeSolarSystem({
    onPlanetHover: handlePlanetHover,
    onPlanetClick: handlePlanetClick,
    speedMultiplier,
    isPaused,
    followedPlanetId,
  });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleSelectPlanet = (planetId: string) => {
    if (planetId) {
      const planet = PLANETS_DATA.find(p => p.id === planetId);
      setSelectedPlanet(planet || null);
    } else {
      setSelectedPlanet(null);
      setFollowedPlanetId(null);
    }
    focusOnPlanet(planetId || null);
  };

  const handleFollow = (planetId: string | null) => {
    setFollowedPlanetId(planetId);
  };

  const handleCloseDetail = () => {
    setSelectedPlanet(null);
    setFollowedPlanetId(null);
    focusOnPlanet(null);
  };

  return (
    <div className="w-full h-full relative overflow-hidden bg-space-dark">
      <div ref={containerRef} className="w-full h-full" />

      {hoveredPlanet && (
        <PlanetTooltip planet={hoveredPlanet} position={mousePosition} />
      )}

      <DetailPanel
        planet={selectedPlanet}
        onClose={handleCloseDetail}
        onFollow={handleFollow}
        isFollowing={!!followedPlanetId}
      />

      <ControlPanel
        speedMultiplier={speedMultiplier}
        onSpeedChange={setSpeedMultiplier}
        isPaused={isPaused}
        onPauseToggle={() => setIsPaused(!isPaused)}
      />

      <PlanetList
        onSelectPlanet={handleSelectPlanet}
        selectedPlanetId={selectedPlanet?.id || followedPlanetId || null}
      />

      <div className="fixed top-4 left-4 z-40 glass-panel rounded-xl px-5 py-3">
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          🌌 3D 太阳系交互展示
        </h1>
        <p className="text-blue-300 text-xs mt-1">
          左键拖拽旋转 · 滚轮缩放 · 右键平移 · 点击行星查看详情
        </p>
      </div>
    </div>
  );
}

export default App;

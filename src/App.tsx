import { useRef, useState, useCallback } from 'react'
import { useSolarSystem } from './hooks/useSolarSystem'
import { PLANETS, SUN_DATA, type PlanetData } from './constants/planets'

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [hoveredPlanet, setHoveredPlanet] = useState<PlanetData | null>(null)
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 })
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetData | null>(null)
  const [speedMultiplier, setSpeedMultiplier] = useState(1)
  const [isPaused, setIsPaused] = useState(false)
  const [followedPlanet, setFollowedPlanet] = useState<string | null>(null)

  const handlePlanetHover = useCallback((planet: PlanetData | null, position: { x: number; y: number }) => {
    setHoveredPlanet(planet)
    if (planet) {
      setTooltipPosition(position)
    }
  }, [])

  const handlePlanetClick = useCallback((planet: PlanetData) => {
    setSelectedPlanet(planet)
  }, [])

  const { focusOnPlanet, resetView, setFollowPlanet } = useSolarSystem({
    canvasRef,
    onPlanetHover: handlePlanetHover,
    onPlanetClick: handlePlanetClick,
    speedMultiplier,
    isPaused
  })

  const handleFollowPlanet = () => {
    if (selectedPlanet) {
      if (followedPlanet === selectedPlanet.id) {
        setFollowedPlanet(null)
        setFollowPlanet(null)
      } else {
        setFollowedPlanet(selectedPlanet.id)
        setFollowPlanet(selectedPlanet.id)
      }
    }
  }

  const handleJumpToPlanet = (planetId: string) => {
    const planet = PLANETS.find(p => p.id === planetId)
    if (planet) {
      focusOnPlanet(planetId)
      setSelectedPlanet(planet)
      setFollowedPlanet(null)
    }
  }

  return (
    <div className="relative w-full h-full overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0" />

      {hoveredPlanet && (
        <div
          className="tooltip fixed rounded-lg px-4 py-3 z-50"
          style={{
            left: tooltipPosition.x + 15,
            top: tooltipPosition.y + 15
          }}
        >
          <div className="text-cyan-400 font-bold text-lg mb-1">{hoveredPlanet.name}</div>
          <div className="text-text-secondary text-sm space-y-0.5">
            <div>半径: {hoveredPlanet.radius} km</div>
            <div>质量: {hoveredPlanet.mass}</div>
            <div>距太阳: {hoveredPlanet.distanceFromSun}</div>
          </div>
        </div>
      )}

      <div className="absolute top-4 right-4 glass-panel rounded-xl p-5 w-72">
        <h3 className="text-cyan-400 font-bold text-lg mb-4">控制面板</h3>
        
        <div className="mb-5">
          <div className="flex justify-between items-center mb-2">
            <span className="text-text-secondary text-sm">公转速度</span>
            <span className="text-cyan-400 font-mono text-sm">{speedMultiplier}x</span>
          </div>
          <input
            type="range"
            min="0.1"
            max="10"
            step="0.1"
            value={speedMultiplier}
            onChange={(e) => setSpeedMultiplier(parseFloat(e.target.value))}
            className="w-full h-2 rounded-full slider-track slider-thumb appearance-none cursor-pointer"
          />
        </div>

        <button
          onClick={() => setIsPaused(!isPaused)}
          className={`w-full glass-button rounded-lg py-3 font-medium text-sm ${isPaused ? 'active' : ''}`}
        >
          {isPaused ? '▶ 恢复运行' : '⏸ 暂停'}
        </button>
      </div>

      <div className="absolute bottom-4 right-4 glass-panel rounded-xl p-4 w-56">
        <h3 className="text-cyan-400 font-bold text-sm mb-3">快速跳转</h3>
        <div className="grid grid-cols-4 gap-2">
          {PLANETS.map(planet => (
            <button
              key={planet.id}
              onClick={() => handleJumpToPlanet(planet.id)}
              className="glass-button w-10 h-10 rounded-full flex items-center justify-center text-xs font-medium"
              title={planet.name}
              style={{ backgroundColor: `${planet.color}40` }}
            >
              {planet.name.charAt(0)}
            </button>
          ))}
        </div>
        <button
          onClick={resetView}
          className="w-full mt-3 glass-button rounded-lg py-2 text-sm font-medium"
        >
          🔭 全景视角
        </button>
      </div>

      {selectedPlanet && (
        <div className="absolute top-4 left-4 glass-panel rounded-xl p-6 w-96">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div
                className="w-12 h-12 rounded-full mb-2"
                style={{ backgroundColor: selectedPlanet.color, boxShadow: `0 0 20px ${selectedPlanet.color}60` }}
              />
              <h2 className="text-cyan-400 font-bold text-2xl">{selectedPlanet.name}</h2>
              <p className="text-text-secondary text-sm">{selectedPlanet.englishName}</p>
            </div>
            <button
              onClick={() => setSelectedPlanet(null)}
              className="glass-button w-8 h-8 rounded-full flex items-center justify-center text-sm"
            >
              ✕
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-space-blue bg-opacity-50 rounded-lg p-3">
              <div className="text-text-secondary text-xs mb-1">公转周期</div>
              <div className="text-text-primary font-medium">{selectedPlanet.orbitalPeriod}</div>
            </div>
            <div className="bg-space-blue bg-opacity-50 rounded-lg p-3">
              <div className="text-text-secondary text-xs mb-1">自转周期</div>
              <div className="text-text-primary font-medium">{selectedPlanet.rotationPeriod}</div>
            </div>
            <div className="bg-space-blue bg-opacity-50 rounded-lg p-3">
              <div className="text-text-secondary text-xs mb-1">平均温度</div>
              <div className="text-text-primary font-medium">{selectedPlanet.averageTemperature}</div>
            </div>
            <div className="bg-space-blue bg-opacity-50 rounded-lg p-3">
              <div className="text-text-secondary text-xs mb-1">卫星数量</div>
              <div className="text-text-primary font-medium">{selectedPlanet.moons} 颗</div>
            </div>
          </div>

          <p className="text-text-secondary text-sm leading-relaxed mb-4">
            {selectedPlanet.description}
          </p>

          <button
            onClick={handleFollowPlanet}
            className={`w-full glass-button rounded-lg py-3 font-medium text-sm ${followedPlanet === selectedPlanet.id ? 'active' : ''}`}
          >
            {followedPlanet === selectedPlanet.id ? '🔓 取消锁定' : '🔒 锁定跟随'}
          </button>
        </div>
      )}

      <div className="absolute bottom-4 left-4 glass-panel rounded-xl px-5 py-3">
        <div className="text-text-secondary text-xs space-y-1">
          <div>🖱️ 左键拖拽旋转 · 滚轮缩放 · 右键平移</div>
          <div>🖱️ 悬停查看信息 · 点击查看详情</div>
        </div>
      </div>

      <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
        <h1 className="text-3xl font-bold text-center">
          <span className="text-cyan-400">☀️</span> 3D 太阳系交互展示
        </h1>
        <p className="text-text-secondary text-sm text-center mt-1">探索太阳系八大行星</p>
      </div>
    </div>
  )
}

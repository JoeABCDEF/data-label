<template>
  <div class="flex flex-col h-screen w-screen overflow-hidden bg-gray-950">
    <ControlBar
      :ballCount="ballCount"
      :paused="paused"
      @togglePause="togglePause"
      @reset="clearBalls"
    />
    <div class="flex-1 overflow-hidden min-h-0 relative">
      <GameCanvas
        :getBalls="getBalls"
        :paused="paused"
        :addBall="addBall"
        :updateMeshPositions="updateMeshPositions"
        :setScene="setScene"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import ControlBar from './components/ControlBar.vue'
import GameCanvas from './components/GameCanvas.vue'
import { useBalls } from './composables/useBalls'

const {
  ballCount,
  paused,
  setScene,
  addBall,
  clearBalls,
  getBalls,
  updateMeshPositions,
  togglePause,
} = useBalls()
</script>

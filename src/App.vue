<template>
  <div class="w-full h-screen flex flex-col bg-gray-900">
    <ControlBar
      :ball-count="ballCount"
      :paused="paused"
      @reset="handleReset"
      @toggle-pause="handleTogglePause"
    />
    <div class="flex-1 relative">
      <GameCanvas
        ref="gameCanvasRef"
        :paused="paused"
        @click-canvas="handleCanvasClick"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import ControlBar from './components/ControlBar.vue'
import GameCanvas from './components/GameCanvas.vue'
import { useBalls } from './composables/useBalls'

const { balls } = useBalls()
const gameCanvasRef = ref<InstanceType<typeof GameCanvas> | null>(null)
const paused = ref(false)

const ballCount = ref(0)

function handleCanvasClick(x: number, z: number) {
  gameCanvasRef.value?.addBall(x, z)
  ballCount.value = balls.value.length
}

function handleReset() {
  gameCanvasRef.value?.clearBalls()
  ballCount.value = 0
}

function handleTogglePause() {
  paused.value = !paused.value
}
</script>

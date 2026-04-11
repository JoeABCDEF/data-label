<template>
  <div class="flex flex-col h-screen overflow-hidden">
    <ControlBar
      :ball-count="ballCount"
      :is-paused="isPaused"
      @toggle-pause="togglePause"
      @reset="reset"
    />
    <div class="flex-1 relative">
      <GameCanvas
        :balls="balls"
        :is-paused="isPaused"
        :on-add-ball="addBall"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import ControlBar from '@/components/ControlBar.vue'
import GameCanvas from '@/components/GameCanvas.vue'
import { useBalls } from '@/composables/useBalls'

const { balls, ballCount, addBall, clearAllBalls } = useBalls()
const isPaused = ref(false)

function togglePause() {
  isPaused.value = !isPaused.value
}

function reset() {
  clearAllBalls()
}
</script>

<template>
  <div class="flex items-center justify-between px-6 py-3 bg-gray-900 text-white">
    <div class="flex items-center gap-4">
      <span class="text-lg font-semibold">3D 物理弹球模拟器</span>
      <span class="bg-gray-700 px-3 py-1 rounded-full text-sm">
        球数量: {{ ballCount }} / 30
      </span>
    </div>
    <div class="flex items-center gap-3">
      <button
        class="px-4 py-2 rounded bg-amber-600 hover:bg-amber-500 transition-colors font-medium text-sm"
        @click="$emit('togglePause')"
      >
        {{ paused ? '继续' : '暂停' }}
      </button>
      <button
        class="px-4 py-2 rounded bg-red-600 hover:bg-red-500 transition-colors font-medium text-sm"
        @click="$emit('reset')"
      >
        重置
      </button>
      <button
        class="px-4 py-2 rounded bg-blue-600 hover:bg-blue-500 transition-colors font-medium text-sm"
        @click="$emit('toggleFullscreen')"
      >
        {{ isFullscreen ? '退出全屏' : '全屏' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps<{
  ballCount: number
  paused: boolean
}>()

const emit = defineEmits<{
  togglePause: []
  reset: []
  toggleFullscreen: []
}>()

const isFullscreen = ref(false)

function updateFullscreenState(): void {
  isFullscreen.value = !!document.fullscreenElement
}

function onFullscreenChange(): void {
  updateFullscreenState()
}

onMounted(() => {
  updateFullscreenState()
  document.addEventListener('fullscreenchange', onFullscreenChange)
})

onUnmounted(() => {
  document.removeEventListener('fullscreenchange', onFullscreenChange)
})
</script>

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
        @click="toggleFullscreen"
      >
        {{ isFullscreen ? '退出全屏' : '全屏' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

defineProps<{
  ballCount: number
  paused: boolean
}>()

defineEmits<{
  togglePause: []
  reset: []
}>()

const isFullscreen = ref(false)

function toggleFullscreen(): void {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
  } else {
    document.exitFullscreen()
  }
}

function handleFullscreenChange(): void {
  isFullscreen.value = !!document.fullscreenElement
}

onMounted(() => {
  document.addEventListener('fullscreenchange', handleFullscreenChange)
})

onUnmounted(() => {
  document.removeEventListener('fullscreenchange', handleFullscreenChange)
})
</script>

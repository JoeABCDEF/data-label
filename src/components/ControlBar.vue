<template>
  <div class="flex items-center justify-between bg-gray-800 px-6 py-3 shadow-lg">
    <div class="flex items-center gap-4">
      <span class="text-white text-lg font-semibold">
        当前球数: <span class="text-blue-400">{{ ballCount }}</span> / 30
      </span>
    </div>
    <div class="flex items-center gap-3">
      <button
        @click="$emit('togglePause')"
        class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md transition-colors"
      >
        {{ isPaused ? '继续' : '暂停' }}
      </button>
      <button
        @click="$emit('reset')"
        class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-md transition-colors"
      >
        重置
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  ballCount: number
  isPaused: boolean
}>()

defineEmits<{
  (e: 'togglePause'): void
  (e: 'reset'): void
}>()
</script>

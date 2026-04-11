<template>
  <div class="bg-gray-800 text-white px-6 py-4 flex items-center justify-between shadow-lg">
    <div class="flex items-center gap-4">
      <span class="text-lg font-semibold">球的数量: {{ ballCount }}</span>
    </div>
    <div class="flex items-center gap-3">
      <button
        @click="$emit('reset')"
        class="px-4 py-2 bg-red-500 hover:bg-red-600 rounded-lg font-medium transition-colors"
      >
        重置
      </button>
      <button
        @click="$emit('toggle-pause')"
        class="px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded-lg font-medium transition-colors"
      >
        {{ paused ? '继续' : '暂停' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  ballCount: number
  paused: boolean
}>()

defineEmits<{
  'reset': []
  'toggle-pause': []
}>()
</script>

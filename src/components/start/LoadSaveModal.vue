<script setup>
import { X, Trash2, Play, Clock } from 'lucide-vue-next'
import { useGameStore } from '@/stores/gameStore'

defineProps({
  visible: Boolean
})

const emit = defineEmits(['close', 'select-save'])
const gameStore = useGameStore()

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>

<template>
  <div
    v-if="visible"
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm"
  >
    <div class="w-full max-w-lg rounded-xl border border-amber-500/30 bg-slate-900 p-6 text-amber-50 shadow-2xl">
      <!-- 弹窗头部 -->
      <div class="mb-5 flex items-center justify-between border-b border-amber-500/20 pb-3">
        <h2 class="font-serif text-xl tracking-wider text-amber-400">冥想盆 · 记忆存档</h2>
        <button
          @click="emit('close')"
          class="rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-amber-300"
        >
          <X class="h-5 w-5" />
        </button>
      </div>

      <!-- 存档列表 -->
      <div v-if="gameStore.hasSaves" class="max-h-72 space-y-3 overflow-y-auto pr-1">
        <div
          v-for="save in gameStore.savesList"
          :key="save.id"
          class="flex items-center justify-between rounded-lg border border-slate-700/80 bg-slate-800/60 p-4 transition hover:border-amber-500/50"
        >
          <div>
            <div class="flex items-center gap-2">
              <span class="font-serif text-lg font-semibold text-amber-300">{{ save.playerName }}</span>
              <span class="rounded bg-amber-950 px-2 py-0.5 text-xs text-amber-400 border border-amber-500/20">
                {{ save.house }} · {{ save.year }}年级
              </span>
            </div>
            <div class="mt-1 flex items-center gap-3 text-xs text-slate-400">
              <span>章节：{{ save.chapter }}</span>
              <span class="flex items-center gap-1">
                <Clock class="h-3 w-3" /> {{ formatDate(save.updatedAt) }}
              </span>
            </div>
          </div>

          <div class="flex items-center gap-2">
            <button
              @click="emit('select-save', save)"
              class="flex items-center gap-1 rounded-lg bg-amber-600 px-3 py-1.5 text-sm font-medium text-slate-950 transition hover:bg-amber-500"
            >
              <Play class="h-4 w-4 fill-current" /> 载入
            </button>
            <button
              @click="gameStore.removeSave(save.id)"
              class="rounded-lg p-2 text-slate-400 transition hover:bg-red-950/60 hover:text-red-400"
              title="删除记忆"
            >
              <Trash2 class="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <!-- 无存档空状态 -->
      <div v-else class="py-10 text-center text-slate-400">
        <p class="font-serif text-base">冥想盆中空空如也，尚未封存任何记忆。</p>
      </div>
    </div>
  </div>
</template>

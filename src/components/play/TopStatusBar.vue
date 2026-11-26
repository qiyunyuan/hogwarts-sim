<script setup>
import { ArrowLeft, Calendar, MapPin, Coins, BookmarkCheck, Shield } from 'lucide-vue-next'

defineProps({
  save: {
    type: Object,
    required: true
  },
  isSaving: {
    type: Boolean,
    default: false
  }
})

defineEmits(['back-home', 'manual-save'])
</script>

<template>
  <header class="flex flex-wrap items-center justify-between gap-3 border-b border-amber-500/20 bg-slate-900/90 px-4 py-2.5 backdrop-blur">
    <!-- 左侧：返回 + 章节标题 -->
    <div class="flex items-center gap-3">
      <button
        type="button"
        @click="$emit('back-home')"
        class="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/70 px-2.5 py-1.5 text-xs text-slate-300 transition hover:border-amber-500/40 hover:text-amber-300"
      >
        <ArrowLeft class="h-3.5 w-3.5" />
        <span>主菜单</span>
      </button>

      <div class="hidden h-4 w-px bg-slate-700 sm:block" />

      <div class="flex items-center gap-2">
        <span class="rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-serif text-xs text-amber-300">
          {{ save.year }}年级 · {{ save.chapter }}
        </span>
      </div>
    </div>

    <!-- 中间：时间与地点 -->
    <div class="flex flex-wrap items-center gap-4 text-xs text-slate-300">
      <div class="flex items-center gap-1.5">
        <Calendar class="h-3.5 w-3.5 text-amber-400" />
        <span>{{ save.dateText }}</span>
      </div>
      <div class="flex items-center gap-1.5">
        <MapPin class="h-3.5 w-3.5 text-emerald-400" />
        <span>{{ save.location }}</span>
      </div>
    </div>

    <!-- 右侧：学院分 + 加隆 + 存档按钮 -->
    <div class="flex items-center gap-3">
      <div
        v-if="save.house && save.house !== '未分院'"
        class="hidden items-center gap-1 rounded-md border border-slate-700 bg-slate-800/60 px-2.5 py-1 text-xs text-slate-200 md:flex"
      >
        <Shield class="h-3.5 w-3.5 text-amber-400" />
        <span>学院分：{{ save.stats?.housePoints ?? 0 }}</span>
      </div>

      <div class="flex items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-950/40 px-2.5 py-1 text-xs font-medium text-amber-300">
        <Coins class="h-3.5 w-3.5 text-amber-400" />
        <span>{{ save.galleons }} 加隆</span>
      </div>

      <button
        type="button"
        @click="$emit('manual-save')"
        class="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-950/30 px-2.5 py-1.5 text-xs text-emerald-300 transition hover:bg-emerald-900/40"
      >
        <BookmarkCheck class="h-3.5 w-3.5" />
        <span>{{ isSaving ? '已保存' : '存档' }}</span>
      </button>
    </div>
  </header>
</template>

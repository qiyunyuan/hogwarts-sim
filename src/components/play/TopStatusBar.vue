<script setup>
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Coins,
  BookmarkCheck,
  Shield,
  User,
  Backpack
} from 'lucide-vue-next'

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

defineEmits(['back-home', 'manual-save', 'open-drawer'])
</script>

<template>
  <header class="shrink-0 border-b border-amber-500/20 bg-slate-900/95 px-3 py-2 backdrop-blur sm:px-4 sm:py-2.5">
    <div class="flex items-center justify-between gap-2">
      <!-- 左侧：返回 + 章节标签 -->
      <div class="flex min-w-0 items-center gap-2">
        <button
          type="button"
          @click="$emit('back-home')"
          class="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-800/70 px-2 py-1.5 text-xs text-slate-300 transition hover:border-amber-500/40 hover:text-amber-300 sm:px-2.5"
        >
          <ArrowLeft class="h-3.5 w-3.5" />
          <span class="hidden sm:inline">主菜单</span>
        </button>

        <span class="truncate rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-serif text-xs text-amber-300">
          {{ save.year }}年级 · {{ save.chapter }}
        </span>
      </div>

      <!-- 中间（PC端单行展示时间地点） -->
      <div class="hidden items-center gap-4 text-xs text-slate-300 lg:flex">
        <div class="flex items-center gap-1.5">
          <Calendar class="h-3.5 w-3.5 text-amber-400" />
          <span>{{ save.dateText }}</span>
        </div>
        <div class="flex items-center gap-1.5">
          <MapPin class="h-3.5 w-3.5 text-emerald-400" />
          <span>{{ save.location }}</span>
        </div>
      </div>

      <!-- 右侧：手机端抽屉按钮 + 加隆 + 存档 -->
      <div class="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
        <!-- 手机端专用：打开巫师属性抽屉 -->
        <button
          type="button"
          @click="$emit('open-drawer', 'character')"
          class="inline-flex items-center gap-1 rounded-lg border border-amber-500/30 bg-slate-800/80 px-2 py-1.5 text-xs text-amber-200 transition hover:bg-slate-800 lg:hidden"
        >
          <User class="h-3.5 w-3.5 text-amber-400" />
          <span>巫师</span>
        </button>

        <!-- 手机端专用：打开行囊/魔咒抽屉 -->
        <button
          type="button"
          @click="$emit('open-drawer', 'bag')"
          class="inline-flex items-center gap-1 rounded-lg border border-sky-500/30 bg-slate-800/80 px-2 py-1.5 text-xs text-sky-200 transition hover:bg-slate-800 lg:hidden"
        >
          <Backpack class="h-3.5 w-3.5 text-sky-400" />
          <span>行囊</span>
        </button>

        <!-- 学院分（中大屏显示） -->
        <div
          v-if="save.house && save.house !== '未分院'"
          class="hidden items-center gap-1 rounded-md border border-slate-700 bg-slate-800/60 px-2.5 py-1 text-xs text-slate-200 md:flex"
        >
          <Shield class="h-3.5 w-3.5 text-amber-400" />
          <span>学院分：{{ save.stats?.housePoints ?? 0 }}</span>
        </div>

        <!-- 加隆（平板及以上显示在顶栏，手机端避免顶栏过挤） -->
        <div class="hidden items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-950/40 px-2.5 py-1 text-xs font-medium text-amber-300 sm:flex">
          <Coins class="h-3.5 w-3.5 text-amber-400" />
          <span>{{ save.galleons }} 加隆</span>
        </div>

        <!-- 存档按钮 -->
        <button
          type="button"
          @click="$emit('manual-save')"
          class="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-950/30 px-2 py-1.5 text-xs text-emerald-300 transition hover:bg-emerald-900/40 sm:px-2.5"
        >
          <BookmarkCheck class="h-3.5 w-3.5" />
          <span class="hidden sm:inline">{{ isSaving ? '已保存' : '存档' }}</span>
        </button>
      </div>
    </div>

    <!-- 手机端精简第二行：仅保留时间、地点、加隆 -->
    <div class="mt-1.5 flex items-center justify-between border-t border-slate-800/80 pt-1.5 text-[11px] text-slate-400 lg:hidden">
      <div class="flex min-w-0 items-center gap-3">
        <span class="flex shrink-0 items-center gap-1">
          <Calendar class="h-3 w-3 text-amber-400" />
          {{ save.dateText }}
        </span>
        <span class="flex truncate items-center gap-1">
          <MapPin class="h-3 w-3 shrink-0 text-emerald-400" />
          <span class="truncate">{{ save.location }}</span>
        </span>
      </div>
      <span class="flex shrink-0 items-center gap-1 font-medium text-amber-300 sm:hidden">
        <Coins class="h-3 w-3 text-amber-400" />
        {{ save.galleons }}G
      </span>
    </div>
  </header>
</template>

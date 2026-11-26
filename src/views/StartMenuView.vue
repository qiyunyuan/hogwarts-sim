<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Sparkles, Play, FolderOpen, Settings } from 'lucide-vue-next'
import { useGameStore } from '@/stores/gameStore'
import MagicParticles from '@/components/start/MagicParticles.vue'
import LoadSaveModal from '@/components/start/LoadSaveModal.vue'
import ApiSettingsModal from '@/components/start/ApiSettingsModal.vue'

const router = useRouter()
const gameStore = useGameStore()
const showLoadModal = ref(false)
const showApiModal = ref(false)

onMounted(() => {
  // 进入开始界面时检查本地 IndexedDB 是否有存档
  gameStore.fetchSaves()
})

// 点击【开始新旅程】
function handleNewGame() {
  router.push('/create')
}

// 点击【继续旅程】（直接读取最新存档）
function handleContinueGame() {
  if (!gameStore.latestSave) return
  gameStore.loadGame(gameStore.latestSave)
  router.push('/play')
}

// 从弹窗选择特定存档进入
function handleSelectSave(save) {
  gameStore.loadGame(save)
  showLoadModal.value = false
  router.push('/play')
}
</script>

<template>
  <main class="relative flex min-h-screen flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-slate-950 via-[#0d1326] to-slate-950 px-4 py-14 text-amber-50 select-none">
    <!-- 背景光影装饰 -->
    <div class="pointer-events-none absolute top-1/4 h-96 w-96 rounded-full bg-amber-500/10 blur-[120px]" />
    <MagicParticles />

    <!-- 顶部版本号 / 开发标识 -->
    <header class="z-10 text-xs tracking-[0.3em] text-amber-400/60 uppercase">
      Hogwarts Life Simulator · Dev Build
    </header>

    <!-- 中央主标题区 -->
    <section class="z-10 flex flex-col items-center text-center">
      <div class="mb-3 flex items-center gap-2 text-amber-400/80">
        <span class="h-[1px] w-12 bg-gradient-to-r from-transparent to-amber-400/60" />
        <Sparkles class="h-5 w-5" />
        <span class="h-[1px] w-12 bg-gradient-to-l from-transparent to-amber-400/60" />
      </div>

      <h1 class="font-serif text-5xl font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-amber-400 to-amber-600 drop-shadow-[0_4px_20px_rgba(245,158,11,0.25)] sm:text-6xl">
        霍格沃茨模拟器
      </h1>
      <p class="mt-3 font-serif text-sm tracking-[0.25em] text-slate-400">
        DRACO DORMIENS NUNQUAM TITILLANDUS
      </p>

      <!-- 菜单按钮组 -->
      <nav class="mt-14 flex w-64 flex-col gap-4">
        <!-- 继续游戏（开发阶段无存档时自动置灰禁用） -->
        <button
          :disabled="!gameStore.hasSaves"
          @click="handleContinueGame"
          class="group relative flex items-center justify-center gap-3 rounded-lg border px-6 py-3.5 font-serif text-lg tracking-widest transition-all duration-300"
          :class="
            gameStore.hasSaves
              ? 'border-amber-400/60 bg-amber-500/15 text-amber-200 shadow-[0_0_20px_rgba(245,158,11,0.15)] hover:border-amber-300 hover:bg-amber-500/25 hover:scale-[1.02]'
              : 'cursor-not-allowed border-slate-800 bg-slate-900/40 text-slate-600'
          "
        >
          <Play class="h-5 w-5" />
          <span>继续旅程</span>
        </button>

        <!-- 开始新游戏 -->
        <button
          @click="handleNewGame"
          class="group relative flex items-center justify-center gap-3 rounded-lg border border-amber-500/40 bg-slate-900/80 px-6 py-3.5 font-serif text-lg tracking-widest text-amber-100 transition-all duration-300 hover:border-amber-400 hover:bg-amber-950/40 hover:text-amber-300 hover:scale-[1.02]"
        >
          <Sparkles class="h-5 w-5 text-amber-400 transition-transform group-hover:rotate-12" />
          <span>开始新游戏</span>
        </button>

        <!-- 读取存档 -->
        <button
          @click="showLoadModal = true"
          class="flex items-center justify-center gap-3 rounded-lg border border-slate-700/70 bg-slate-900/50 px-6 py-3 font-serif text-base tracking-widest text-slate-300 transition-all duration-300 hover:border-amber-500/40 hover:text-amber-200"
        >
          <FolderOpen class="h-4 w-4 text-slate-400" />
          <span>读取记忆</span>
        </button>

        <!-- 游戏设置（预留入口） -->
        <button
          @click="showApiModal = true"
          class="flex items-center justify-center gap-3 rounded-lg border border-transparent px-6 py-2.5 font-serif text-sm tracking-widest text-slate-400 transition hover:text-amber-200"
        >
          <Settings class="h-4 w-4" />
          <span>魔法设置</span>
        </button>
      </nav>
    </section>

    <!-- 底部版权/提示 -->
    <footer class="z-10 text-xs text-slate-500">
      本地存档驱动 · IndexedDB Ready
    </footer>

    <!-- 读取存档弹窗 -->
    <LoadSaveModal
      :visible="showLoadModal"
      @close="showLoadModal = false"
      @select-save="handleSelectSave"
    />
  </main>


  <ApiSettingsModal
    :visible="showApiModal"
    @close="showApiModal = false"
  />
</template>

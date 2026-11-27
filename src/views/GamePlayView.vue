<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { X } from 'lucide-vue-next'
import { useGameStore } from '@/stores/gameStore'
import { useApiStore } from '@/stores/apiStore'
import { storyEngineService } from '@/services/storyEngineService'

import TopStatusBar from '@/components/play/TopStatusBar.vue'
import CharacterSidebar from '@/components/play/CharacterSidebar.vue'
import StoryFeed from '@/components/play/StoryFeed.vue'
import ActionPanel from '@/components/play/ActionPanel.vue'
import RightDrawerTabs from '@/components/play/RightDrawerTabs.vue'

const router = useRouter()
const gameStore = useGameStore()
const apiStore = useApiStore()

const animateLatestId = ref('')
const errorMessage = ref('')
const isManualSaving = ref(false)

// 手机端抽屉状态：null | 'character' | 'bag'
const mobileDrawer = ref(null)

onMounted(async () => {
  if (apiStore.profiles.length === 0) {
    await apiStore.initProfiles()
  }
  if (!gameStore.currentSave) {
    await gameStore.fetchSaves()
    if (gameStore.latestSave) {
      gameStore.loadGame(gameStore.latestSave)
    } else {
      router.replace('/')
      return
    }
  }

  if (gameStore.currentSave.storyLogs.length === 0) {
    await runTurn('')
  }
})

async function runTurn(playerAction) {
  if (!gameStore.currentSave || gameStore.isGeneratingTurn) return

  errorMessage.value = ''
  gameStore.isGeneratingTurn = true

  try {
    const historySnapshot = [...gameStore.currentSave.storyLogs]
    const result = await storyEngineService.generateNextTurn({
      apiProfile: apiStore.activeProfile || null,
      saveData: gameStore.currentSave,
      historyLogs: historySnapshot,
      playerAction
    })

    if (playerAction) {
      gameStore.appendStoryLog({
        role: 'player',
        content: playerAction
      })
    }

    gameStore.appendStoryLog({
      role: 'narrator',
      content: result.story
    })

    const latestLog =
      gameStore.currentSave.storyLogs[gameStore.currentSave.storyLogs.length - 1]
    animateLatestId.value = latestLog?.id || ''

    gameStore.currentSave.currentOptions = Array.isArray(result.options)
      ? result.options
      : []
    gameStore.applyTurnStateChanges(result.stateChanges)

    await gameStore.persistCurrentSave()
  } catch (err) {
    errorMessage.value = err.message || '魔法推演受阻，请检查 API 设置或稍后重试。'
  } finally {
    gameStore.isGeneratingTurn = false
  }
}

async function handleEditEntry({ id, content }) {
  await gameStore.updateStoryEntryContent(id, content)
}

async function handleRegenerateEntry(targetId) {
  if (!gameStore.currentSave || gameStore.isGeneratingTurn) return
  const logs = gameStore.currentSave.storyLogs
  const targetIndex = logs.findIndex((item) => item.id === targetId)
  if (targetIndex === -1) return

  const prevEntry = targetIndex > 0 ? logs[targetIndex - 1] : null
  const actionToRetry = prevEntry && prevEntry.role === 'player' ? prevEntry.content : ''

  const cutIndex = actionToRetry ? targetIndex - 1 : targetIndex
  gameStore.currentSave.storyLogs = logs.slice(0, cutIndex)

  await runTurn(actionToRetry)
}

async function handleManualSave() {
  await gameStore.persistCurrentSave()
  isManualSaving.value = true
  setTimeout(() => {
    isManualSaving.value = false
  }, 1500)
}
</script>

<template>
  <div
    v-if="gameStore.currentSave"
    class="flex h-dvh flex-col overflow-hidden bg-slate-950 text-slate-100"
  >
    <!-- 1. 顶部状态栏 -->
    <TopStatusBar
      :save="gameStore.currentSave"
      :is-saving="isManualSaving"
      @back-home="router.push('/')"
      @manual-save="handleManualSave"
      @open-drawer="mobileDrawer = $event"
    />

    <!-- 2. 主体工作区：手机端纯剧情+行动；PC端三栏并行 -->
    <div class="relative flex flex-1 overflow-hidden">
      <!-- PC 端左侧：巫师属性栏 -->
      <div class="hidden lg:flex lg:w-72 lg:shrink-0 lg:border-r lg:border-amber-500/15">
        <CharacterSidebar :save="gameStore.currentSave" />
      </div>

      <!-- 中间：核心叙事区 + 底部行动面板（手机端占满 100% 剩余高度） -->
      <main class="flex min-h-0 flex-1 flex-col overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900/40 to-slate-950">
        <!-- 错误提示横幅 -->
        <div
          v-if="errorMessage"
          class="mx-3 mt-2 flex items-center justify-between rounded-lg border border-rose-500/40 bg-rose-950/60 px-3 py-2 text-xs text-rose-200 sm:mx-8 sm:mt-3 sm:px-4"
        >
          <span>{{ errorMessage }}</span>
          <button
            type="button"
            @click="errorMessage = ''"
            class="ml-3 shrink-0 underline hover:text-white"
          >
            关闭
          </button>
        </div>

        <!-- 剧情记录流 -->
        <StoryFeed
          :logs="gameStore.currentSave.storyLogs"
          :is-generating="gameStore.isGeneratingTurn"
          :player-name="gameStore.currentSave.playerName"
          :animate-latest-id="animateLatestId"
          @edit-entry="handleEditEntry"
          @regenerate-entry="handleRegenerateEntry"
          @typing-done="animateLatestId = ''"
        />

        <!-- 底部行动抉择区 -->
        <ActionPanel
          :options="gameStore.currentSave.currentOptions"
          :disabled="gameStore.isGeneratingTurn"
          @submit-action="runTurn"
        />
      </main>

      <!-- PC 端右侧：行囊 / 魔咒 / 人物 -->
      <div class="hidden lg:flex lg:w-72 lg:shrink-0 lg:border-l lg:border-amber-500/15">
        <RightDrawerTabs
          :inventory="gameStore.currentSave.inventory"
          :spells="gameStore.currentSave.spells"
          :relationships="gameStore.currentSave.relationships"
        />
      </div>

      <!-- 手机端抽屉遮罩与弹出层（仅 lg 以下生效） -->
      <Teleport to="body">
        <div
          v-if="mobileDrawer"
          class="fixed inset-0 z-50 flex flex-col justify-end bg-slate-950/75 backdrop-blur-xs lg:hidden"
          @click.self="mobileDrawer = null"
        >
          <div class="flex max-h-[82dvh] w-full flex-col overflow-hidden rounded-t-2xl border-t border-amber-500/30 bg-slate-900 shadow-2xl">
            <!-- 抽屉顶部栏 -->
            <div class="flex items-center justify-between border-b border-slate-800 px-4 py-3">
              <span class="font-serif text-sm font-semibold text-amber-200">
                {{ mobileDrawer === 'character' ? '巫师档案与状态' : '行囊 · 魔咒 · 人物' }}
              </span>
              <button
                type="button"
                @click="mobileDrawer = null"
                class="rounded-lg border border-slate-700 bg-slate-800 p-1.5 text-slate-300 hover:text-white"
              >
                <X class="h-4 w-4" />
              </button>
            </div>

            <!-- 抽屉内容区 -->
            <div class="flex-1 overflow-y-auto">
              <CharacterSidebar
                v-if="mobileDrawer === 'character'"
                :save="gameStore.currentSave"
              />
              <RightDrawerTabs
                :inventory="gameStore.currentSave.inventory"
                :spells="gameStore.currentSave.spells"
                :relationships="gameStore.currentSave.relationships"
                :world-map="gameStore.currentSave.worldMap"
                :current-location="gameStore.currentSave.location"
                @select-location="(loc) => { gameStore.currentSave.location = loc; gameStore.persistCurrentSave() }"
              />
            </div>
          </div>
        </div>
      </Teleport>
    </div>
  </div>
</template>
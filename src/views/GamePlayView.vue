<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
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

onMounted(async () => {
  // 确保刷新页面时也能从 IndexedDB 恢复 API 配置
  if (apiStore.profiles.length === 0) {
    await apiStore.initProfiles()
  }
  // 若刷新页面导致内存状态丢失，尝试自动加载最近存档或跳回首页
  if (!gameStore.currentSave) {
    await gameStore.fetchSaves()
    if (gameStore.latestSave) {
      gameStore.loadGame(gameStore.latestSave)
    } else {
      router.replace('/')
      return
    }
  }

  // 如果是刚创建的新存档（剧情记录为空），自动生成第一幕序章
  if (gameStore.currentSave.storyLogs.length === 0) {
    await runTurn('')
  }
})

/**
 * 执行一回合 AI 剧情推演
 */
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

    // 若有玩家行动，先写入玩家气泡
    if (playerAction) {
      gameStore.appendStoryLog({
        role: 'player',
        content: playerAction
      })
    }

    // 写入 AI 旁白回复
    gameStore.appendStoryLog({
      role: 'narrator',
      content: result.story
    })

    const latestLog =
      gameStore.currentSave.storyLogs[gameStore.currentSave.storyLogs.length - 1]
    animateLatestId.value = latestLog?.id || ''

    // 更新推荐选项与角色状态数值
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

/**
 * 处理玩家手动编辑某段剧情
 */
async function handleEditEntry({ id, content }) {
  await gameStore.updateStoryEntryContent(id, content)
}

/**
 * 处理重新生成某条旁白：
 * 找到该条旁白前的最后一次玩家行动，截断该旁白及之后的所有记录，重新请求 AI
 */
async function handleRegenerateEntry(targetId) {
  if (!gameStore.currentSave || gameStore.isGeneratingTurn) return
  const logs = gameStore.currentSave.storyLogs
  const targetIndex = logs.findIndex((item) => item.id === targetId)
  if (targetIndex === -1) return

  // 检查该旁白紧邻的前一条是否为玩家行动
  const prevEntry = targetIndex > 0 ? logs[targetIndex - 1] : null
  const actionToRetry = prevEntry && prevEntry.role === 'player' ? prevEntry.content : ''

  // 截断位置：如果前一条是玩家行动，连同它一起截断（runTurn 会重新写入一次）；否则从 targetIndex 截断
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
    class="flex h-screen flex-col overflow-hidden bg-slate-950 text-slate-100"
  >
    <!-- 1. 顶部状态栏 -->
    <TopStatusBar
      :save="gameStore.currentSave"
      :is-saving="isManualSaving"
      @back-home="router.push('/')"
      @manual-save="handleManualSave"
    />

    <!-- 2. 主体三栏工作区 -->
    <div class="flex flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
      <!-- 左侧：巫师属性与状态栏 -->
      <CharacterSidebar :save="gameStore.currentSave" />

      <!-- 中间：核心叙事区 + 底部行动面板 -->
      <main class="flex min-h-[60vh] flex-1 flex-col overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900/40 to-slate-950">
        <!-- 错误提示横幅 -->
        <div
          v-if="errorMessage"
          class="mx-4 mt-3 flex items-center justify-between rounded-lg border border-rose-500/40 bg-rose-950/60 px-4 py-2 text-xs text-rose-200 sm:mx-8"
        >
          <span>{{ errorMessage }}</span>
          <button
            type="button"
            @click="errorMessage = ''"
            class="ml-3 underline hover:text-white"
          >
            关闭
          </button>
        </div>

        <!-- 剧情记录流（含修改/重新生成） -->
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

      <!-- 右侧：行囊 / 魔咒 / 人物关系抽屉 -->
      <RightDrawerTabs
        :inventory="gameStore.currentSave.inventory"
        :spells="gameStore.currentSave.spells"
        :relationships="gameStore.currentSave.relationships"
      />
    </div>
  </div>
</template>

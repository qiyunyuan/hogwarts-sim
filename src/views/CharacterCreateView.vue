<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, Wand2, ScrollText, AlertCircle, CheckCircle2 } from 'lucide-vue-next'
import { useApiStore } from '@/stores/apiStore'
import { useGameStore } from '@/stores/gameStore'
import {
  createDefaultCharacterData,
  WEALTH_LEVELS,
  BASE_ATTRIBUTES,
  PERSONALITY_AXES,
  ATTRIBUTE_TOTAL_POINTS,
  TRAIT_CATEGORIES
} from '@/constants/characterPresets'
import { characterGeneratorService } from '@/services/characterGeneratorService'
import FamilySection from '@/components/create/FamilySection.vue'
import ParentsSection from '@/components/create/ParentsSection.vue'
import ProtagonistSection from '@/components/create/ProtagonistSection.vue'

const router = useRouter()
const apiStore = useApiStore()
const gameStore = useGameStore()

const characterData = ref(createDefaultCharacterData())

const locks = reactive({
  family: false,
  father: false,
  mother: false,
  protagonist: false,
  map: false
})

const customPrompt = ref('')
const isGenerating = ref(false)
const generateError = ref('')
const isSubmitting = ref(false)

onMounted(async () => {
  if (apiStore.profiles.length === 0) {
    await apiStore.initProfiles()
  }
})

const isAllLocked = computed(() => Object.values(locks).every(Boolean))
const lockedCount = computed(() => Object.values(locks).filter(Boolean).length)

const totalAttrPoints = computed(() =>
  Object.values(characterData.value.protagonist.attributes).reduce((s, v) => s + Number(v || 0), 0)
)
const isPointsValid = computed(() => totalAttrPoints.value === ATTRIBUTE_TOTAL_POINTS)

const isFormValid = computed(() => {
  return (
    Boolean(characterData.value.family.surname.trim()) &&
    Boolean(characterData.value.protagonist.firstName.trim()) &&
    isPointsValid.value
  )
})

const initialGalleons = computed(() => {
  const found = WEALTH_LEVELS.find((w) => w.value === characterData.value.family.wealth)
  return found ? found.galleons : 50
})

async function handleGenerateAll() {
  if (isAllLocked.value) return
  isGenerating.value = true
  generateError.value = ''

  try {
    characterData.value = await characterGeneratorService.generateCharacter({
      apiProfile: apiStore.isReady ? apiStore.activeProfile : null,
      currentData: characterData.value,
      locks: { ...locks },
      customPrompt: customPrompt.value
    })
  } catch (err) {
    generateError.value = err.message || '生成失败，请检查接口配置或重试'
  } finally {
    isGenerating.value = false
  }
}

async function handleRegenerateSingle(targetKey) {
  if (locks[targetKey]) return
  isGenerating.value = true
  generateError.value = ''

  const tempLocks = {
    family: true,
    father: true,
    mother: true,
    protagonist: true,
    map: true,
    [targetKey]: false
  }

  try {
    characterData.value = await characterGeneratorService.generateCharacter({
      apiProfile: apiStore.isReady ? apiStore.activeProfile : null,
      currentData: characterData.value,
      locks: tempLocks,
      customPrompt: customPrompt.value
    })
  } catch (err) {
    generateError.value = err.message || '局部重新生成失败'
  } finally {
    isGenerating.value = false
  }
}

async function handleConfirmCreate() {
  if (!isFormValid.value || isSubmitting.value) return
  isSubmitting.value = true

  try {
    const fullName = `${characterData.value.protagonist.firstName.trim()}·${characterData.value.family.surname.trim()}`
    await gameStore.startNewGame({
      playerName: fullName,
      galleons: initialGalleons.value,
      profile: JSON.parse(JSON.stringify(characterData.value))
    })
    router.push('/play')
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-gradient-to-b from-slate-950 via-[#0d1326] to-slate-950 text-amber-50">
    <header class="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
      <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div class="flex items-center gap-3">
          <button
            type="button"
            @click="router.push('/')"
            class="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-1.5 text-xs text-slate-300 transition hover:border-amber-500/40 hover:text-amber-200"
          >
            <ArrowLeft class="h-4 w-4" />
            <span>返回主菜单</span>
          </button>
          <div>
            <h1 class="font-serif text-lg font-bold tracking-wider text-amber-300">创建角色 · 出生养成开局</h1>
            <p class="text-[11px] text-slate-400">
              当前引擎：
              <span v-if="apiStore.isReady" class="text-emerald-400">
                AI 生成 ({{ apiStore.activeProfile.selectedModel }})
              </span>
              <span v-else class="text-amber-400/80">本地离线随机生成</span>
            </p>
          </div>
        </div>

        <div class="flex flex-1 flex-wrap items-center justify-end gap-2.5 sm:max-w-xl">
          <input
            v-model="customPrompt"
            type="text"
            placeholder="可选灵感：如 隐世巫师世家 / 麻瓜小镇工程师家庭..."
            class="min-w-[200px] flex-1 rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-2 text-xs text-amber-50 placeholder-slate-500 focus:border-amber-400 focus:outline-none"
          />

          <button
            type="button"
            :disabled="isGenerating || isAllLocked"
            @click="handleGenerateAll"
            class="flex items-center gap-2 rounded-lg border border-amber-400/60 bg-gradient-to-r from-amber-600/30 to-amber-500/20 px-4 py-2 font-serif text-sm font-medium text-amber-200 transition hover:border-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Wand2 :class="{ 'animate-spin': isGenerating }" class="h-4 w-4" />
            <span>
              {{
                isGenerating
                  ? '生成中...'
                  : lockedCount > 0
                    ? `一键生成未锁定 (${5 - lockedCount}/5)`
                    : 'AI 一键生成全套档案'
              }}
            </span>
          </button>
        </div>
      </div>

      <div
        v-if="generateError"
        class="flex items-center gap-2 border-t border-rose-500/30 bg-rose-950/60 px-6 py-2 text-xs text-rose-200"
      >
        <AlertCircle class="h-4 w-4 shrink-0 text-rose-400" />
        <span>{{ generateError }}</span>
      </div>
    </header>

    <main class="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
      <div class="space-y-6 lg:col-span-8">
        <FamilySection
          v-model="characterData.family"
          v-model:mapData="characterData.map"
          :locked="locks.family"
          :is-generating="isGenerating"
          @toggle-lock="locks.family = !locks.family"
          @regenerate-single="handleRegenerateSingle('family')"
        />

        <ParentsSection
          v-model="characterData.parents"
          :father-locked="locks.father"
          :mother-locked="locks.mother"
          :is-generating="isGenerating"
          @toggle-father-lock="locks.father = !locks.father"
          @toggle-mother-lock="locks.mother = !locks.mother"
          @regenerate-father="handleRegenerateSingle('father')"
          @regenerate-mother="handleRegenerateSingle('mother')"
        />

        <ProtagonistSection
          v-model="characterData.protagonist"
          v-model:parentsData="characterData.parents"
          :surname="characterData.family.surname"
          :locked="locks.protagonist"
          :is-generating="isGenerating"
          @toggle-lock="locks.protagonist = !locks.protagonist"
          @regenerate-single="handleRegenerateSingle('protagonist')"
        />
      </div>

      <!-- 右侧实时预览 -->
      <aside class="lg:col-span-4">
        <div class="sticky top-24 space-y-4">
          <div class="rounded-xl border border-amber-500/30 bg-slate-900/80 p-5 shadow-xl space-y-4">
            <div class="flex items-center justify-between border-b border-slate-800 pb-3">
              <div class="flex items-center gap-2">
                <ScrollText class="h-5 w-5 text-amber-400" />
                <h3 class="font-serif text-base font-bold text-amber-200">档案预览</h3>
              </div>
              <span class="text-xs text-slate-400">已锁定 {{ lockedCount }}/5</span>
            </div>

            <div class="rounded-lg bg-slate-950/70 p-3.5 text-xs space-y-1">
              <div class="flex items-baseline justify-between">
                <span class="font-serif text-lg font-bold text-amber-300">
                  {{ characterData.protagonist.firstName || '未命名' }}·{{ characterData.family.surname || '氏' }}
                </span>
                <span class="text-slate-400">
                  {{ characterData.protagonist.gender }} · {{ characterData.protagonist.bloodStatus }}
                </span>
              </div>
              <div class="text-slate-400">出生：{{ characterData.protagonist.birthDate || '未定' }}</div>
              <div class="flex justify-between text-slate-400">
                <span>家境：{{ characterData.family.wealth }}</span>
                <span class="text-amber-400">初始 {{ initialGalleons }} 加隆</span>
              </div>
            </div>

            <div class="border-t border-slate-800 pt-3">
              <div class="mb-2 text-xs font-medium text-slate-400">基础属性</div>
              <div class="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                <div v-for="attr in BASE_ATTRIBUTES" :key="attr.key" class="flex justify-between">
                  <span class="text-slate-400">{{ attr.label }}{{ attr.hidden ? '(隐)' : '' }}</span>
                  <span class="font-mono text-amber-200">{{ characterData.protagonist.attributes[attr.key] }}/10</span>
                </div>
              </div>
            </div>

            <div class="border-t border-slate-800 pt-3">
              <div class="mb-2 text-xs font-medium text-slate-400">八维性格（初始）</div>
              <div class="space-y-1 text-xs">
                <div v-for="axis in PERSONALITY_AXES" :key="axis.key" class="flex justify-between">
                  <span class="text-slate-400">{{ axis.leftLabel }}/{{ axis.rightLabel }}</span>
                  <span class="font-mono text-amber-300">{{ characterData.protagonist.personality[axis.key] }}</span>
                </div>
              </div>
            </div>

            <div class="border-t border-slate-800 pt-3">
              <div class="mb-1.5 text-xs font-medium text-slate-400">
                先天特质（{{ (characterData.protagonist.traits || []).length }}）
              </div>
              <div v-if="(characterData.protagonist.traits || []).length === 0" class="text-xs text-slate-500">
                无
              </div>
              <div v-else class="flex flex-wrap gap-1.5">
                <span
                  v-for="t in characterData.protagonist.traits"
                  :key="t.id"
                  class="rounded border px-2 py-0.5 text-[11px]"
                  :class="TRAIT_CATEGORIES[t.category]?.badgeClass"
                >
                  {{ t.name }}
                </span>
              </div>
            </div>

            <div class="border-t border-slate-800 pt-3 text-xs text-slate-400">
              地图节点：家里 {{ (characterData.map.homeMap || []).length }} 处 · 周围
              {{ (characterData.map.neighborhoodMap || []).length }} 处
            </div>
          </div>

          <div v-if="!isPointsValid" class="rounded-lg border border-amber-500/40 bg-amber-950/40 p-3 text-xs text-amber-200">
            基础属性总点需为 {{ ATTRIBUTE_TOTAL_POINTS }} 点（当前 {{ totalAttrPoints }}）。
          </div>

          <button
            type="button"
            :disabled="!isFormValid || isSubmitting"
            @click="handleConfirmCreate"
            class="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-400 bg-gradient-to-r from-amber-500 to-amber-600 px-6 py-3.5 font-serif text-base font-bold tracking-widest text-slate-950 transition hover:from-amber-400 hover:to-amber-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CheckCircle2 class="h-5 w-5" />
            <span>{{ isSubmitting ? '正在创建...' : '确认档案 · 开启养成' }}</span>
          </button>
        </div>
      </aside>
    </main>
  </div>
</template>

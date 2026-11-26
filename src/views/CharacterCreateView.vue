<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  ArrowLeft,
  Sparkles,
  Wand2,
  ScrollText,
  AlertCircle,
  CheckCircle2,
  Lock
} from 'lucide-vue-next'
import { useApiStore } from '@/stores/apiStore'
import { useGameStore } from '@/stores/gameStore'
import {
  createDefaultCharacterData,
  WEALTH_LEVELS,
  BASE_ATTRIBUTES,
  PERSONALITY_AXES,
  ATTRIBUTE_TOTAL_POINTS
} from '@/constants/characterPresets'
import { characterGeneratorService } from '@/services/characterGeneratorService'
import FamilySection from '@/components/create/FamilySection.vue'
import ParentsSection from '@/components/create/ParentsSection.vue'
import ProtagonistSection from '@/components/create/ProtagonistSection.vue'
import MemorySection from '@/components/create/MemorySection.vue'

const router = useRouter()
const apiStore = useApiStore()
const gameStore = useGameStore()

// 角色完整表单状态
const characterData = ref(createDefaultCharacterData())

// 各模块独立锁定状态
const locks = reactive({
  family: false,
  father: false,
  mother: false,
  protagonist: false,
  memory: false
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

// 计算当前是否已全部锁定
const isAllLocked = computed(() => Object.values(locks).every(Boolean))

// 计算已锁定板块数量
const lockedCount = computed(() => Object.values(locks).filter(Boolean).length)

// 校验基础属性总点数是否合法
const totalAttrPoints = computed(() =>
  Object.values(characterData.value.protagonist.attributes).reduce((s, v) => s + Number(v || 0), 0)
)
const isPointsValid = computed(() => totalAttrPoints.value === ATTRIBUTE_TOTAL_POINTS)

// 校验必填姓名是否已填写
const isFormValid = computed(() => {
  return (
    Boolean(characterData.value.family.surname.trim()) &&
    Boolean(characterData.value.protagonist.firstName.trim()) &&
    isPointsValid.value
  )
})

// 根据家境自动匹配初始加隆
const initialGalleons = computed(() => {
  const found = WEALTH_LEVELS.find((w) => w.value === characterData.value.family.wealth)
  return found ? found.galleons : 50
})

// 一次性生成（自动跳过已锁定的模块）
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
    generateError.value = err.message || '魔法生成失败，请检查接口配置或重试'
  } finally {
    isGenerating.value = false
  }
}

// 仅重新生成某一个指定模块（临时将其余模块视为锁定）
async function handleRegenerateSingle(targetKey) {
  if (locks[targetKey]) return
  isGenerating.value = true
  generateError.value = ''

  const tempLocks = {
    family: true,
    father: true,
    mother: true,
    protagonist: true,
    memory: true,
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

// 完成创建并写入 IndexedDB，进入游戏主界面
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
    <!-- 顶部导航与 AI 一键生成控制台 -->
    <header class="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
      <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div class="flex items-center gap-3">
          <button
            type="button"
            @click="router.push('/')"
            class="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-1.5 text-xs text-slate-300 transition hover:border-amber-500/40 hover:text-amber-200"
          >
            <ArrowLeft class="h-4 w-4"/>
            <span>返回主菜单</span>
          </button>
          <div>
            <h1 class="font-serif text-lg font-bold tracking-wider text-amber-300">
              霍格沃茨新生入学登记
            </h1>
            <p class="text-[11px] text-slate-400">
              当前生成引擎：
              <span v-if="apiStore.isReady" class="text-emerald-400">
                AI 魔法契约 ({{ apiStore.activeProfile.selectedModel }})
              </span>
              <span v-else class="text-amber-400/80">
                内置预言球（未配置 API 时自动启用离线随机）
              </span>
            </p>
          </div>
        </div>

        <!-- 灵感输入 + 生成触发区 -->
        <div class="flex flex-1 flex-wrap items-center justify-end gap-2.5 sm:max-w-xl">
          <input
            v-model="customPrompt"
            type="text"
            placeholder="可选灵感关键词：如 隐世炼金术世家 / 麻瓜孤儿院长大..."
            class="min-w-[200px] flex-1 rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-2 text-xs text-amber-50 placeholder-slate-500 focus:border-amber-400 focus:outline-none"
          />

          <button
            type="button"
            :disabled="isGenerating || isAllLocked"
            @click="handleGenerateAll"
            class="flex items-center gap-2 rounded-lg border border-amber-400/60 bg-gradient-to-r from-amber-600/30 to-amber-500/20 px-4 py-2 font-serif text-sm font-medium text-amber-200 shadow-[0_0_15px_rgba(245,158,11,0.15)] transition hover:border-amber-300 hover:bg-amber-500/30 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Wand2 :class="{ 'animate-spin': isGenerating }" class="h-4 w-4"/>
            <span>
              {{
                isGenerating
                  ? '占卜生成中...'
                  : lockedCount > 0
                    ? `重抽未锁定项 (${5 - lockedCount}/5)`
                    : 'AI 一键生成全套档案'
              }}
            </span>
          </button>
        </div>
      </div>

      <!-- 错误提示条 -->
      <div
        v-if="generateError"
        class="border-t border-rose-500/30 bg-rose-950/60 px-6 py-2 text-xs text-rose-200 flex items-center gap-2"
      >
        <AlertCircle class="h-4 w-4 shrink-0 text-rose-400"/>
        <span>{{ generateError }}</span>
      </div>
    </header>

    <!-- 主体双栏布局 -->
    <main class="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
      <!-- 左侧：四大编辑与局部锁定模块（占 8 列） -->
      <div class="space-y-6 lg:col-span-8">
        <FamilySection :is-generating="isGenerating" :locked="locks.family" @regenerate-single="handleRegenerateSingle('family')" @toggle-lock="locks.family = !locks.family" v-model="characterData.family"/>

        <ParentsSection :father-locked="locks.father" :is-generating="isGenerating" :mother-locked="locks.mother" @regenerate-father="handleRegenerateSingle('father')" @regenerate-mother="handleRegenerateSingle('mother')" @toggle-father-lock="locks.father = !locks.father" @toggle-mother-lock="locks.mother = !locks.mother" v-model="characterData.parents"/>

        <ProtagonistSection :is-generating="isGenerating" :locked="locks.protagonist" :surname="characterData.family.surname" @regenerate-single="handleRegenerateSingle('protagonist')" @toggle-lock="locks.protagonist = !locks.protagonist" v-model="characterData.protagonist"/>

        <MemorySection :is-generating="isGenerating" :locked="locks.memory" @regenerate-single="handleRegenerateSingle('memory')" @toggle-lock="locks.memory = !locks.memory" v-model="characterData.memory"/>
      </div>

      <!-- 右侧：实时巫师档案预览与启程按钮（占 4 列） -->
      <aside class="lg:col-span-4">
        <div class="sticky top-24 space-y-4">
          <div class="rounded-xl border border-amber-500/30 bg-slate-900/80 p-5 shadow-xl">
            <div class="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
              <div class="flex items-center gap-2">
                <ScrollText class="h-5 w-5 text-amber-400"/>
                <h3 class="font-serif text-base font-bold text-amber-200">录取新生名册预览</h3>
              </div>
              <span class="text-xs text-slate-400">已锁定 {{ lockedCount }}/5 项</span>
            </div>

            <!-- 姓名与出身 -->
            <div class="mb-4 rounded-lg bg-slate-950/70 p-3.5">
              <div class="flex items-baseline justify-between">
                <span class="font-serif text-xl font-bold text-amber-300">
                  {{ characterData.protagonist.firstName || '无名' }}·{{ characterData.family.surname || '氏' }}
                </span>
                <span class="text-xs text-slate-400">
                  {{ characterData.protagonist.gender }} · {{ characterData.family.bloodStatus }}
                </span>
              </div>
              <div class="mt-1.5 flex items-center justify-between text-xs text-slate-400">
                <span>家境：{{ characterData.family.wealth }}</span>
                <span class="text-amber-400">初始金库：{{ initialGalleons }} 加隆</span>
              </div>
            </div>

            <!-- 双亲速览 -->
            <div class="mb-4 space-y-1.5 text-xs">
              <div class="flex items-center justify-between text-slate-300">
                <span class="text-slate-500">父亲：</span>
                <span class="flex items-center gap-1">
                  <Lock class="h-3 w-3 text-amber-400" v-if="locks.father"/>
                  {{ characterData.parents.father.name }}（{{ characterData.parents.father.occupation }}）
                </span>
              </div>
              <div class="flex items-center justify-between text-slate-300">
                <span class="text-slate-500">母亲：</span>
                <span class="flex items-center gap-1">
                  <Lock class="h-3 w-3 text-amber-400" v-if="locks.mother"/>
                  {{ characterData.parents.mother.name }}（{{ characterData.parents.mother.occupation }}）
                </span>
              </div>
            </div>

            <!-- 六维属性雷达数值条 -->
            <div class="mb-4 border-t border-slate-800 pt-3">
              <div class="mb-2 text-xs font-medium text-slate-400">基础天赋总览</div>
              <div class="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                <div
                  v-for="attr in BASE_ATTRIBUTES"
                  :key="attr.key"
                  class="flex items-center justify-between"
                >
                  <span class="text-slate-400">{{ attr.label }}</span>
                  <span class="font-mono font-semibold text-amber-200">
                    {{ characterData.protagonist.attributes[attr.key] }} / 10
                  </span>
                </div>
              </div>
            </div>

            <!-- 八维性格倾向摘要 -->
            <div class="mb-4 border-t border-slate-800 pt-3">
              <div class="mb-2 text-xs font-medium text-slate-400">性格坐标</div>
              <div class="space-y-1.5 text-xs">
                <div
                  v-for="axis in PERSONALITY_AXES"
                  :key="axis.key"
                  class="flex items-center justify-between"
                >
                  <span class="text-slate-400">{{ axis.leftLabel }} / {{ axis.rightLabel }}</span>
                  <span class="text-amber-300">
                    {{
                      characterData.protagonist.personality[axis.key] >= 55
                        ? `${axis.rightLabel} (${characterData.protagonist.personality[axis.key]}%)`
                        : characterData.protagonist.personality[axis.key] <= 45
                          ? `${axis.leftLabel} (${100 - characterData.protagonist.personality[axis.key]}%)`
                          : '中立平衡 (50%)'
                    }}
                  </span>
                </div>
              </div>
            </div>

            <!-- 童年回忆摘要 -->
            <div class="rounded-lg border border-slate-800 bg-slate-950/50 p-3 text-xs">
              <div class="mb-1 font-medium text-amber-300">
                印记：《{{ characterData.memory.title }}》
              </div>
              <p class="line-clamp-3 leading-relaxed text-slate-400">
                {{ characterData.memory.content }}
              </p>
            </div>
          </div>

          <!-- 校验提示与确认启程按钮 -->
          <div v-if="!isPointsValid" class="rounded-lg border border-amber-500/40 bg-amber-950/40 p-3 text-xs text-amber-200">
            请将六维基础属性天赋点全部分配完毕（当前已用 {{ totalAttrPoints }} / {{ ATTRIBUTE_TOTAL_POINTS }} 点）。
          </div>

          <button
            type="button"
            :disabled="!isFormValid || isSubmitting"
            @click="handleConfirmCreate"
            class="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-400 bg-gradient-to-r from-amber-500 to-amber-600 px-6 py-3.5 font-serif text-base font-bold tracking-widest text-slate-950 shadow-[0_0_25px_rgba(245,158,11,0.3)] transition hover:from-amber-400 hover:to-amber-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CheckCircle2 class="h-5 w-5"/>
            <span>{{ isSubmitting ? '正在签发录取通知书...' : '确认档案 · 登上特快列车' }}</span>
          </button>
        </div>
      </aside>
    </main>
  </div>
</template>

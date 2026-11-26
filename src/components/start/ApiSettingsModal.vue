<script setup>
import { ref, watch, onMounted } from 'vue'
import {
  X,
  Plus,
  Trash2,
  Save,
  RefreshCw,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Wand2
} from 'lucide-vue-next'
import { useApiStore } from '@/stores/apiStore'

const props = defineProps({
  visible: Boolean
})

const emit = defineEmits(['close'])
const apiStore = useApiStore()

const showKey = ref(false)
const saveSuccessTip = ref(false)

// 本地表单草稿（防止未点保存直接污染全局状态）
const form = ref({
  id: '',
  name: '',
  baseUrl: '',
  apiKey: '',
  models: [],
  selectedModel: ''
})

// 将 store 中当前激活的分组同步到表单
function syncFormFromActive() {
  const current = apiStore.activeProfile
  if (current) {
    form.value = {
      id: current.id,
      name: current.name,
      baseUrl: current.baseUrl,
      apiKey: current.apiKey,
      models: [...(current.models || [])],
      selectedModel: current.selectedModel || ''
    }
  } else {
    form.value = { id: '', name: '', baseUrl: '', apiKey: '', models: [], selectedModel: '' }
  }
  apiStore.fetchError = ''
  saveSuccessTip.value = false
}

onMounted(async () => {
  await apiStore.initProfiles()
  if (apiStore.profiles.length === 0) {
    await apiStore.createNewProfile('默认魔法契约')
  }
  syncFormFromActive()
})

watch(
  () => [props.visible, apiStore.activeProfileId],
  ([isVisible]) => {
    if (isVisible) syncFormFromActive()
  }
)

// 新增 API 分组
async function handleAddGroup() {
  const index = apiStore.profiles.length + 1
  await apiStore.createNewProfile(`魔法契约 #${index}`)
  syncFormFromActive()
}

// 保存当前分组
async function handleSave() {
  if (!form.value.id) return
  await apiStore.updateProfile({
    ...apiStore.activeProfile,
    ...form.value,
    name: form.value.name.trim() || '未命名契约'
  })
  saveSuccessTip.value = true
  setTimeout(() => {
    saveSuccessTip.value = false
  }, 2000)
}

// 删除当前分组
async function handleDelete() {
  if (!form.value.id) return
  await apiStore.removeProfile(form.value.id)
  if (apiStore.profiles.length === 0) {
    await apiStore.createNewProfile('默认魔法契约')
  }
  syncFormFromActive()
}

// 拉取远端模型列表
async function handleFetchModels() {
  try {
    const updated = await apiStore.fetchModelsForProfile(form.value)
    if (updated) {
      form.value.models = [...updated.models]
      form.value.selectedModel = updated.selectedModel
    }
  } catch {
    // 错误已由 apiStore.fetchError 接管展示
  }
}
</script>

<template>
  <div
    v-if="visible"
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
  >
    <div class="w-full max-w-2xl rounded-xl border border-amber-500/30 bg-slate-900 p-6 text-amber-50 shadow-2xl">
      <!-- 弹窗头部 -->
      <div class="mb-5 flex items-center justify-between border-b border-amber-500/20 pb-3">
        <div class="flex items-center gap-2">
          <Wand2 class="h-5 w-5 text-amber-400" />
          <h2 class="font-serif text-xl tracking-wider text-amber-400">魔法中枢 · API 契约配置</h2>
        </div>
        <button
          @click="emit('close')"
          class="rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-amber-300"
        >
          <X class="h-5 w-5" />
        </button>
      </div>

      <!-- API 分组切换栏 -->
      <div class="mb-5">
        <div class="mb-2 flex items-center justify-between text-xs text-slate-400">
          <span>API 分组（点击切换当前生效契约）</span>
          <button
            @click="handleAddGroup"
            class="flex items-center gap-1 rounded border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-amber-300 transition hover:bg-amber-500/20"
          >
            <Plus class="h-3.5 w-3.5" /> 新增分组
          </button>
        </div>

        <div class="flex flex-wrap gap-2">
          <button
            v-for="item in apiStore.profiles"
            :key="item.id"
            @click="apiStore.setActiveProfile(item.id)"
            class="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm transition"
            :class="
              item.id === apiStore.activeProfileId
                ? 'border-amber-400 bg-amber-500/20 font-medium text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.15)]'
                : 'border-slate-700/80 bg-slate-800/50 text-slate-400 hover:border-slate-600 hover:text-slate-200'
            "
          >
            <span
              class="h-2 w-2 rounded-full"
              :class="item.id === apiStore.activeProfileId ? 'bg-amber-400' : 'bg-slate-600'"
            />
            <span>{{ item.name }}</span>
          </button>
        </div>
      </div>

      <!-- 当前分组详细表单 -->
      <div v-if="form.id" class="space-y-4 rounded-lg border border-slate-800 bg-slate-950/50 p-4">
        <!-- API 名称 -->
        <div>
          <label class="mb-1 block text-xs text-slate-400">API 分组名称</label>
          <input
            v-model="form.name"
            type="text"
            placeholder="例如：DeepSeek 官方 / OpenAI 中转"
            class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-amber-50 placeholder-slate-600 focus:border-amber-500 focus:outline-none"
          />
        </div>

        <!-- API URL -->
        <div>
          <label class="mb-1 block text-xs text-slate-400">接口地址 (Base URL)</label>
          <input
            v-model="form.baseUrl"
            type="text"
            placeholder="https://api.openai.com/v1"
            class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm text-amber-50 placeholder-slate-600 focus:border-amber-500 focus:outline-none"
          />
        </div>

        <!-- API Key -->
        <div>
          <label class="mb-1 block text-xs text-slate-400">密钥 (API Key)</label>
          <div class="relative">
            <input
              v-model="form.apiKey"
              :type="showKey ? 'text' : 'password'"
              placeholder="sk-..."
              class="w-full rounded-lg border border-slate-700 bg-slate-900 py-2 pl-3 pr-10 font-mono text-sm text-amber-50 placeholder-slate-600 focus:border-amber-500 focus:outline-none"
            />
            <button
              type="button"
              @click="showKey = !showKey"
              class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-amber-300"
            >
              <EyeOff v-if="showKey" class="h-4 w-4" />
              <Eye v-else class="h-4 w-4" />
            </button>
          </div>
        </div>

        <!-- 拉取模型与模型选择 -->
        <div>
          <div class="mb-1 flex items-center justify-between">
            <label class="text-xs text-slate-400">选择驱动模型</label>
            <button
              type="button"
              :disabled="apiStore.isFetchingModels"
              @click="handleFetchModels"
              class="flex items-center gap-1.5 text-xs text-amber-400 transition hover:text-amber-300 disabled:opacity-50"
            >
              <RefreshCw
                class="h-3.5 w-3.5"
                :class="{ 'animate-spin': apiStore.isFetchingModels }"
              />
              <span>{{ apiStore.isFetchingModels ? '正在感应远端模型...' : '拉取可用模型' }}</span>
            </button>
          </div>

          <div class="flex gap-2">
            <select
              v-if="form.models.length > 0"
              v-model="form.selectedModel"
              class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm text-amber-200 focus:border-amber-500 focus:outline-none"
            >
              <option v-for="m in form.models" :key="m" :value="m">
                {{ m }}
              </option>
            </select>

            <!-- 未拉取列表时也允许手动输入模型名 -->
            <input
              v-else
              v-model="form.selectedModel"
              type="text"
              placeholder="点击右上角「拉取可用模型」，或直接手动输入模型名"
              class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm text-amber-50 placeholder-slate-600 focus:border-amber-500 focus:outline-none"
            />
          </div>
        </div>

        <!-- 错误提示 -->
        <div
          v-if="apiStore.fetchError"
          class="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-950/40 p-2.5 text-xs text-red-300"
        >
          <AlertCircle class="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          <span>{{ apiStore.fetchError }}</span>
        </div>

        <!-- 底部操作按钮：删除 & 保存 -->
        <div class="flex items-center justify-between border-t border-slate-800 pt-3">
          <button
            type="button"
            @click="handleDelete"
            class="flex items-center gap-1.5 rounded-lg border border-red-900/50 bg-red-950/30 px-3 py-2 text-xs text-red-400 transition hover:bg-red-950/60"
          >
            <Trash2 class="h-4 w-4" /> 删除此分组
          </button>

          <div class="flex items-center gap-3">
            <span
              v-if="saveSuccessTip"
              class="flex items-center gap-1 text-xs text-emerald-400"
            >
              <CheckCircle2 class="h-4 w-4" /> 已铭刻至本地
            </span>

            <button
              type="button"
              @click="handleSave"
              class="flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-amber-500"
            >
              <Save class="h-4 w-4" /> 保存配置
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

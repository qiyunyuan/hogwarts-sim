<script setup>
import { ref, watch, nextTick, onBeforeUnmount } from 'vue'
import {
  Pencil,
  RotateCcw,
  Check,
  X,
  Sparkles,
  User,
  ScrollText,
  AlertTriangle
} from 'lucide-vue-next'

const props = defineProps({
  logs: {
    type: Array,
    default: () => []
  },
  isGenerating: {
    type: Boolean,
    default: false
  },
  playerName: {
    type: String,
    default: '巫师'
  },
  // 仅当最新一条回复刚生成时触发打字机效果
  animateLatestId: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['edit-entry', 'regenerate-entry', 'typing-done'])

const feedContainerRef = ref(null)

// 编辑状态管理
const editingId = ref(null)
const editingDraft = ref('')

// 重新生成确认状态（针对非末尾历史节点）
const confirmRegenId = ref(null)

// 打字机状态
const typedLength = ref(0)
let typingTimer = null

function clearTypingTimer() {
  if (typingTimer) {
    clearInterval(typingTimer)
    typingTimer = null
  }
}

function startTypewriter(fullText) {
  clearTypingTimer()
  typedLength.value = 0
  if (!fullText) return

  typingTimer = setInterval(() => {
    typedLength.value += 6
    scrollToBottom()
    if (typedLength.value >= fullText.length) {
      typedLength.value = fullText.length
      clearTypingTimer()
      emit('typing-done')
    }
  }, 20)
}

function skipTypewriter(fullText) {
  if (typingTimer) {
    clearTypingTimer()
    typedLength.value = fullText.length
    emit('typing-done')
  }
}

function getDisplayContent(entry) {
  if (entry.id === props.animateLatestId && typingTimer) {
    return entry.content.slice(0, typedLength.value)
  }
  return entry.content
}

function scrollToBottom() {
  nextTick(() => {
    const el = feedContainerRef.value
    if (el) {
      el.scrollTop = el.scrollHeight
    }
  })
}

watch(
  () => props.animateLatestId,
  (newId) => {
    if (!newId) return
    const target = props.logs.find((item) => item.id === newId)
    if (target) {
      startTypewriter(target.content)
    }
  }
)

watch(
  () => props.logs.length,
  () => {
    scrollToBottom()
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  clearTypingTimer()
})

// 开始修改
function startEdit(entry) {
  if (props.isGenerating) return
  skipTypewriter(entry.content)
  confirmRegenId.value = null
  editingId.value = entry.id
  editingDraft.value = entry.content
}

function cancelEdit() {
  editingId.value = null
  editingDraft.value = ''
}

function saveEdit(entryId) {
  const trimmed = editingDraft.value.trim()
  if (!trimmed) return
  emit('edit-entry', { id: entryId, content: trimmed })
  editingId.value = null
  editingDraft.value = ''
}

// 点击重新生成
function handleRegenerateClick(entry, index) {
  if (props.isGenerating) return
  skipTypewriter(entry.content)
  editingId.value = null

  const isLastItem = index === props.logs.length - 1
  if (isLastItem) {
    confirmRegenId.value = null
    emit('regenerate-entry', entry.id)
  } else {
    // 非最后一条时先询问是否舍弃后面的记录并从此处重新推演
    confirmRegenId.value = confirmRegenId.value === entry.id ? null : entry.id
  }
}

function confirmRegenerate(entryId) {
  confirmRegenId.value = null
  emit('regenerate-entry', entryId)
}
</script>

<template>
  <div
    ref="feedContainerRef"
    class="flex-1 space-y-5 overflow-y-auto px-4 py-6 sm:px-8"
  >
    <!-- 空状态 -->
    <div
      v-if="logs.length === 0 && !isGenerating"
      class="flex h-full flex-col items-center justify-center text-center text-slate-400"
    >
      <ScrollText class="mb-3 h-10 w-10 text-amber-500/40" />
      <p class="font-serif text-base text-amber-200/80">羊皮纸正等待第一行墨迹落下...</p>
    </div>

    <!-- 剧情记录流 -->
    <template v-for="(entry, index) in logs" :key="entry.id">
      <!-- 1. 玩家行动气泡 -->
      <div
        v-if="entry.role === 'player'"
        class="flex justify-end"
      >
        <div
          class="max-w-2xl rounded-2xl rounded-tr-sm border border-amber-500/30 bg-amber-950/35 px-4 py-3 text-sm text-amber-100 shadow-md"
        >
          <div class="mb-1 flex items-center justify-end gap-1.5 text-xs text-amber-400/80">
            <span>{{ playerName }} 的抉择</span>
            <User class="h-3.5 w-3.5" />
          </div>
          <p class="leading-relaxed whitespace-pre-wrap">{{ entry.content }}</p>
        </div>
      </div>

      <!-- 2. AI 旁白叙事卡片（带修改与重新生成按钮） -->
      <article
        v-else
        @click="skipTypewriter(entry.content)"
        class="group relative mx-auto max-w-3xl rounded-xl border border-amber-500/20 bg-slate-900/80 p-5 shadow-lg transition-colors hover:border-amber-500/35 sm:p-6"
      >
        <!-- 卡片顶部元信息 -->
        <div class="mb-3 flex items-center justify-between border-b border-slate-800 pb-2 text-xs text-slate-400">
          <div class="flex items-center gap-2">
            <Sparkles class="h-3.5 w-3.5 text-amber-400" />
            <span class="font-serif tracking-wide text-amber-300/90">
              第 {{ Math.floor(index / 2) + 1 }} 幕 · 命运纪事
            </span>
            <span
              v-if="entry.isEdited"
              class="rounded bg-amber-500/15 px-1.5 py-0.5 text-[11px] text-amber-300"
            >
              已手动修订
            </span>
          </div>

          <!-- 修改 & 重新生成操作按钮 -->
          <div
            v-if="editingId !== entry.id"
            class="flex items-center gap-1.5 opacity-80 transition-opacity group-hover:opacity-100"
            @click.stop
          >
            <button
              type="button"
              :disabled="isGenerating"
              @click="startEdit(entry)"
              title="直接编辑这段剧情文本"
              class="inline-flex items-center gap-1 rounded-md border border-slate-700/80 bg-slate-800/70 px-2 py-1 text-xs text-slate-300 transition hover:border-amber-500/40 hover:text-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Pencil class="h-3 w-3" />
              <span>修改</span>
            </button>

            <button
              type="button"
              :disabled="isGenerating"
              @click="handleRegenerateClick(entry, index)"
              title="让 AI 重新生成本段剧情"
              class="inline-flex items-center gap-1 rounded-md border border-slate-700/80 bg-slate-800/70 px-2 py-1 text-xs text-slate-300 transition hover:border-amber-500/40 hover:text-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw class="h-3 w-3" />
              <span>重新生成</span>
            </button>
          </div>
        </div>

        <!-- 历史节点重生成二次确认条 -->
        <div
          v-if="confirmRegenId === entry.id"
          @click.stop
          class="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/40 bg-amber-950/50 px-3 py-2 text-xs text-amber-200"
        >
          <div class="flex items-center gap-1.5">
            <AlertTriangle class="h-4 w-4 shrink-0 text-amber-400" />
            <span>从此处重新生成将覆盖其后的剧情记录，确定继续吗？</span>
          </div>
          <div class="flex items-center gap-2">
            <button
              type="button"
              @click="confirmRegenerate(entry.id)"
              class="rounded bg-amber-500 px-2.5 py-1 font-medium text-slate-950 hover:bg-amber-400"
            >
              确认重生成
            </button>
            <button
              type="button"
              @click="confirmRegenId = null"
              class="rounded border border-slate-600 px-2 py-1 text-slate-300 hover:bg-slate-800"
            >
              取消
            </button>
          </div>
        </div>

        <!-- 状态 A：编辑模式 -->
        <div v-if="editingId === entry.id" @click.stop class="space-y-3">
          <textarea
            v-model="editingDraft"
            rows="6"
            class="w-full rounded-lg border border-amber-500/50 bg-slate-950/90 p-3 font-serif text-[15px] leading-relaxed text-amber-50 focus:border-amber-400 focus:outline-none"
            placeholder="输入修改后的剧情内容..."
          />
          <div class="flex justify-end gap-2">
            <button
              type="button"
              @click="cancelEdit"
              class="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
            >
              <X class="h-3.5 w-3.5" /> 取消
            </button>
            <button
              type="button"
              @click="saveEdit(entry.id)"
              class="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-medium text-slate-950 hover:bg-amber-400"
            >
              <Check class="h-3.5 w-3.5" /> 保存修改
            </button>
          </div>
        </div>

        <!-- 状态 B：阅读展示模式 -->
        <div
          v-else
          class="space-y-3.5 font-serif text-[15.5px] leading-7 tracking-wide text-slate-200"
        >
          <p
            v-for="(paragraph, pIdx) in getDisplayContent(entry).split(/\n+/)"
            :key="pIdx"
            class="indent-7"
          >
            {{ paragraph }}
          </p>
        </div>
      </article>
    </template>

    <!-- AI 正在思考/施法动画 -->
    <div
      v-if="isGenerating"
      class="mx-auto flex max-w-3xl items-center gap-3 rounded-xl border border-amber-500/20 bg-slate-900/60 px-5 py-4 text-sm text-amber-300/90"
    >
      <span class="h-2.5 w-2.5 animate-ping rounded-full bg-amber-400" />
      <span class="font-serif tracking-wider">羽毛笔正在羊皮纸上沙沙书写后续命运...</span>
    </div>
  </div>
</template>

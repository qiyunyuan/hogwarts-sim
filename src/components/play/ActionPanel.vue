<script setup>
import { ref } from 'vue'
import { Send, Compass } from 'lucide-vue-next'

const props = defineProps({
  options: {
    type: Array,
    default: () => []
  },
  disabled: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['submit-action'])

const customInput = ref('')

function chooseOption(text) {
  if (props.disabled || !text) return
  emit('submit-action', text)
}

function submitCustom() {
  const trimmed = customInput.value.trim()
  if (props.disabled || !trimmed) return
  emit('submit-action', trimmed)
  customInput.value = ''
}
</script>

<template>
  <section class="border-t border-amber-500/20 bg-slate-900/95 px-4 py-3.5 backdrop-blur sm:px-8">
    <div class="mx-auto max-w-3xl space-y-3">
      <!-- AI 推荐选项列表 -->
      <div v-if="options.length > 0" class="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <button
          v-for="(opt, idx) in options"
          :key="idx"
          type="button"
          :disabled="disabled"
          @click="chooseOption(opt.text)"
          class="group flex flex-col justify-between rounded-xl border border-amber-500/25 bg-slate-950/80 p-3 text-left transition hover:border-amber-400/60 hover:bg-amber-950/30 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <span class="text-xs leading-relaxed text-slate-200 group-hover:text-amber-100">
            {{ opt.text }}
          </span>
          <span
            v-if="opt.hint"
            class="mt-2 inline-flex items-center gap-1 text-[11px] text-amber-400/80"
          >
            <Compass class="h-3 w-3" /> {{ opt.hint }}
          </span>
        </button>
      </div>

      <!-- 自由行动输入框 -->
      <form @submit.prevent="submitCustom" class="flex items-center gap-2">
        <input
          v-model="customInput"
          type="text"
          :disabled="disabled"
          placeholder="输入你想采取的任何行动、对话或施放的咒语..."
          class="flex-1 rounded-xl border border-slate-700 bg-slate-950/90 px-4 py-2.5 text-sm text-amber-50 placeholder-slate-500 focus:border-amber-400 focus:outline-none disabled:opacity-50"
        />
        <button
          type="submit"
          :disabled="disabled || !customInput.trim()"
          class="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-medium text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Send class="h-4 w-4" />
          <span>行动</span>
        </button>
      </form>
    </div>
  </section>
</template>

<script setup>
import { Lock, Unlock, RefreshCw, BookOpen } from 'lucide-vue-next'

const props = defineProps({
  modelValue: { type: Object, required: true },
  locked: { type: Boolean, default: false },
  isGenerating: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue', 'toggle-lock', 'regenerate-single'])

function updateField(key, value) {
  if (props.locked) return
  emit('update:modelValue', { ...props.modelValue, [key]: value })
}
</script>

<template>
  <section
    class="rounded-xl border p-6 transition-all duration-300"
    :class="
      locked
        ? 'border-amber-500/50 bg-slate-900/90 shadow-[0_0_20px_rgba(245,158,11,0.08)]'
        : 'border-slate-800 bg-slate-900/60'
    "
  >
    <div class="mb-5 flex items-center justify-between border-b border-slate-800 pb-3">
      <div class="flex items-center gap-2.5">
        <BookOpen class="h-5 w-5 text-amber-400"/>
        <h2 class="font-serif text-lg font-bold tracking-wider text-amber-200">四、童年核心回忆</h2>
        <span v-if="locked" class="rounded bg-amber-500/20 px-2 py-0.5 text-xs text-amber-300">
          已锁定
        </span>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          :disabled="locked || isGenerating"
          @click="$emit('regenerate-single')"
          class="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs text-slate-300 transition hover:border-amber-400/50 hover:text-amber-200 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RefreshCw :class="{ 'animate-spin': isGenerating && !locked }" class="h-3.5 w-3.5"/>
          <span>重抽本项</span>
        </button>

        <button
          type="button"
          @click="$emit('toggle-lock')"
          class="flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs transition"
          :class="
            locked
              ? 'border-amber-400/60 bg-amber-500/20 text-amber-300'
              : 'border-slate-700 bg-slate-800/60 text-slate-400 hover:text-slate-200'
          "
        >
          <Lock class="h-3.5 w-3.5" v-if="locked"/>
          <Unlock class="h-3.5 w-3.5" v-else/>
          <span>{{ locked ? '解锁' : '锁定' }}</span>
        </button>
      </div>
    </div>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-4" :class="{ 'opacity-80': locked }">
      <div class="sm:col-span-3">
        <label class="mb-1.5 block text-xs text-slate-400">回忆标题（魔力觉醒 / 童年印记）</label>
        <input
          type="text"
          :disabled="locked"
          :value="modelValue.title"
          @input="updateField('title', $event.target.value)"
          class="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
        />
      </div>

      <div>
        <label class="mb-1.5 block text-xs text-slate-400">发生年龄</label>
        <input
          type="text"
          :disabled="locked"
          :value="modelValue.age"
          @input="updateField('age', $event.target.value)"
          placeholder="例如：8岁"
          class="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
        />
      </div>

      <div class="sm:col-span-4">
        <label class="mb-1.5 block text-xs text-slate-400">回忆经过</label>
        <textarea
          rows="3"
          :disabled="locked"
          :value="modelValue.content"
          @input="updateField('content', $event.target.value)"
          class="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
        />
      </div>

      <div class="sm:col-span-4">
        <label class="mb-1.5 block text-xs text-slate-400">对你的深远影响</label>
        <input
          type="text"
          :disabled="locked"
          :value="modelValue.impact"
          @input="updateField('impact', $event.target.value)"
          class="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
        />
      </div>
    </div>
  </section>
</template>

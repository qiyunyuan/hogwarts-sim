<script setup>
import { Lock, Unlock, RefreshCw, Castle } from 'lucide-vue-next'
import { BLOOD_STATUS_OPTIONS, WEALTH_LEVELS } from '@/constants/characterPresets'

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
    <!-- 标题与操作栏 -->
    <div class="mb-5 flex items-center justify-between border-b border-slate-800 pb-3">
      <div class="flex items-center gap-2.5">
        <Castle class="h-5 w-5 text-amber-400"/>
        <h2 class="font-serif text-lg font-bold tracking-wider text-amber-200">一、家族渊源</h2>
        <span
          v-if="locked"
          class="rounded bg-amber-500/20 px-2 py-0.5 text-xs text-amber-300"
        >
          已锁定
        </span>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          :disabled="locked || isGenerating"
          @click="$emit('regenerate-single')"
          title="仅重新生成家族信息"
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

    <!-- 表单内容 -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-3" :class="{ 'opacity-80': locked }">
      <div>
        <label class="mb-1.5 block text-xs text-slate-400">家族姓氏</label>
        <input
          type="text"
          :disabled="locked"
          :value="modelValue.surname"
          @input="updateField('surname', $event.target.value)"
          placeholder="例如：沙菲克"
          class="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
        />
      </div>

      <div>
        <label class="mb-1.5 block text-xs text-slate-400">血统出身</label>
        <select
          :disabled="locked"
          :value="modelValue.bloodStatus"
          @change="updateField('bloodStatus', $event.target.value)"
          class="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
        >
          <option v-for="item in BLOOD_STATUS_OPTIONS" :key="item.value" :value="item.value">
            {{ item.value }}
          </option>
        </select>
      </div>

      <div>
        <label class="mb-1.5 block text-xs text-slate-400">家族家境</label>
        <select
          :disabled="locked"
          :value="modelValue.wealth"
          @change="updateField('wealth', $event.target.value)"
          class="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
        >
          <option v-for="item in WEALTH_LEVELS" :key="item.value" :value="item.value">
            {{ item.value }}（初始约 {{ item.galleons }} 加隆）
          </option>
        </select>
      </div>

      <div class="sm:col-span-2">
        <label class="mb-1.5 block text-xs text-slate-400">祖宅 / 居住地</label>
        <input
          type="text"
          :disabled="locked"
          :value="modelValue.residence"
          @input="updateField('residence', $event.target.value)"
          class="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
        />
      </div>

      <div>
        <label class="mb-1.5 block text-xs text-slate-400">家训 / 信条</label>
        <input
          type="text"
          :disabled="locked"
          :value="modelValue.motto"
          @input="updateField('motto', $event.target.value)"
          class="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
        />
      </div>

      <div class="sm:col-span-3">
        <label class="mb-1.5 block text-xs text-slate-400">家族背景简述</label>
        <textarea
          rows="2"
          :disabled="locked"
          :value="modelValue.description"
          @input="updateField('description', $event.target.value)"
          class="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
        />
      </div>
    </div>
  </section>
</template>

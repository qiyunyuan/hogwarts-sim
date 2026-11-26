<script setup>
import { computed } from 'vue'
import { Lock, Unlock, RefreshCw, UserCheck, Plus, Minus } from 'lucide-vue-next'
import {
  BASE_ATTRIBUTES,
  ATTRIBUTE_TOTAL_POINTS,
  ATTRIBUTE_MIN,
  ATTRIBUTE_MAX,
  PERSONALITY_AXES
} from '@/constants/characterPresets'

const props = defineProps({
  modelValue: { type: Object, required: true },
  surname: { type: String, default: '' },
  locked: { type: Boolean, default: false },
  isGenerating: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue', 'toggle-lock', 'regenerate-single'])

const usedPoints = computed(() => {
  return Object.values(props.modelValue.attributes).reduce((sum, v) => sum + Number(v || 0), 0)
})

const remainingPoints = computed(() => ATTRIBUTE_TOTAL_POINTS - usedPoints.value)

function updateField(key, value) {
  if (props.locked) return
  emit('update:modelValue', { ...props.modelValue, [key]: value })
}

function adjustAttribute(key, delta) {
  if (props.locked) return
  const current = props.modelValue.attributes[key]
  const next = current + delta
  if (next < ATTRIBUTE_MIN || next > ATTRIBUTE_MAX) return
  if (delta > 0 && remainingPoints.value <= 0) return

  emit('update:modelValue', {
    ...props.modelValue,
    attributes: {
      ...props.modelValue.attributes,
      [key]: next
    }
  })
}

function updatePersonality(key, value) {
  if (props.locked) return
  emit('update:modelValue', {
    ...props.modelValue,
    personality: {
      ...props.modelValue.personality,
      [key]: Number(value)
    }
  })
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
    <!-- 标题栏 -->
    <div class="mb-5 flex items-center justify-between border-b border-slate-800 pb-3">
      <div class="flex items-center gap-2.5">
        <UserCheck class="h-5 w-5 text-amber-400"/>
        <h2 class="font-serif text-lg font-bold tracking-wider text-amber-200">三、新生档案与天赋</h2>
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

    <div class="space-y-6" :class="{ 'opacity-80': locked }">
      <!-- 基础身份 -->
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label class="mb-1.5 block text-xs text-slate-400">
            名字 <span class="text-slate-500">（全名：{{ modelValue.firstName }}·{{ surname }}）</span>
          </label>
          <input
            type="text"
            :disabled="locked"
            :value="modelValue.firstName"
            @input="updateField('firstName', $event.target.value)"
            class="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
          />
        </div>

        <div>
          <label class="mb-1.5 block text-xs text-slate-400">性别</label>
          <select
            :disabled="locked"
            :value="modelValue.gender"
            @change="updateField('gender', $event.target.value)"
            class="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
          >
            <option value="男">男</option>
            <option value="女">女</option>
          </select>
        </div>

        <div>
          <label class="mb-1.5 block text-xs text-slate-400">性格印象标签</label>
          <input
            type="text"
            :disabled="locked"
            :value="modelValue.traits"
            @input="updateField('traits', $event.target.value)"
            class="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
          />
        </div>

        <div class="sm:col-span-3">
          <label class="mb-1.5 block text-xs text-slate-400">外貌与神态特征</label>
          <textarea
            rows="2"
            :disabled="locked"
            :value="modelValue.appearance"
            @input="updateField('appearance', $event.target.value)"
            class="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
          />
        </div>
      </div>

      <!-- 六项基础属性 -->
      <div class="rounded-lg border border-slate-800 bg-slate-950/50 p-4">
        <div class="mb-3 flex items-center justify-between">
          <span class="font-serif text-sm font-semibold text-amber-300">六维基础属性</span>
          <span
            class="rounded-full px-2.5 py-0.5 text-xs font-medium"
            :class="
              remainingPoints === 0
                ? 'bg-emerald-500/15 text-emerald-300'
                : 'bg-amber-500/20 text-amber-300'
            "
          >
            剩余可用天赋点：{{ remainingPoints }} / {{ ATTRIBUTE_TOTAL_POINTS }}
          </span>
        </div>

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div
            v-for="attr in BASE_ATTRIBUTES"
            :key="attr.key"
            class="flex items-center justify-between rounded-lg border border-slate-800/80 bg-slate-900/70 px-3 py-2.5"
          >
            <div>
              <div class="text-sm font-medium text-amber-100">{{ attr.label }}</div>
              <div class="text-[11px] text-slate-400">{{ attr.desc }}</div>
            </div>

            <div class="flex items-center gap-2">
              <button
                type="button"
                :disabled="locked || modelValue.attributes[attr.key] <= ATTRIBUTE_MIN"
                @click="adjustAttribute(attr.key, -1)"
                class="flex h-6 w-6 items-center justify-center rounded border border-slate-700 bg-slate-800 text-slate-300 hover:border-amber-400 hover:text-amber-300 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <Minus class="h-3.5 w-3.5"/>
              </button>

              <span class="w-5 text-center font-mono text-sm font-bold text-amber-300">
                {{ modelValue.attributes[attr.key] }}
              </span>

              <button
                type="button"
                :disabled="
                  locked ||
                  remainingPoints <= 0 ||
                  modelValue.attributes[attr.key] >= ATTRIBUTE_MAX
                "
                @click="adjustAttribute(attr.key, 1)"
                class="flex h-6 w-6 items-center justify-center rounded border border-slate-700 bg-slate-800 text-slate-300 hover:border-amber-400 hover:text-amber-300 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <Plus class="h-3.5 w-3.5"/>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 八维动态性格 -->
      <div class="rounded-lg border border-slate-800 bg-slate-950/50 p-4">
        <div class="mb-3 flex items-center justify-between">
          <span class="font-serif text-sm font-semibold text-amber-300">八维动态性格底色</span>
          <span class="text-xs text-slate-400">随剧情抉择动态演进</span>
        </div>

        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div
            v-for="axis in PERSONALITY_AXES"
            :key="axis.key"
            class="rounded-lg border border-slate-800/80 bg-slate-900/60 p-3"
          >
            <div class="mb-1.5 flex items-center justify-between text-xs font-medium">
              <span class="text-sky-300">
                {{ axis.leftLabel }} ({{ 100 - modelValue.personality[axis.key] }}%)
              </span>
              <span class="text-[11px] text-slate-500">{{ axis.desc }}</span>
              <span class="text-amber-300">
                {{ axis.rightLabel }} ({{ modelValue.personality[axis.key] }}%)
              </span>
            </div>

            <input
              type="range"
              min="0"
              max="100"
              :disabled="locked"
              :value="modelValue.personality[axis.key]"
              @input="updatePersonality(axis.key, $event.target.value)"
              class="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-700 accent-amber-400 disabled:cursor-not-allowed"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

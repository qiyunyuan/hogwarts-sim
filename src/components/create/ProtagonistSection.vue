<script setup>
import { computed } from 'vue'
import { Lock, Unlock, RefreshCw, UserCheck, Plus, Minus, EyeOff, Sparkles, X } from 'lucide-vue-next'
import {
  BLOOD_STATUS_OPTIONS,
  BASE_ATTRIBUTES,
  ATTRIBUTE_TOTAL_POINTS,
  ATTRIBUTE_MIN,
  ATTRIBUTE_MAX,
  PERSONALITY_AXES,
  TRAIT_CATEGORIES
} from '@/constants/characterPresets'

const props = defineProps({
  modelValue: { type: Object, required: true },
  parentsData: { type: Object, required: true },
  surname: { type: String, default: '' },
  locked: { type: Boolean, default: false },
  isGenerating: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue', 'update:parentsData', 'toggle-lock', 'regenerate-single'])

const usedPoints = computed(() =>
  Object.values(props.modelValue.attributes || {}).reduce((sum, v) => sum + Number(v || 0), 0)
)
const remainingPoints = computed(() => ATTRIBUTE_TOTAL_POINTS - usedPoints.value)

function updateField(key, value) {
  if (props.locked) return
  emit('update:modelValue', { ...props.modelValue, [key]: value })
}

function updateParentAffinity(role, val) {
  const num = Math.max(-100, Math.min(100, Number(val) || 0))
  emit('update:parentsData', {
    ...props.parentsData,
    [role]: { ...props.parentsData[role], initialAffinity: num }
  })
}

function adjustAttribute(key, delta) {
  if (props.locked) return
  const current = props.modelValue.attributes[key]
  const next = current + delta
  if (next < ATTRIBUTE_MIN || next > ATTRIBUTE_MAX) return
  if (delta > 0 && remainingPoints.value <= 0) return

  emit('update:modelValue', {
    ...props.modelValue,
    attributes: { ...props.modelValue.attributes, [key]: next }
  })
}

function updatePersonality(key, value) {
  if (props.locked) return
  emit('update:modelValue', {
    ...props.modelValue,
    personality: { ...props.modelValue.personality, [key]: Number(value) }
  })
}

function addTrait() {
  if (props.locked) return
  const list = Array.isArray(props.modelValue.traits) ? [...props.modelValue.traits] : []
  if (list.length >= 2) return
  list.push({
    id: `trait_${Date.now()}`,
    name: '新特质',
    category: 'positive',
    desc: ''
  })
  updateField('traits', list)
}

function updateTrait(index, key, val) {
  if (props.locked) return
  const list = [...(props.modelValue.traits || [])]
  list[index] = { ...list[index], [key]: val }
  updateField('traits', list)
}

function removeTrait(index) {
  if (props.locked) return
  const list = [...(props.modelValue.traits || [])]
  list.splice(index, 1)
  updateField('traits', list)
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
        <UserCheck class="h-5 w-5 text-amber-400" />
        <h2 class="font-serif text-lg font-bold tracking-wider text-amber-200">三、主控档案与天赋结算</h2>
        <span v-if="locked" class="rounded bg-amber-500/20 px-2 py-0.5 text-xs text-amber-300">已锁定</span>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          :disabled="locked || isGenerating"
          @click="$emit('regenerate-single')"
          class="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs text-slate-300 hover:border-amber-400/50 disabled:opacity-40"
        >
          <RefreshCw :class="{ 'animate-spin': isGenerating && !locked }" class="h-3.5 w-3.5" />
          <span>重抽本项</span>
        </button>

        <button
          type="button"
          @click="$emit('toggle-lock')"
          class="flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs"
          :class="
            locked
              ? 'border-amber-400/60 bg-amber-500/20 text-amber-300'
              : 'border-slate-700 bg-slate-800/60 text-slate-400'
          "
        >
          <Lock class="h-3.5 w-3.5" v-if="locked" />
          <Unlock class="h-3.5 w-3.5" v-else />
          <span>{{ locked ? '解锁' : '锁定' }}</span>
        </button>
      </div>
    </div>

    <div class="space-y-6" :class="{ 'opacity-80': locked }">
      <!-- 基础身份 -->
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div>
          <label class="mb-1.5 block text-xs text-slate-400">
            姓名 <span class="text-slate-500">（{{ modelValue.firstName }}·{{ surname }}）</span>
          </label>
          <input
            type="text"
            :disabled="locked"
            :value="modelValue.firstName"
            @input="updateField('firstName', $event.target.value)"
            class="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-amber-50 focus:border-amber-400 focus:outline-none"
          />
        </div>

        <div>
          <label class="mb-1.5 block text-xs text-slate-400">性别</label>
          <select
            :disabled="locked"
            :value="modelValue.gender"
            @change="updateField('gender', $event.target.value)"
            class="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-amber-50 focus:border-amber-400 focus:outline-none"
          >
            <option value="男">男</option>
            <option value="女">女</option>
          </select>
        </div>

        <div>
          <label class="mb-1.5 block text-xs text-slate-400">出生日期</label>
          <input
            type="date"
            :disabled="locked"
            :value="modelValue.birthDate"
            @input="updateField('birthDate', $event.target.value)"
            class="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-amber-50 focus:border-amber-400 focus:outline-none"
          />
        </div>

        <div>
          <label class="mb-1.5 block text-xs text-slate-400">血统</label>
          <select
            :disabled="locked"
            :value="modelValue.bloodStatus"
            @change="updateField('bloodStatus', $event.target.value)"
            class="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-amber-50 focus:border-amber-400 focus:outline-none"
          >
            <option v-for="b in BLOOD_STATUS_OPTIONS" :key="b.value" :value="b.value">{{ b.value }}</option>
          </select>
        </div>

        <div class="sm:col-span-4">
          <label class="mb-1.5 block text-xs text-slate-400">外貌</label>
          <textarea
            rows="2"
            :disabled="locked"
            :value="modelValue.appearance"
            @input="updateField('appearance', $event.target.value)"
            class="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-amber-50 focus:border-amber-400 focus:outline-none"
          />
        </div>
      </div>

      <!-- 初始家庭关系（好感度，进入游戏后同步至 NPC 列表） -->
      <div class="rounded-lg border border-slate-800 bg-slate-950/50 p-4">
        <div class="mb-3 flex items-center justify-between">
          <span class="font-serif text-sm font-semibold text-amber-300">初始家庭关系（好感度）</span>
          <span class="text-[11px] text-slate-400">进入游戏后将出现在人物关系列表中</span>
        </div>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div class="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
            <div class="mb-1.5 flex justify-between text-xs">
              <span class="text-sky-300">{{ parentsData.father?.name || '父亲' }}</span>
              <span class="font-mono text-emerald-400">{{ parentsData.father?.initialAffinity ?? 65 }}</span>
            </div>
            <input
              type="range"
              min="-100"
              max="100"
              :value="parentsData.father?.initialAffinity ?? 65"
              @input="updateParentAffinity('father', $event.target.value)"
              class="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-700 accent-sky-400"
            />
          </div>

          <div class="rounded-lg border border-slate-800 bg-slate-900/70 p-3">
            <div class="mb-1.5 flex justify-between text-xs">
              <span class="text-rose-300">{{ parentsData.mother?.name || '母亲' }}</span>
              <span class="font-mono text-emerald-400">{{ parentsData.mother?.initialAffinity ?? 70 }}</span>
            </div>
            <input
              type="range"
              min="-100"
              max="100"
              :value="parentsData.mother?.initialAffinity ?? 70"
              @input="updateParentAffinity('mother', $event.target.value)"
              class="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-700 accent-rose-400"
            />
          </div>
        </div>
      </div>

      <!-- 六项基础属性（1-10） -->
      <div class="rounded-lg border border-slate-800 bg-slate-950/50 p-4">
        <div class="mb-3 flex items-center justify-between">
          <span class="font-serif text-sm font-semibold text-amber-300">基础属性（初始 1-10）</span>
          <span
            class="rounded-full px-2.5 py-0.5 text-xs font-medium"
            :class="remainingPoints === 0 ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/20 text-amber-300'"
          >
            剩余点数：{{ remainingPoints }} / {{ ATTRIBUTE_TOTAL_POINTS }}
          </span>
        </div>

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div
            v-for="attr in BASE_ATTRIBUTES"
            :key="attr.key"
            class="flex items-center justify-between rounded-lg border border-slate-800/80 bg-slate-900/70 px-3 py-2.5"
          >
            <div>
              <div class="flex items-center gap-1.5 text-sm font-medium text-amber-100">
                <span>{{ attr.label }}</span>
                <span
                  v-if="attr.hidden"
                  class="inline-flex items-center gap-0.5 rounded bg-purple-500/20 px-1.5 py-0.5 text-[10px] text-purple-300"
                >
                  <EyeOff class="h-2.5 w-2.5" />隐藏
                </span>
              </div>
              <div class="text-[11px] text-slate-400">{{ attr.desc }}</div>
            </div>

            <div class="flex items-center gap-2">
              <button
                type="button"
                :disabled="locked || modelValue.attributes[attr.key] <= ATTRIBUTE_MIN"
                @click="adjustAttribute(attr.key, -1)"
                class="flex h-6 w-6 items-center justify-center rounded border border-slate-700 bg-slate-800 text-slate-300 hover:border-amber-400 disabled:opacity-30"
              >
                <Minus class="h-3.5 w-3.5" />
              </button>
              <span class="w-5 text-center font-mono text-sm font-bold text-amber-300">
                {{ modelValue.attributes[attr.key] }}
              </span>
              <button
                type="button"
                :disabled="locked || remainingPoints <= 0 || modelValue.attributes[attr.key] >= ATTRIBUTE_MAX"
                @click="adjustAttribute(attr.key, 1)"
                class="flex h-6 w-6 items-center justify-center rounded border border-slate-700 bg-slate-800 text-slate-300 hover:border-amber-400 disabled:opacity-30"
              >
                <Plus class="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 八维动态性格 -->
      <div class="rounded-lg border border-slate-800 bg-slate-950/50 p-4">
        <div class="mb-3 flex items-center justify-between">
          <span class="font-serif text-sm font-semibold text-amber-300">八维动态性格</span>
          <span class="text-xs text-slate-400">初始仅微调，随养成逐步分化</span>
        </div>
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div
            v-for="axis in PERSONALITY_AXES"
            :key="axis.key"
            class="rounded-lg border border-slate-800/80 bg-slate-900/60 p-3"
          >
            <div class="mb-1.5 flex items-center justify-between text-xs font-medium">
              <span class="text-sky-300">{{ axis.leftLabel }} ({{ 100 - modelValue.personality[axis.key] }}%)</span>
              <span class="text-[11px] text-slate-500">{{ axis.desc }}</span>
              <span class="text-amber-300">{{ axis.rightLabel }} ({{ modelValue.personality[axis.key] }}%)</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              :disabled="locked"
              :value="modelValue.personality[axis.key]"
              @input="updatePersonality(axis.key, $event.target.value)"
              class="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-700 accent-amber-400"
            />
          </div>
        </div>
      </div>

      <!-- 先天特质（0~2 个，分正面/中性/负面） -->
      <div class="rounded-lg border border-slate-800 bg-slate-950/50 p-4">
        <div class="mb-3 flex items-center justify-between">
          <div class="flex items-center gap-1.5">
            <Sparkles class="h-4 w-4 text-amber-400" />
            <span class="font-serif text-sm font-semibold text-amber-300">
              先天特质（{{ (modelValue.traits || []).length }} / 2）
            </span>
          </div>
          <button
            type="button"
            :disabled="locked || (modelValue.traits || []).length >= 2"
            @click="addTrait"
            class="rounded border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs text-slate-200 hover:border-amber-400/50 disabled:opacity-40"
          >
            + 添加特质
          </button>
        </div>

        <div v-if="(modelValue.traits || []).length === 0" class="text-xs text-slate-500">
          当前无先天特质（允许 0~2 个）。
        </div>

        <div class="space-y-2.5">
          <div
            v-for="(trait, idx) in modelValue.traits || []"
            :key="trait.id || idx"
            class="rounded-lg border border-slate-800 bg-slate-900/70 p-3 space-y-2"
          >
            <div class="flex flex-wrap items-center gap-2">
              <input
                type="text"
                :disabled="locked"
                :value="trait.name"
                @input="updateTrait(idx, 'name', $event.target.value)"
                placeholder="特质名称"
                class="flex-1 rounded border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-amber-100 focus:border-amber-400 focus:outline-none"
              />
              <select
                :disabled="locked"
                :value="trait.category"
                @change="updateTrait(idx, 'category', $event.target.value)"
                class="rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-amber-100 focus:border-amber-400 focus:outline-none"
              >
                <option v-for="(cfg, catKey) in TRAIT_CATEGORIES" :key="catKey" :value="catKey">
                  {{ cfg.label }}
                </option>
              </select>
              <span
                class="rounded border px-2 py-0.5 text-[11px]"
                :class="TRAIT_CATEGORIES[trait.category]?.badgeClass"
              >
                {{ TRAIT_CATEGORIES[trait.category]?.label }}
              </span>
              <button
                type="button"
                :disabled="locked"
                @click="removeTrait(idx)"
                class="rounded p-1 text-slate-500 hover:text-rose-300"
              >
                <X class="h-3.5 w-3.5" />
              </button>
            </div>
            <input
              type="text"
              :disabled="locked"
              :value="trait.desc"
              @input="updateTrait(idx, 'desc', $event.target.value)"
              placeholder="该特质对成长或剧情的影响说明"
              class="w-full rounded border border-slate-800 bg-slate-950 px-2.5 py-1 text-xs text-slate-300 focus:border-amber-400 focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { Lock, Unlock, RefreshCw, Users } from 'lucide-vue-next'
import {
  BLOOD_STATUS_OPTIONS,
  PARENTING_STYLES,
  MARRIAGE_STATUS_OPTIONS,
  PARENT_BLOOD_MODULES
} from '@/constants/characterPresets'

const props = defineProps({
  modelValue: { type: Object, required: true }, // { father, mother, meetStory, marriageStatus }
  fatherLocked: { type: Boolean, default: false },
  motherLocked: { type: Boolean, default: false },
  isGenerating: { type: Boolean, default: false }
})

const emit = defineEmits([
  'update:modelValue',
  'toggle-father-lock',
  'toggle-mother-lock',
  'regenerate-father',
  'regenerate-mother'
])

function updateParent(role, key, value) {
  if (role === 'father' && props.fatherLocked) return
  if (role === 'mother' && props.motherLocked) return
  emit('update:modelValue', {
    ...props.modelValue,
    [role]: { ...props.modelValue[role], [key]: value }
  })
}

function updateBloodDetail(role, key, value) {
  if (role === 'father' && props.fatherLocked) return
  if (role === 'mother' && props.motherLocked) return
  emit('update:modelValue', {
    ...props.modelValue,
    [role]: {
      ...props.modelValue[role],
      bloodDetails: { ...props.modelValue[role].bloodDetails, [key]: value }
    }
  })
}

function updateMemory(role, key, value) {
  if (role === 'father' && props.fatherLocked) return
  if (role === 'mother' && props.motherLocked) return
  emit('update:modelValue', {
    ...props.modelValue,
    [role]: {
      ...props.modelValue[role],
      memories: { ...props.modelValue[role].memories, [key]: value }
    }
  })
}

function updateShared(key, value) {
  if (props.fatherLocked && props.motherLocked) return
  emit('update:modelValue', { ...props.modelValue, [key]: value })
}
</script>

<template>
  <section class="rounded-xl border border-slate-800 bg-slate-900/60 p-6 space-y-6">
    <div class="flex items-center justify-between border-b border-slate-800 pb-3">
      <div class="flex items-center gap-2.5">
        <Users class="h-5 w-5 text-amber-400" />
        <h2 class="font-serif text-lg font-bold tracking-wider text-amber-200">二、双亲档案</h2>
      </div>
      <span class="text-xs text-slate-400">支持分别锁定或单独重抽</span>
    </div>

    <!-- 父母相识契机与婚姻现状 -->
    <div class="grid grid-cols-1 gap-4 rounded-lg border border-slate-800 bg-slate-950/50 p-4 sm:grid-cols-3">
      <div>
        <label class="mb-1.5 block text-xs text-slate-400">婚姻现状</label>
        <select
          :disabled="fatherLocked && motherLocked"
          :value="modelValue.marriageStatus"
          @change="updateShared('marriageStatus', $event.target.value)"
          class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-amber-50 focus:border-amber-400 focus:outline-none"
        >
          <option v-for="m in MARRIAGE_STATUS_OPTIONS" :key="m" :value="m">{{ m }}</option>
        </select>
      </div>
      <div class="sm:col-span-2">
        <label class="mb-1.5 block text-xs text-slate-400">父母相识契机</label>
        <input
          type="text"
          :disabled="fatherLocked && motherLocked"
          :value="modelValue.meetStory"
          @input="updateShared('meetStory', $event.target.value)"
          placeholder="两人如何相遇、相知并走到一起"
          class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-amber-50 focus:border-amber-400 focus:outline-none"
        />
      </div>
    </div>

    <!-- 父亲 & 母亲卡片 -->
    <div class="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <div
        v-for="role in ['father', 'mother']"
        :key="role"
        class="rounded-xl border p-4 space-y-4 transition-all"
        :class="
          (role === 'father' ? fatherLocked : motherLocked)
            ? 'border-amber-500/50 bg-slate-950/85'
            : 'border-slate-800 bg-slate-950/40'
        "
      >
        <!-- 卡片头 -->
        <div class="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
          <div class="flex items-center gap-2">
            <span class="font-serif text-base font-semibold" :class="role === 'father' ? 'text-sky-300' : 'text-rose-300'">
              {{ role === 'father' ? '父亲档案' : '母亲档案' }}
            </span>
            <span
              v-if="role === 'father' ? fatherLocked : motherLocked"
              class="rounded bg-amber-500/20 px-1.5 py-0.5 text-[11px] text-amber-300"
            >
              已锁定
            </span>
          </div>

          <div class="flex items-center gap-1.5">
            <button
              type="button"
              :disabled="(role === 'father' ? fatherLocked : motherLocked) || isGenerating"
              @click="emit(role === 'father' ? 'regenerate-father' : 'regenerate-mother')"
              class="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-300 hover:border-amber-400/50 disabled:opacity-40"
            >
              <RefreshCw :class="{ 'animate-spin': isGenerating && !(role === 'father' ? fatherLocked : motherLocked) }" class="h-3 w-3" />
              <span>重抽</span>
            </button>

            <button
              type="button"
              @click="emit(role === 'father' ? 'toggle-father-lock' : 'toggle-mother-lock')"
              class="flex items-center gap-1 rounded border px-2 py-1 text-xs"
              :class="
                (role === 'father' ? fatherLocked : motherLocked)
                  ? 'border-amber-400/60 bg-amber-500/20 text-amber-300'
                  : 'border-slate-700 bg-slate-800/60 text-slate-400'
              "
            >
              <Lock class="h-3 w-3" v-if="role === 'father' ? fatherLocked : motherLocked" />
              <Unlock class="h-3 w-3" v-else />
              <span>{{ (role === 'father' ? fatherLocked : motherLocked) ? '解锁' : '锁定' }}</span>
            </button>
          </div>
        </div>

        <!-- 1. 基础模块 -->
        <div class="space-y-3" :class="{ 'opacity-80': role === 'father' ? fatherLocked : motherLocked }">
          <div class="grid grid-cols-3 gap-2.5">
            <div>
              <label class="mb-1 block text-[11px] text-slate-400">姓名</label>
              <input
                type="text"
                :disabled="role === 'father' ? fatherLocked : motherLocked"
                :value="modelValue[role].name"
                @input="updateParent(role, 'name', $event.target.value)"
                class="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-amber-50 focus:border-amber-400 focus:outline-none"
              />
            </div>
            <div>
              <label class="mb-1 block text-[11px] text-slate-400">性别</label>
              <select
                :disabled="role === 'father' ? fatherLocked : motherLocked"
                :value="modelValue[role].gender"
                @change="updateParent(role, 'gender', $event.target.value)"
                class="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-amber-50 focus:border-amber-400 focus:outline-none"
              >
                <option value="男">男</option>
                <option value="女">女</option>
              </select>
            </div>
            <div>
              <label class="mb-1 block text-[11px] text-slate-400">年龄</label>
              <input
                type="number"
                min="18"
                max="90"
                :disabled="role === 'father' ? fatherLocked : motherLocked"
                :value="modelValue[role].age"
                @input="updateParent(role, 'age', Number($event.target.value))"
                class="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-amber-50 focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="mb-1 block text-[11px] text-slate-400">核心价值观（最看重什么）</label>
              <input
                type="text"
                :disabled="role === 'father' ? fatherLocked : motherLocked"
                :value="modelValue[role].coreValues"
                @input="updateParent(role, 'coreValues', $event.target.value)"
                class="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-amber-50 focus:border-amber-400 focus:outline-none"
              />
            </div>
            <div>
              <label class="mb-1 block text-[11px] text-slate-400">育儿风格</label>
              <select
                :disabled="role === 'father' ? fatherLocked : motherLocked"
                :value="modelValue[role].parentingStyle"
                @change="updateParent(role, 'parentingStyle', $event.target.value)"
                class="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-amber-50 focus:border-amber-400 focus:outline-none"
              >
                <option v-for="ps in PARENTING_STYLES" :key="ps" :value="ps">{{ ps }}</option>
              </select>
            </div>
          </div>

          <div>
            <label class="mb-1 block text-[11px] text-slate-400">性格</label>
            <input
              type="text"
              :disabled="role === 'father' ? fatherLocked : motherLocked"
              :value="modelValue[role].personality"
              @input="updateParent(role, 'personality', $event.target.value)"
              class="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-amber-50 focus:border-amber-400 focus:outline-none"
            />
          </div>

          <div>
            <label class="mb-1 block text-[11px] text-slate-400">外貌</label>
            <textarea
              rows="2"
              :disabled="role === 'father' ? fatherLocked : motherLocked"
              :value="modelValue[role].appearance"
              @input="updateParent(role, 'appearance', $event.target.value)"
              class="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-amber-50 focus:border-amber-400 focus:outline-none"
            />
          </div>

          <!-- 2. 血统模块 -->
          <div class="rounded-lg border border-slate-800/90 bg-slate-900/60 p-3 space-y-2.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-medium text-amber-300">
                {{ PARENT_BLOOD_MODULES[modelValue[role].bloodStatus]?.title || '血统档案' }}
              </span>
              <select
                :disabled="role === 'father' ? fatherLocked : motherLocked"
                :value="modelValue[role].bloodStatus"
                @change="updateParent(role, 'bloodStatus', $event.target.value)"
                class="rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-amber-100 focus:border-amber-400 focus:outline-none"
              >
                <option v-for="b in BLOOD_STATUS_OPTIONS" :key="b.value" :value="b.value">{{ b.value }}</option>
              </select>
            </div>

            <div
              v-for="f in PARENT_BLOOD_MODULES[modelValue[role].bloodStatus]?.fields || []"
              :key="f.key"
            >
              <label class="mb-0.5 block text-[11px] text-slate-400">{{ f.label }}</label>
              <input
                type="text"
                :disabled="role === 'father' ? fatherLocked : motherLocked"
                :value="modelValue[role].bloodDetails?.[f.key] || ''"
                :placeholder="f.placeholder"
                @input="updateBloodDetail(role, f.key, $event.target.value)"
                class="w-full rounded border border-slate-800 bg-slate-950 px-2.5 py-1 text-xs text-slate-200 focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          <!-- 3. 个人小传与重要回忆 -->
          <div class="rounded-lg border border-slate-800/90 bg-slate-900/60 p-3 space-y-2">
            <div class="text-xs font-medium text-amber-300">个人小传与重要回忆</div>
            <textarea
              rows="2"
              :disabled="role === 'father' ? fatherLocked : motherLocked"
              :value="modelValue[role].biography"
              @input="updateParent(role, 'biography', $event.target.value)"
              placeholder="个人小传"
              class="w-full rounded border border-slate-800 bg-slate-950 px-2.5 py-1 text-xs text-slate-200 focus:border-amber-400 focus:outline-none"
            />
            <div class="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <input
                type="text"
                :disabled="role === 'father' ? fatherLocked : motherLocked"
                :value="modelValue[role].memories?.highlight || ''"
                @input="updateMemory(role, 'highlight', $event.target.value)"
                placeholder="高光回忆"
                class="rounded border border-slate-800 bg-slate-950 px-2 py-1 text-xs text-emerald-200 focus:border-amber-400 focus:outline-none"
              />
              <input
                type="text"
                :disabled="role === 'father' ? fatherLocked : motherLocked"
                :value="modelValue[role].memories?.regret || ''"
                @input="updateMemory(role, 'regret', $event.target.value)"
                placeholder="遗憾回忆"
                class="rounded border border-slate-800 bg-slate-950 px-2 py-1 text-xs text-rose-200 focus:border-amber-400 focus:outline-none"
              />
              <input
                type="text"
                :disabled="role === 'father' ? fatherLocked : motherLocked"
                :value="modelValue[role].memories?.keepsake || ''"
                @input="updateMemory(role, 'keepsake', $event.target.value)"
                placeholder="旧物"
                class="rounded border border-slate-800 bg-slate-950 px-2 py-1 text-xs text-amber-200 focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

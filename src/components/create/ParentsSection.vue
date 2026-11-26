<script setup>
import { Lock, Unlock, RefreshCw, Users } from 'lucide-vue-next'
import { BLOOD_STATUS_OPTIONS, HOGWARTS_HOUSES } from '@/constants/characterPresets'

const props = defineProps({
  modelValue: { type: Object, required: true }, // { father: {...}, mother: {...} }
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

function updateParentField(role, key, value) {
  if (role === 'father' && props.fatherLocked) return
  if (role === 'mother' && props.motherLocked) return

  emit('update:modelValue', {
    ...props.modelValue,
    [role]: {
      ...props.modelValue[role],
      [key]: value
    }
  })
}
</script>

<template>
  <section class="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
    <div class="mb-5 flex items-center gap-2.5 border-b border-slate-800 pb-3">
      <Users class="h-5 w-5 text-amber-400"/>
      <h2 class="font-serif text-lg font-bold tracking-wider text-amber-200">二、双亲档案</h2>
      <span class="text-xs text-slate-400">（父母双方可分别锁定或单独重新生成）</span>
    </div>

    <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <!-- 父亲卡片 -->
      <div
        class="rounded-lg border p-4 transition-all"
        :class="
          fatherLocked
            ? 'border-amber-500/50 bg-slate-950/80'
            : 'border-slate-800 bg-slate-950/40'
        "
      >
        <div class="mb-4 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="font-serif text-base font-semibold text-sky-300">父亲信息</span>
            <span v-if="fatherLocked" class="rounded bg-amber-500/20 px-1.5 py-0.5 text-[11px] text-amber-300">
              已锁定
            </span>
          </div>

          <div class="flex items-center gap-1.5">
            <button
              type="button"
              :disabled="fatherLocked || isGenerating"
              @click="$emit('regenerate-father')"
              class="flex items-center gap-1 rounded border border-slate-700 bg-slate-800/80 px-2 py-1 text-xs text-slate-300 hover:border-amber-400/50 hover:text-amber-200 disabled:opacity-40"
            >
              <RefreshCw :class="{ 'animate-spin': isGenerating && !fatherLocked }" class="h-3 w-3"/>
              <span>重抽</span>
            </button>

            <button
              type="button"
              @click="$emit('toggle-father-lock')"
              class="flex items-center gap-1 rounded border px-2 py-1 text-xs"
              :class="
                fatherLocked
                  ? 'border-amber-400/60 bg-amber-500/20 text-amber-300'
                  : 'border-slate-700 bg-slate-800/60 text-slate-400 hover:text-slate-200'
              "
            >
              <Lock class="h-3 w-3" v-if="fatherLocked"/>
              <Unlock class="h-3 w-3" v-else/>
              <span>{{ fatherLocked ? '解锁' : '锁定' }}</span>
            </button>
          </div>
        </div>

        <div class="space-y-3" :class="{ 'opacity-80': fatherLocked }">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="mb-1 block text-xs text-slate-400">姓名</label>
              <input
                type="text"
                :disabled="fatherLocked"
                :value="modelValue.father.name"
                @input="updateParentField('father', 'name', $event.target.value)"
                class="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
              />
            </div>
            <div>
              <label class="mb-1 block text-xs text-slate-400">血统</label>
              <select
                :disabled="fatherLocked"
                :value="modelValue.father.bloodStatus"
                @change="updateParentField('father', 'bloodStatus', $event.target.value)"
                class="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
              >
                <option v-for="b in BLOOD_STATUS_OPTIONS" :key="b.value" :value="b.value">
                  {{ b.value }}
                </option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="mb-1 block text-xs text-slate-400">曾属学院</label>
              <select
                :disabled="fatherLocked"
                :value="modelValue.father.house"
                @change="updateParentField('father', 'house', $event.target.value)"
                class="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
              >
                <option v-for="h in HOGWARTS_HOUSES" :key="h" :value="h">{{ h }}</option>
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs text-slate-400">当前职业</label>
              <input
                type="text"
                :disabled="fatherLocked"
                :value="modelValue.father.occupation"
                @input="updateParentField('father', 'occupation', $event.target.value)"
                class="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label class="mb-1 block text-xs text-slate-400">性格与处世风格</label>
            <input
              type="text"
              :disabled="fatherLocked"
              :value="modelValue.father.personality"
              @input="updateParentField('father', 'personality', $event.target.value)"
              class="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
            />
          </div>

          <div>
            <label class="mb-1 block text-xs text-slate-400">亲子关系描述</label>
            <input
              type="text"
              :disabled="fatherLocked"
              :value="modelValue.father.relationship"
              @input="updateParentField('father', 'relationship', $event.target.value)"
              class="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
            />
          </div>
        </div>
      </div>

      <!-- 母亲卡片 -->
      <div
        class="rounded-lg border p-4 transition-all"
        :class="
          motherLocked
            ? 'border-amber-500/50 bg-slate-950/80'
            : 'border-slate-800 bg-slate-950/40'
        "
      >
        <div class="mb-4 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="font-serif text-base font-semibold text-rose-300">母亲信息</span>
            <span v-if="motherLocked" class="rounded bg-amber-500/20 px-1.5 py-0.5 text-[11px] text-amber-300">
              已锁定
            </span>
          </div>

          <div class="flex items-center gap-1.5">
            <button
              type="button"
              :disabled="motherLocked || isGenerating"
              @click="$emit('regenerate-mother')"
              class="flex items-center gap-1 rounded border border-slate-700 bg-slate-800/80 px-2 py-1 text-xs text-slate-300 hover:border-amber-400/50 hover:text-amber-200 disabled:opacity-40"
            >
              <RefreshCw :class="{ 'animate-spin': isGenerating && !motherLocked }" class="h-3 w-3"/>
              <span>重抽</span>
            </button>

            <button
              type="button"
              @click="$emit('toggle-mother-lock')"
              class="flex items-center gap-1 rounded border px-2 py-1 text-xs"
              :class="
                motherLocked
                  ? 'border-amber-400/60 bg-amber-500/20 text-amber-300'
                  : 'border-slate-700 bg-slate-800/60 text-slate-400 hover:text-slate-200'
              "
            >
              <Lock class="h-3 w-3" v-if="motherLocked"/>
              <Unlock class="h-3 w-3" v-else/>
              <span>{{ motherLocked ? '解锁' : '锁定' }}</span>
            </button>
          </div>
        </div>

        <div class="space-y-3" :class="{ 'opacity-80': motherLocked }">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="mb-1 block text-xs text-slate-400">姓名</label>
              <input
                type="text"
                :disabled="motherLocked"
                :value="modelValue.mother.name"
                @input="updateParentField('mother', 'name', $event.target.value)"
                class="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
              />
            </div>
            <div>
              <label class="mb-1 block text-xs text-slate-400">血统</label>
              <select
                :disabled="motherLocked"
                :value="modelValue.mother.bloodStatus"
                @change="updateParentField('mother', 'bloodStatus', $event.target.value)"
                class="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
              >
                <option v-for="b in BLOOD_STATUS_OPTIONS" :key="b.value" :value="b.value">
                  {{ b.value }}
                </option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="mb-1 block text-xs text-slate-400">曾属学院</label>
              <select
                :disabled="motherLocked"
                :value="modelValue.mother.house"
                @change="updateParentField('mother', 'house', $event.target.value)"
                class="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
              >
                <option v-for="h in HOGWARTS_HOUSES" :key="h" :value="h">{{ h }}</option>
              </select>
            </div>
            <div>
              <label class="mb-1 block text-xs text-slate-400">当前职业</label>
              <input
                type="text"
                :disabled="motherLocked"
                :value="modelValue.mother.occupation"
                @input="updateParentField('mother', 'occupation', $event.target.value)"
                class="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label class="mb-1 block text-xs text-slate-400">性格与处世风格</label>
            <input
              type="text"
              :disabled="motherLocked"
              :value="modelValue.mother.personality"
              @input="updateParentField('mother', 'personality', $event.target.value)"
              class="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
            />
          </div>

          <div>
            <label class="mb-1 block text-xs text-slate-400">亲子关系描述</label>
            <input
              type="text"
              :disabled="motherLocked"
              :value="modelValue.mother.relationship"
              @input="updateParentField('mother', 'relationship', $event.target.value)"
              class="w-full rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

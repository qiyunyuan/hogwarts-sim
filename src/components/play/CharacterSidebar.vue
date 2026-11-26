<script setup>
import { computed } from 'vue'
import { Sparkles, BatteryCharging, Wand2, UserCheck } from 'lucide-vue-next'

const props = defineProps({
  save: {
    type: Object,
    required: true
  }
})

const houseBadgeClass = computed(() => {
  const map = {
    格兰芬多: 'border-red-500/40 bg-red-950/50 text-red-300',
    斯莱特林: 'border-emerald-500/40 bg-emerald-950/50 text-emerald-300',
    拉文克劳: 'border-sky-500/40 bg-sky-950/50 text-sky-300',
    赫奇帕奇: 'border-yellow-500/40 bg-yellow-950/50 text-yellow-300'
  }
  return map[props.save.house] || 'border-amber-500/30 bg-amber-950/40 text-amber-300'
})

const attributeList = computed(() => {
  const attrs = props.save.profile?.protagonist?.attributes || {}
  return [
    { key: 'physique', label: '体魄', val: attrs.physique ?? 6 },
    { key: 'intellect', label: '智识', val: attrs.intellect ?? 6 },
    { key: 'perception', label: '感知', val: attrs.perception ?? 6 },
    { key: 'charisma', label: '魅力', val: attrs.charisma ?? 6 },
    { key: 'willpower', label: '意志', val: attrs.willpower ?? 6 },
    { key: 'magicAffinity', label: '魔力亲和', val: attrs.magicAffinity ?? 6 }
  ]
})

const energyPercent = computed(() => {
  const cur = props.save.stats?.energy ?? 100
  const max = props.save.stats?.maxEnergy ?? 100
  return Math.min(100, Math.round((cur / max) * 100))
})

const magicPercent = computed(() => {
  const cur = props.save.stats?.magic ?? 100
  const max = props.save.stats?.maxMagic ?? 100
  return Math.min(100, Math.round((cur / max) * 100))
})
</script>

<template>
  <aside class="flex w-full shrink-0 flex-col gap-4 border-b border-amber-500/15 bg-slate-900/60 p-4 lg:w-72 lg:border-r lg:border-b-0 lg:overflow-y-auto">
    <!-- 巫师名片 -->
    <div class="rounded-xl border border-amber-500/20 bg-slate-950/70 p-4">
      <div class="flex items-start justify-between gap-2">
        <div>
          <h2 class="font-serif text-lg font-semibold text-amber-200">
            {{ save.playerName }}
          </h2>
          <p class="mt-0.5 text-xs text-slate-400">
            {{ save.profile?.family?.bloodStatus || '巫师新生' }}
            <span v-if="save.profile?.family?.surname"> · {{ save.profile.family.surname }}家族</span>
          </p>
        </div>
        <span
          class="rounded-md border px-2 py-0.5 text-xs font-medium"
          :class="houseBadgeClass"
        >
          {{ save.house }}
        </span>
      </div>

      <p
        v-if="save.profile?.protagonist?.traits"
        class="mt-3 rounded-lg bg-slate-900/90 px-2.5 py-1.5 text-xs text-amber-300/90"
      >
        特质：{{ save.profile.protagonist.traits }}
      </p>
    </div>

    <!-- 状态条：精力 & 魔力 -->
    <div class="space-y-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
      <div>
        <div class="mb-1 flex items-center justify-between text-xs">
          <span class="flex items-center gap-1.5 text-slate-300">
            <BatteryCharging class="h-3.5 w-3.5 text-emerald-400" /> 精力
          </span>
          <span class="text-slate-400">{{ save.stats.energy }} / {{ save.stats.maxEnergy }}</span>
        </div>
        <div class="h-2 overflow-hidden rounded-full bg-slate-800">
          <div
            class="h-full rounded-full bg-emerald-500 transition-all duration-300"
            :style="{ width: `${energyPercent}%` }"
          />
        </div>
      </div>

      <div>
        <div class="mb-1 flex items-center justify-between text-xs">
          <span class="flex items-center gap-1.5 text-slate-300">
            <Sparkles class="h-3.5 w-3.5 text-sky-400" /> 魔力值
          </span>
          <span class="text-slate-400">{{ save.stats.magic }} / {{ save.stats.maxMagic }}</span>
        </div>
        <div class="h-2 overflow-hidden rounded-full bg-slate-800">
          <div
            class="h-full rounded-full bg-sky-500 transition-all duration-300"
            :style="{ width: `${magicPercent}%` }"
          />
        </div>
      </div>
    </div>

    <!-- 六维核心属性 -->
    <div class="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
      <h3 class="mb-3 flex items-center gap-1.5 font-serif text-xs font-semibold tracking-wider text-amber-300/90 uppercase">
        <Wand2 class="h-3.5 w-3.5" /> 巫师资质属性
      </h3>
      <div class="grid grid-cols-2 gap-2.5">
        <div
          v-for="attr in attributeList"
          :key="attr.key"
          class="flex items-center justify-between rounded-lg border border-slate-800/90 bg-slate-900/70 px-2.5 py-1.5 text-xs"
        >
          <span class="text-slate-400">{{ attr.label }}</span>
          <span class="font-semibold text-amber-300">{{ attr.val }}</span>
        </div>
      </div>
    </div>

    <!-- 童年印记摘要（若创角时生成了回忆） -->
    <div
      v-if="save.profile?.memory?.title"
      class="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs"
    >
      <h3 class="mb-1.5 flex items-center gap-1.5 font-serif font-semibold text-amber-300/90">
        <UserCheck class="h-3.5 w-3.5" /> 往昔印记 · {{ save.profile.memory.title }}
      </h3>
      <p class="leading-relaxed text-slate-400">
        {{ save.profile.memory.impact || save.profile.memory.content }}
      </p>
    </div>
  </aside>
</template>

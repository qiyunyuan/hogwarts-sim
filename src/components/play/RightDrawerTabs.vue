<script setup>
import { ref } from 'vue'
import { Backpack, BookOpen, Users } from 'lucide-vue-next'

defineProps({
  inventory: {
    type: Array,
    default: () => []
  },
  spells: {
    type: Array,
    default: () => []
  },
  relationships: {
    type: Array,
    default: () => []
  }
})

const activeTab = ref('inventory')

const tabs = [
  { key: 'inventory', label: '行囊', icon: Backpack },
  { key: 'spells', label: '魔咒', icon: BookOpen },
  { key: 'relationships', label: '人物', icon: Users }
]
</script>

<template>
  <aside class="flex w-full shrink-0 flex-col border-t border-amber-500/15 bg-slate-900/60 lg:w-72 lg:border-t-0 lg:border-l">
    <!-- Tab 切换头 -->
    <div class="grid grid-cols-3 border-b border-slate-800 bg-slate-950/50 p-1.5">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        type="button"
        @click="activeTab = tab.key"
        class="flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition"
        :class="
          activeTab === tab.key
            ? 'bg-amber-500/15 text-amber-300 shadow-sm'
            : 'text-slate-400 hover:text-slate-200'
        "
      >
        <component :is="tab.icon" class="h-3.5 w-3.5" />
        <span>{{ tab.label }}</span>
      </button>
    </div>

    <!-- Tab 内容列表 -->
    <div class="flex-1 space-y-2.5 overflow-y-auto p-4">
      <!-- 1. 随身行囊 -->
      <template v-if="activeTab === 'inventory'">
        <div
          v-if="inventory.length === 0"
          class="py-8 text-center text-xs text-slate-500"
        >
          行囊空空如也
        </div>
        <div
          v-for="item in inventory"
          :key="item.id"
          class="rounded-xl border border-slate-800 bg-slate-950/70 p-3"
        >
          <div class="flex items-center justify-between text-xs">
            <span class="font-medium text-amber-200">{{ item.name }}</span>
            <span class="rounded bg-slate-800 px-1.5 py-0.5 text-[11px] text-slate-300">
              ×{{ item.count }}
            </span>
          </div>
          <p class="mt-1 text-[11px] leading-relaxed text-slate-400">{{ item.desc }}</p>
        </div>
      </template>

      <!-- 2. 已学魔咒 -->
      <template v-else-if="activeTab === 'spells'">
        <div
          v-if="spells.length === 0"
          class="py-8 text-center text-xs text-slate-500"
        >
          尚未掌握任何魔咒
        </div>
        <div
          v-for="spell in spells"
          :key="spell.id"
          class="rounded-xl border border-slate-800 bg-slate-950/70 p-3"
        >
          <div class="flex items-center justify-between text-xs">
            <span class="font-medium text-sky-300">{{ spell.name }}</span>
            <span class="rounded border border-sky-500/30 bg-sky-950/40 px-1.5 py-0.5 text-[10px] text-sky-300">
              {{ spell.level }}
            </span>
          </div>
          <p class="mt-1 text-[11px] leading-relaxed text-slate-400">{{ spell.desc }}</p>
        </div>
      </template>

      <!-- 3. 人物关系 -->
      <template v-else>
        <div
          v-if="relationships.length === 0"
          class="py-8 text-center text-xs text-slate-500"
        >
          暂未结识任何同学或教授
        </div>
        <div
          v-for="npc in relationships"
          :key="npc.id"
          class="rounded-xl border border-slate-800 bg-slate-950/70 p-3"
        >
          <div class="flex items-center justify-between text-xs">
            <div>
              <span class="font-medium text-amber-200">{{ npc.name }}</span>
              <span class="ml-1.5 text-[11px] text-slate-500">{{ npc.role }}</span>
            </div>
            <span
              class="font-medium"
              :class="npc.affinity >= 0 ? 'text-emerald-400' : 'text-rose-400'"
            >
              {{ npc.affinity >= 0 ? `+${npc.affinity}` : npc.affinity }}
            </span>
          </div>
          <p class="mt-1 text-[11px] text-slate-400">{{ npc.note }}</p>
        </div>
      </template>
    </div>
  </aside>
</template>

<script setup>
import { ref } from 'vue'
import { Backpack, BookOpen, Users, Map } from 'lucide-vue-next'

defineProps({
  inventory: { type: Array, default: () => [] },
  spells: { type: Array, default: () => [] },
  relationships: { type: Array, default: () => [] },
  worldMap: {
    type: Object,
    default: () => ({ homeMap: [], neighborhoodMap: [] })
  },
  currentLocation: { type: String, default: '' }
})

const emit = defineEmits(['select-location'])

const activeTab = ref('inventory')
const mapSubTab = ref('homeMap')

const tabs = [
  { key: 'inventory', label: '行囊', icon: Backpack },
  { key: 'spells', label: '魔咒', icon: BookOpen },
  { key: 'relationships', label: '人物', icon: Users },
  { key: 'map', label: '地图', icon: Map }
]
</script>

<template>
  <aside class="flex w-full flex-col bg-slate-900/60 lg:h-full">
    <div class="sticky top-0 z-10 grid grid-cols-4 border-b border-slate-800 bg-slate-950/90 p-1 backdrop-blur">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        type="button"
        @click="activeTab = tab.key"
        class="flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-medium transition"
        :class="activeTab === tab.key ? 'bg-amber-500/15 text-amber-300' : 'text-slate-400 hover:text-slate-200'"
      >
        <component :is="tab.icon" class="h-3.5 w-3.5" />
        <span>{{ tab.label }}</span>
      </button>
    </div>

    <div class="flex-1 space-y-2.5 p-4 lg:overflow-y-auto">
      <template v-if="activeTab === 'inventory'">
        <div v-if="inventory.length === 0" class="py-8 text-center text-xs text-slate-500">行囊空空如也</div>
        <div v-for="item in inventory" :key="item.id" class="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
          <div class="flex items-center justify-between text-xs">
            <span class="font-medium text-amber-200">{{ item.name }}</span>
            <span class="rounded bg-slate-800 px-1.5 py-0.5 text-[11px] text-slate-300">×{{ item.count }}</span>
          </div>
          <p class="mt-1 text-[11px] leading-relaxed text-slate-400">{{ item.desc }}</p>
        </div>
      </template>

      <template v-else-if="activeTab === 'spells'">
        <div v-if="spells.length === 0" class="py-8 text-center text-xs text-slate-500">尚未掌握任何能力或魔咒</div>
        <div v-for="spell in spells" :key="spell.id" class="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
          <div class="flex items-center justify-between text-xs">
            <span class="font-medium text-sky-300">{{ spell.name }}</span>
            <span class="rounded border border-sky-500/30 bg-sky-950/40 px-1.5 py-0.5 text-[10px] text-sky-300">
              {{ spell.level }}
            </span>
          </div>
          <p class="mt-1 text-[11px] leading-relaxed text-slate-400">{{ spell.desc }}</p>
        </div>
      </template>

      <template v-else-if="activeTab === 'relationships'">
        <div v-if="relationships.length === 0" class="py-8 text-center text-xs text-slate-500">暂未结识任何人物</div>
        <div v-for="npc in relationships" :key="npc.id" class="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
          <div class="flex items-center justify-between text-xs">
            <div>
              <span class="font-medium text-amber-200">{{ npc.name }}</span>
              <span class="ml-1.5 text-[11px] text-slate-500">{{ npc.role }}</span>
            </div>
            <span class="font-medium" :class="npc.affinity >= 0 ? 'text-emerald-400' : 'text-rose-400'">
              {{ npc.affinity >= 0 ? `+${npc.affinity}` : npc.affinity }}
            </span>
          </div>
          <p class="mt-1 text-[11px] text-slate-400">{{ npc.note }}</p>
        </div>
      </template>

      <template v-else>
        <div class="flex rounded-lg border border-slate-800 bg-slate-950 p-0.5 text-[11px]">
          <button
            type="button"
            @click="mapSubTab = 'homeMap'"
            class="flex-1 rounded-md py-1.5 transition"
            :class="mapSubTab === 'homeMap' ? 'bg-amber-500/20 text-amber-300' : 'text-slate-400'"
          >
            家里小地图
          </button>
          <button
            type="button"
            @click="mapSubTab = 'neighborhoodMap'"
            class="flex-1 rounded-md py-1.5 transition"
            :class="mapSubTab === 'neighborhoodMap' ? 'bg-amber-500/20 text-amber-300' : 'text-slate-400'"
          >
            居住地周围
          </button>
        </div>

        <div v-if="(worldMap[mapSubTab] || []).length === 0" class="py-8 text-center text-xs text-slate-500">
          暂无地图节点
        </div>

        <button
          v-for="node in worldMap[mapSubTab] || []"
          :key="node.id"
          type="button"
          @click="emit('select-location', node.name)"
          class="w-full text-left rounded-xl border p-3 transition"
          :class="
            currentLocation === node.name
              ? 'border-amber-400/60 bg-amber-500/10'
              : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
          "
        >
          <div class="flex items-center justify-between text-xs">
            <span class="font-medium text-amber-200">{{ node.name }}</span>
            <span v-if="currentLocation === node.name" class="text-[10px] text-amber-400">当前位置</span>
          </div>
          <p class="mt-1 text-[11px] leading-relaxed text-slate-400">{{ node.desc }}</p>
          <p v-if="node.highlight" class="mt-1 text-[10px] text-amber-300/80">{{ node.highlight }}</p>
        </button>
      </template>
    </div>
  </aside>
</template>

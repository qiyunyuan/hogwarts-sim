<script setup>
import { ref } from 'vue'
import { Lock, Unlock, RefreshCw, Castle, MapPin, Plus, Trash2 } from 'lucide-vue-next'
import { WEALTH_LEVELS, FAMILY_ATMOSPHERE_TAGS } from '@/constants/characterPresets'

const props = defineProps({
  modelValue: { type: Object, required: true },
  mapData: { type: Object, required: true }, // { homeMap: [], neighborhoodMap: [] }
  locked: { type: Boolean, default: false },
  isGenerating: { type: Boolean, default: false }
})

const emit = defineEmits(['update:modelValue', 'update:mapData', 'toggle-lock', 'regenerate-single'])

const activeMapLayer = ref('homeMap') // 'homeMap' | 'neighborhoodMap'
const customKeyword = ref('')

function updateFamilyField(key, value) {
  if (props.locked) return
  emit('update:modelValue', { ...props.modelValue, [key]: value })
}

function toggleKeyword(kw) {
  if (props.locked) return
  const list = Array.isArray(props.modelValue.atmosphereKeywords)
    ? [...props.modelValue.atmosphereKeywords]
    : []
  const idx = list.indexOf(kw)
  if (idx >= 0) {
    list.splice(idx, 1)
  } else if (list.length < 4) {
    list.push(kw)
  }
  updateFamilyField('atmosphereKeywords', list)
}

function addCustomKeyword() {
  if (props.locked) return
  const trimmed = customKeyword.value.trim()
  if (!trimmed) return
  const list = Array.isArray(props.modelValue.atmosphereKeywords)
    ? [...props.modelValue.atmosphereKeywords]
    : []
  if (!list.includes(trimmed) && list.length < 4) {
    list.push(trimmed)
    updateFamilyField('atmosphereKeywords', list)
  }
  customKeyword.value = ''
}

function addMapNode() {
  if (props.locked) return
  const layer = activeMapLayer.value
  const currentList = Array.isArray(props.mapData[layer]) ? [...props.mapData[layer]] : []
  currentList.push({
    id: `${layer}_${Date.now()}`,
    name: layer === 'homeMap' ? '新房间' : '新周边地点',
    desc: '',
    highlight: ''
  })
  emit('update:mapData', { ...props.mapData, [layer]: currentList })
}

function updateMapNode(index, field, val) {
  if (props.locked) return
  const layer = activeMapLayer.value
  const currentList = [...(props.mapData[layer] || [])]
  currentList[index] = { ...currentList[index], [field]: val }
  emit('update:mapData', { ...props.mapData, [layer]: currentList })
}

function removeMapNode(index) {
  if (props.locked) return
  const layer = activeMapLayer.value
  const currentList = [...(props.mapData[layer] || [])]
  currentList.splice(index, 1)
  emit('update:mapData', { ...props.mapData, [layer]: currentList })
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
        <Castle class="h-5 w-5 text-amber-400" />
        <h2 class="font-serif text-lg font-bold tracking-wider text-amber-200">一、家族与居住地地图</h2>
        <span v-if="locked" class="rounded bg-amber-500/20 px-2 py-0.5 text-xs text-amber-300">已锁定</span>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          :disabled="locked || isGenerating"
          @click="$emit('regenerate-single')"
          class="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1.5 text-xs text-slate-300 transition hover:border-amber-400/50 hover:text-amber-200 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RefreshCw :class="{ 'animate-spin': isGenerating && !locked }" class="h-3.5 w-3.5" />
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
          <Lock class="h-3.5 w-3.5" v-if="locked" />
          <Unlock class="h-3.5 w-3.5" v-else />
          <span>{{ locked ? '解锁' : '锁定' }}</span>
        </button>
      </div>
    </div>

    <div class="space-y-5" :class="{ 'opacity-80': locked }">
      <!-- 家族基础四项 -->
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label class="mb-1.5 block text-xs text-slate-400">姓氏</label>
          <input
            type="text"
            :disabled="locked"
            :value="modelValue.surname"
            @input="updateFamilyField('surname', $event.target.value)"
            placeholder="例如：霍桑"
            class="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
          />
        </div>

        <div>
          <label class="mb-1.5 block text-xs text-slate-400">居住地</label>
          <input
            type="text"
            :disabled="locked"
            :value="modelValue.residence"
            @input="updateFamilyField('residence', $event.target.value)"
            placeholder="例如：英格兰乡野石屋"
            class="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
          />
        </div>

        <div>
          <label class="mb-1.5 block text-xs text-slate-400">经济状况</label>
          <select
            :disabled="locked"
            :value="modelValue.wealth"
            @change="updateFamilyField('wealth', $event.target.value)"
            class="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
          >
            <option v-for="w in WEALTH_LEVELS" :key="w.value" :value="w.value">
              {{ w.value }}（初始 {{ w.galleons }} 加隆）
            </option>
          </select>
        </div>
      </div>

      <!-- 家庭氛围关键词 -->
      <div>
        <label class="mb-1.5 block text-xs text-slate-400">家庭氛围关键词（最多 4 个）</label>
        <div class="mb-2 flex flex-wrap gap-1.5">
          <button
            v-for="tag in FAMILY_ATMOSPHERE_TAGS"
            :key="tag"
            type="button"
            :disabled="locked"
            @click="toggleKeyword(tag)"
            class="rounded-full border px-2.5 py-1 text-xs transition disabled:cursor-not-allowed"
            :class="
              (modelValue.atmosphereKeywords || []).includes(tag)
                ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                : 'border-slate-700 bg-slate-950/60 text-slate-400 hover:border-slate-500'
            "
          >
            {{ tag }}
          </button>
        </div>
        <div class="flex gap-2">
          <input
            v-model="customKeyword"
            type="text"
            :disabled="locked"
            placeholder="添加自定义氛围词..."
            @keydown.enter.prevent="addCustomKeyword"
            class="flex-1 rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-1.5 text-xs text-amber-50 focus:border-amber-400 focus:outline-none disabled:cursor-not-allowed"
          />
          <button
            type="button"
            :disabled="locked"
            @click="addCustomKeyword"
            class="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-200 hover:border-amber-400/50 disabled:opacity-40"
          >
            添加
          </button>
        </div>
      </div>

      <!-- 双层地图（家里小地图 + 居住地周围） -->
      <div class="rounded-lg border border-slate-800 bg-slate-950/60 p-4">
        <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <MapPin class="h-4 w-4 text-amber-400" />
            <span class="font-serif text-sm font-semibold text-amber-200">双层居住地地图</span>
          </div>

          <div class="flex items-center gap-2">
            <div class="flex rounded-lg border border-slate-800 bg-slate-900 p-0.5 text-xs">
              <button
                type="button"
                @click="activeMapLayer = 'homeMap'"
                class="rounded-md px-2.5 py-1 transition"
                :class="activeMapLayer === 'homeMap' ? 'bg-amber-500/20 text-amber-300' : 'text-slate-400'"
              >
                家里小地图 ({{ (mapData.homeMap || []).length }})
              </button>
              <button
                type="button"
                @click="activeMapLayer = 'neighborhoodMap'"
                class="rounded-md px-2.5 py-1 transition"
                :class="activeMapLayer === 'neighborhoodMap' ? 'bg-amber-500/20 text-amber-300' : 'text-slate-400'"
              >
                居住地周围 ({{ (mapData.neighborhoodMap || []).length }})
              </button>
            </div>

            <button
              type="button"
              :disabled="locked"
              @click="addMapNode"
              class="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs text-slate-200 hover:border-amber-400/50 disabled:opacity-40"
            >
              <Plus class="h-3.5 w-3.5" />
              <span>新增节点</span>
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div
            v-for="(node, idx) in mapData[activeMapLayer] || []"
            :key="node.id || idx"
            class="rounded-lg border border-slate-800 bg-slate-900/70 p-3 space-y-2"
          >
            <div class="flex items-center gap-2">
              <input
                type="text"
                :disabled="locked"
                :value="node.name"
                @input="updateMapNode(idx, 'name', $event.target.value)"
                placeholder="地点名称"
                class="flex-1 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs font-medium text-amber-200 focus:border-amber-400 focus:outline-none"
              />
              <button
                type="button"
                :disabled="locked"
                @click="removeMapNode(idx)"
                class="rounded p-1 text-slate-500 hover:bg-rose-950/50 hover:text-rose-300 disabled:opacity-30"
              >
                <Trash2 class="h-3.5 w-3.5" />
              </button>
            </div>
            <input
              type="text"
              :disabled="locked"
              :value="node.desc"
              @input="updateMapNode(idx, 'desc', $event.target.value)"
              placeholder="环境与空间描述"
              class="w-full rounded border border-slate-800 bg-slate-950 px-2 py-1 text-xs text-slate-300 focus:border-amber-400 focus:outline-none"
            />
            <input
              type="text"
              :disabled="locked"
              :value="node.highlight"
              @input="updateMapNode(idx, 'highlight', $event.target.value)"
              placeholder="亮点/可互动线索"
              class="w-full rounded border border-slate-800 bg-slate-950 px-2 py-1 text-[11px] text-amber-300/80 focus:border-amber-400 focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

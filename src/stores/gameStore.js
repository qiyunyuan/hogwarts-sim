import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { saveDB } from '@/db/saveDB'

// 补全/规范化存档结构，确保所有新老字段完整可用
function normalizeSaveData(raw) {
  const profile = raw.profile || {}
  const homeResidence = profile.family?.residence || '英国郊外的家中'

  return {
    id: raw.id,
    playerName: raw.playerName || '无名新生',
    house: raw.house || '未分院',
    year: raw.year ?? 1,
    dateText: raw.dateText || '1991年7月31日 · 清晨',
    location: raw.location || homeResidence,
    chapter: raw.chapter || '第一章 · 翡翠墨水的来信',
    galleons: raw.galleons ?? 50,
    stats: {
      energy: raw.stats?.energy ?? 100,
      maxEnergy: raw.stats?.maxEnergy ?? 100,
      magic: raw.stats?.magic ?? 100,
      maxMagic: raw.stats?.maxMagic ?? 100,
      housePoints: raw.stats?.housePoints ?? 0
    },
    profile,
    inventory: Array.isArray(raw.inventory)
      ? raw.inventory
      : [
          {
            id: 'item_keepsake',
            name: '旧怀表与随身笔记',
            category: '日常用品',
            count: 1,
            desc: '陪伴你度过童年的随身物件，记录着一些零散的奇思妙想。'
          }
        ],
    spells: Array.isArray(raw.spells) ? raw.spells : [],
    relationships: Array.isArray(raw.relationships) ? raw.relationships : [],
    storyLogs: Array.isArray(raw.storyLogs) ? raw.storyLogs : [],
    currentOptions: Array.isArray(raw.currentOptions) ? raw.currentOptions : [],
    updatedAt: raw.updatedAt || Date.now()
  }
}

export const useGameStore = defineStore('game', () => {
  const savesList = ref([])
  const currentSave = ref(null)
  const isLoading = ref(false)
  const isGeneratingTurn = ref(false) // AI 正在推演剧情的加载锁

  const hasSaves = computed(() => savesList.value.length > 0)

  const latestSave = computed(() => {
    if (!hasSaves.value) return null
    return [...savesList.value].sort((a, b) => b.updatedAt - a.updatedAt)[0]
  })

  async function fetchSaves() {
    isLoading.value = true
    try {
      savesList.value = await saveDB.getAllSaves()
    } finally {
      isLoading.value = false
    }
  }

  async function startNewGame(payload = {}) {
    const isLegacyString = typeof payload === 'string'
    const playerName = isLegacyString ? payload : (payload.playerName || '无名新生')

    const baseData = normalizeSaveData({
      playerName,
      house: '未分院',
      year: 1,
      galleons: isLegacyString ? 50 : (payload.galleons ?? 50),
      chapter: '九又四分之三站台',
      profile: isLegacyString ? null : (payload.profile || null),
      storyLogs: [],
      currentOptions: []
    })

    delete baseData.id
    const newId = await saveDB.createSave(baseData)
    currentSave.value = { id: newId, ...baseData, updatedAt: Date.now() }
    await fetchSaves()
  }

  function loadGame(save) {
    currentSave.value = normalizeSaveData(save)
  }

  async function removeSave(id) {
    await saveDB.deleteSave(id)
    if (currentSave.value?.id === id) {
      currentSave.value = null
    }
    await fetchSaves()
  }

  // 持久化当前存档到 IndexedDB
  async function persistCurrentSave() {
    if (!currentSave.value) return
    await saveDB.updateSave(currentSave.value)
    await fetchSaves()
  }

  // 追加一条剧情记录
  function appendStoryLog(entry) {
    if (!currentSave.value) return
    currentSave.value.storyLogs.push({
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
      ...entry
    })
  }

  // 玩家手动编辑某一条剧情文本
  async function updateStoryEntryContent(entryId, newContent) {
    if (!currentSave.value) return
    const target = currentSave.value.storyLogs.find((item) => item.id === entryId)
    if (target && newContent.trim()) {
      target.content = newContent.trim()
      target.isEdited = true
      await persistCurrentSave()
    }
  }

  // 应用 AI 返回的状态变更（加隆、精力、地点、时间、物品、好感度等）
  function applyTurnStateChanges(changes = {}) {
    if (!currentSave.value || !changes) return
    const s = currentSave.value

    if (changes.location) s.location = changes.location
    if (changes.dateText) s.dateText = changes.dateText
    if (changes.chapter) s.chapter = changes.chapter
    if (changes.house && changes.house !== '未分院') s.house = changes.house

    if (typeof changes.galleonsDelta === 'number') {
      s.galleons = Math.max(0, s.galleons + changes.galleonsDelta)
    }
    if (typeof changes.energyDelta === 'number') {
      s.stats.energy = Math.max(0, Math.min(s.stats.maxEnergy, s.stats.energy + changes.energyDelta))
    }
    if (typeof changes.magicDelta === 'number') {
      s.stats.magic = Math.max(0, Math.min(s.stats.maxMagic, s.stats.magic + changes.magicDelta))
    }
    if (typeof changes.housePointsDelta === 'number') {
      s.stats.housePoints += changes.housePointsDelta
    }

    // 新增物品
    if (Array.isArray(changes.addItems)) {
      changes.addItems.forEach((item) => {
        const existing = s.inventory.find((i) => i.name === item.name)
        if (existing) {
          existing.count += item.count || 1
        } else {
          s.inventory.push({
            id: `item_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
            name: item.name,
            category: item.category || '杂物',
            count: item.count || 1,
            desc: item.desc || '旅途中获得的物品。'
          })
        }
      })
    }

    // 习得新魔咒
    if (Array.isArray(changes.addSpells)) {
      changes.addSpells.forEach((sp) => {
        if (!s.spells.some((existing) => existing.name === sp.name)) {
          s.spells.push({
            id: `spell_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
            name: sp.name,
            type: sp.type || '魔咒',
            level: sp.level || '入门',
            desc: sp.desc || '新掌握的魔法技巧。'
          })
        }
      })
    }

    // 更新 NPC 关系
    if (Array.isArray(changes.relationshipUpdates)) {
      changes.relationshipUpdates.forEach((rel) => {
        const target = s.relationships.find((r) => r.name === rel.name)
        if (target) {
          target.affinity = Math.max(-100, Math.min(100, (target.affinity || 0) + (rel.affinityDelta || 0)))
          if (rel.note) target.note = rel.note
        } else {
          s.relationships.push({
            id: `npc_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
            name: rel.name,
            role: rel.role || '霍格沃茨师生',
            affinity: rel.affinityDelta || 10,
            note: rel.note || '初识'
          })
        }
      })
    }
  }

  return {
    savesList,
    currentSave,
    isLoading,
    isGeneratingTurn,
    hasSaves,
    latestSave,
    fetchSaves,
    startNewGame,
    loadGame,
    removeSave,
    persistCurrentSave,
    appendStoryLog,
    updateStoryEntryContent,
    applyTurnStateChanges
  }
})

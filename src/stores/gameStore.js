import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { saveDB } from '@/db/saveDB'

function buildInitialRelationships(profile) {
  const father = profile?.parents?.father
  const mother = profile?.parents?.mother
  const list = []

  if (father?.name) {
    list.push({
      id: 'npc_father',
      name: father.name,
      role: `父亲 · ${father.bloodDetails?.career || father.bloodStatus || '家人'}`,
      affinity: Number.isFinite(Number(father.initialAffinity)) ? Number(father.initialAffinity) : 65,
      note: father.coreValues ? `重视：${father.coreValues}` : '家庭成员'
    })
  }

  if (mother?.name) {
    list.push({
      id: 'npc_mother',
      name: mother.name,
      role: `母亲 · ${mother.bloodDetails?.career || mother.bloodStatus || '家人'}`,
      affinity: Number.isFinite(Number(mother.initialAffinity)) ? Number(mother.initialAffinity) : 70,
      note: mother.coreValues ? `重视：${mother.coreValues}` : '家庭成员'
    })
  }

  return list
}

function buildInitialWorldMap(profile) {
  const homeMap = Array.isArray(profile?.map?.homeMap) ? profile.map.homeMap : []
  const neighborhoodMap = Array.isArray(profile?.map?.neighborhoodMap) ? profile.map.neighborhoodMap : []
  return {
    homeMap,
    neighborhoodMap
  }
}

function normalizeSaveData(raw) {
  const profile = raw.profile || {}
  const homeResidence =
    profile.map?.homeMap?.[0]?.name ||
    profile.family?.residence ||
    '家中'

  const relationships =
    Array.isArray(raw.relationships) && raw.relationships.length > 0
      ? raw.relationships
      : buildInitialRelationships(profile)

  const worldMap =
    raw.worldMap && (Array.isArray(raw.worldMap.homeMap) || Array.isArray(raw.worldMap.neighborhoodMap))
      ? raw.worldMap
      : buildInitialWorldMap(profile)

  return {
    id: raw.id,
    playerName: raw.playerName || '无名新生',
    house: raw.house || '未入学',
    year: raw.year ?? 0,
    dateText: raw.dateText || `${profile.protagonist?.birthDate || '1980-07-31'} · 出生`,
    location: raw.location || homeResidence,
    chapter: raw.chapter || '序章 · 生命的起点',
    galleons: raw.galleons ?? 50,
    stats: {
      energy: raw.stats?.energy ?? 100,
      maxEnergy: raw.stats?.maxEnergy ?? 100,
      magic: raw.stats?.magic ?? 100,
      maxMagic: raw.stats?.maxMagic ?? 100,
      housePoints: raw.stats?.housePoints ?? 0
    },
    profile,
    worldMap,
    inventory: Array.isArray(raw.inventory)
      ? raw.inventory
      : [
          {
            id: 'item_keepsake',
            name: '成长手记',
            category: '日常用品',
            count: 1,
            desc: '记录幼年点滴与见闻的随身簿册。'
          }
        ],
    spells: Array.isArray(raw.spells) ? raw.spells : [],
    relationships,
    storyLogs: Array.isArray(raw.storyLogs) ? raw.storyLogs : [],
    currentOptions: Array.isArray(raw.currentOptions) ? raw.currentOptions : [],
    updatedAt: raw.updatedAt || Date.now()
  }
}

export const useGameStore = defineStore('game', () => {
  const savesList = ref([])
  const currentSave = ref(null)
  const isLoading = ref(false)
  const isGeneratingTurn = ref(false)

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
    const playerName = isLegacyString ? payload : payload.playerName || '无名新生'
    const profile = isLegacyString ? null : payload.profile || null

    const baseData = normalizeSaveData({
      playerName,
      house: '未入学',
      year: 0,
      galleons: isLegacyString ? 50 : payload.galleons ?? 50,
      chapter: '序章 · 生命的起点',
      profile,
      worldMap: buildInitialWorldMap(profile),
      relationships: buildInitialRelationships(profile),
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

  async function persistCurrentSave() {
    if (!currentSave.value) return
    await saveDB.updateSave(currentSave.value)
    await fetchSaves()
  }

  function appendStoryLog(entry) {
    if (!currentSave.value) return
    currentSave.value.storyLogs.push({
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
      ...entry
    })
  }

  async function updateStoryEntryContent(entryId, newContent) {
    if (!currentSave.value) return
    const target = currentSave.value.storyLogs.find((item) => item.id === entryId)
    if (target && newContent.trim()) {
      target.content = newContent.trim()
      target.isEdited = true
      await persistCurrentSave()
    }
  }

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
            role: rel.role || '人物',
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

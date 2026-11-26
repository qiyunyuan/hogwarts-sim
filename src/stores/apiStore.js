import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apiConfigDB } from '@/db/apiConfigDB'
import { llmService } from '@/services/llmService'

const ACTIVE_ID_STORAGE_KEY = 'hogwarts_active_api_id'

export const useApiStore = defineStore('api', () => {
  const profiles = ref([])
  const activeProfileId = ref(localStorage.getItem(ACTIVE_ID_STORAGE_KEY) || '')
  const isFetchingModels = ref(false)
  const fetchError = ref('')

  // 当前正在使用的 API 分组对象
  const activeProfile = computed(() => {
    return profiles.value.find((p) => p.id === activeProfileId.value) || null
  })

  // 是否已具备可用的 API（用于游戏内判断是否配置完成）
  const isReady = computed(() => {
    const p = activeProfile.value
    return Boolean(p && p.baseUrl && p.apiKey && p.selectedModel)
  })

  // 初始化：从 IndexedDB 加载所有 API 分组
  async function initProfiles() {
    const list = await apiConfigDB.getAllProfiles()
    profiles.value = list.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0))

    // 如果当前选中的 ID 不存在，默认选中第一个
    if (profiles.value.length > 0 && !activeProfile.value) {
      setActiveProfile(profiles.value[0].id)
    }
  }

  // 切换当前激活的 API 分组
  function setActiveProfile(id) {
    activeProfileId.value = id
    localStorage.setItem(ACTIVE_ID_STORAGE_KEY, id)
    fetchError.value = ''
  }

  // 新建一个空白 API 分组
  async function createNewProfile(name = '新魔法契约') {
    const newProfile = {
      id: `api_${Date.now()}`,
      name,
      baseUrl: 'https://api.openai.com/v1',
      apiKey: '',
      models: [],
      selectedModel: '',
      createdAt: Date.now()
    }
    await apiConfigDB.saveProfile(newProfile)
    profiles.value.push(newProfile)
    setActiveProfile(newProfile.id)
    return newProfile
  }

  // 保存当前分组修改
  async function updateProfile(profileData) {
    const saved = await apiConfigDB.saveProfile(profileData)
    const idx = profiles.value.findIndex((p) => p.id === saved.id)
    if (idx !== -1) {
      profiles.value[idx] = saved
    }
    return saved
  }

  // 删除分组
  async function removeProfile(id) {
    await apiConfigDB.deleteProfile(id)
    profiles.value = profiles.value.filter((p) => p.id !== id)

    if (activeProfileId.value === id) {
      const nextId = profiles.value[0]?.id || ''
      setActiveProfile(nextId)
    }
  }

  // 为指定分组拉取模型列表并存入 IndexedDB
  async function fetchModelsForProfile(profileDraft) {
    if (!profileDraft.baseUrl || !profileDraft.apiKey) {
      fetchError.value = '请先填写完整的接口地址 (URL) 与密钥 (API Key)'
      return
    }

    isFetchingModels.value = true
    fetchError.value = ''

    try {
      const models = await llmService.fetchAvailableModels(
        profileDraft.baseUrl,
        profileDraft.apiKey
      )
      if (models.length === 0) {
        fetchError.value = '连接成功，但未返回任何可用模型'
        return
      }

      // 更新模型列表；如果原选定模型不在新列表中，自动默认选中第一个
      const nextSelected = models.includes(profileDraft.selectedModel)
        ? profileDraft.selectedModel
        : models[0]

      const updated = await updateProfile({
        ...profileDraft,
        models,
        selectedModel: nextSelected
      })
      return updated
    } catch (err) {
      fetchError.value = err.message || '拉取模型失败，请检查网络或跨域限制'
      throw err
    } finally {
      isFetchingModels.value = false
    }
  }

  return {
    profiles,
    activeProfileId,
    activeProfile,
    isReady,
    isFetchingModels,
    fetchError,
    initProfiles,
    setActiveProfile,
    createNewProfile,
    updateProfile,
    removeProfile,
    fetchModelsForProfile
  }
})

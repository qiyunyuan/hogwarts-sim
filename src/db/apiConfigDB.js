const DB_NAME = 'HogwartsApiDB'
const DB_VERSION = 1
const STORE_NAME = 'api_profiles'

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onupgradeneeded = (event) => {
      const db = event.target.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        // 使用自定义字符串 id 作为主键（如 'api_171000000'）
        db.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export const apiConfigDB = {
  // 读取所有 API 分组配置
  async getAllProfiles() {
    const db = await openDB()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly')
      const store = tx.objectStore(STORE_NAME)
      const request = store.getAll()
      request.onsuccess = () => resolve(request.result || [])
      request.onerror = () => reject(request.error)
    })
  },

  // 保存配置（新增或覆盖更新）
  async saveProfile(profile) {
    const db = await openDB()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      const store = tx.objectStore(STORE_NAME)
      // 剥离 Vue 响应式 Proxy，确保存入纯对象
      const rawData = JSON.parse(JSON.stringify({
        ...profile,
        updatedAt: Date.now()
      }))
      const request = store.put(rawData)
      request.onsuccess = () => resolve(rawData)
      request.onerror = () => reject(request.error)
    })
  },

  // 删除指定 API 分组
  async deleteProfile(id) {
    const db = await openDB()
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      const store = tx.objectStore(STORE_NAME)
      const request = store.delete(id)
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }
}

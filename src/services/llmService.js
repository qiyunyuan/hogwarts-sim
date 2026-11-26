/**
 * 规范化 Base URL
 * 例如: https://api.openai.com -> https://api.openai.com/v1
 *      https://api.deepseek.com/v1/ -> https://api.deepseek.com/v1
 */
export function normalizeBaseUrl(rawUrl) {
  let clean = rawUrl.trim().replace(/\/+$/, '')
  if (!clean) return ''
  // 如果没有以 /v1 结尾，自动补全 /v1（兼容绝大多数中转站与官方接口）
  if (!clean.endsWith('/v1')) {
    clean += '/v1'
  }
  return clean
}

export const llmService = {
  /**
   * 拉取远端可用模型列表
   */
  async fetchAvailableModels(baseUrl, apiKey) {
    const endpoint = `${normalizeBaseUrl(baseUrl)}/models`

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey.trim()}`,
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      const errText = await response.text().catch(() => '')
      throw new Error(`连接魔法部失败 (${response.status}): ${errText || response.statusText}`)
    }

    const json = await response.json()
    // 兼容标准 OpenAI 格式 { data: [{ id: '...' }] }
    const list = Array.isArray(json.data) ? json.data : []
    return list
      .map((item) => item.id)
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b))
  },

  /**
   * 通用对话请求（支持 JSON 格式输出）
   */
  async chatCompletion({ baseUrl, apiKey, model, messages, temperature = 0.85 }) {
    const endpoint = `${normalizeBaseUrl(baseUrl)}/chat/completions`

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey.trim()}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model,
        messages,
        temperature
      })
    })

    if (!response.ok) {
      const errText = await response.text().catch(() => '')
      throw new Error(`施法请求失败 (${response.status}): ${errText || response.statusText}`)
    }

    const json = await response.json()
    const content = json.choices?.[0]?.message?.content
    if (!content) {
      throw new Error('魔法水晶球未返回任何有效内容')
    }
    return content
  }
}


import { llmService } from '@/services/llmService'
import {
  ATTRIBUTE_TOTAL_POINTS,
  ATTRIBUTE_MIN,
  ATTRIBUTE_MAX,
  BLOOD_STATUS_OPTIONS,
  WEALTH_LEVELS,
  HOGWARTS_HOUSES
} from '@/constants/characterPresets'

/**
 * 提取并清洗大模型返回的 JSON 字符串（兼容 ```json 代码块）
 */
function parseJsonSafely(rawText) {
  const cleaned = rawText
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()
  return JSON.parse(cleaned)
}

/**
 * 校验并修正 6 项基础属性，确保严格符合总点数 36 且每项在 [1, 10]
 */
function normalizeAttributes(attrs) {
  const keys = ['physique', 'intellect', 'perception', 'charisma', 'willpower', 'magicAffinity']
  const result = {}
  keys.forEach((k) => {
    const val = Number(attrs?.[k])
    result[k] = Number.isFinite(val)
      ? Math.max(ATTRIBUTE_MIN, Math.min(ATTRIBUTE_MAX, Math.round(val)))
      : 6
  })

  let sum = keys.reduce((acc, k) => acc + result[k], 0)
  let safety = 0
  while (sum !== ATTRIBUTE_TOTAL_POINTS && safety < 100) {
    safety++
    const randomKey = keys[Math.floor(Math.random() * keys.length)]
    if (sum < ATTRIBUTE_TOTAL_POINTS && result[randomKey] < ATTRIBUTE_MAX) {
      result[randomKey]++
      sum++
    } else if (sum > ATTRIBUTE_TOTAL_POINTS && result[randomKey] > ATTRIBUTE_MIN) {
      result[randomKey]--
      sum--
    }
  }
  return result
}

/**
 * 校验并修正八维性格滑块 [0, 100]
 */
function normalizePersonality(pers) {
  const keys = ['bravery', 'rationality', 'order', 'ambition']
  const result = {}
  keys.forEach((k) => {
    const val = Number(pers?.[k])
    result[k] = Number.isFinite(val) ? Math.max(0, Math.min(100, Math.round(val))) : 50
  })
  return result
}

/**
 * 本地离线随机生成（当用户未配置 API Key 时平滑降级）
 */
function generateOfflineFallback(currentData, locks) {
  const surnames = ['沙菲克', '沙克尔', '罗齐尔', '福克斯', '博恩斯', '克劳奇', '奥利凡德', '芬奇', '温特', '布莱克伍德']
  const maleNames = ['塞巴斯蒂安', '卡斯帕', '朱利安', '西奥多', '艾德里安', '卢卡斯']
  const femaleNames = ['塞琳娜', '伊芙琳', '奥菲莉亚', '莉莉安', '维奥莱特', '克拉丽莎']
  const fatherNames = ['亚历山大', '理查德', '埃德蒙', '塞缪尔', '亨利', '马库斯']
  const motherNames = ['埃莉诺', '玛格丽特', '维多利亚', '海伦娜', '索菲亚', '凯瑟琳']
  const jobs = ['魔法部傲罗办公室调查员', '圣芒戈魔药治疗师', '古灵阁解咒员', '《预言家日报》专栏记者', '神奇动物保护司研究员', '麻瓜大学历史系教授', '对角巷魔杖木料商']
  const residences = ['苏格兰高地迷雾山谷的石塔', '伦敦切尔西区隐蔽的联排老宅', '威尔士海岸悬崖上的灯塔小屋', '科茨沃尔德玫瑰园深处的木屋']
  const memories = [
    {
      title: '雨夜的失控漂浮',
      age: '7岁',
      content: '七岁生日当晚，你最心爱的黄铜望远镜从书架滑落。你在惊呼中伸手一指，望远镜竟在离地一寸处静止，屋内的所有书页同时无风自动翻飞起来。',
      impact: '这次魔力暴动让你早早察觉到体内的魔力流动，学会了在情绪波动时保持克制。'
    },
    {
      title: '迷雾森林里的夜骐',
      age: '9岁',
      content: '九岁那年你在祖宅后山迷路，却意外看见一匹漆黑如墨、生着蝙蝠双翼的骏马静静注视着你。它没有伤害你，反而用温热的鼻息将你引回了家门。',
      impact: '这段经历让你对生死与神秘生物产生了超越同龄人的平静与敬畏。'
    },
    {
      title: '壁炉里的翡翠火焰',
      age: '10岁',
      content: '十岁夏天，你在壁炉前不小心把一撮银色粉末撒进火苗，火焰瞬间变成耀眼的祖母绿色，壁炉深处隐约传来古老的拉丁语低语。',
      impact: '你从此对古代魔文和魔法本源产生了近乎执拗的求知欲。'
    }
  ]

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
  const surname = locks.family ? currentData.family.surname : pick(surnames)
  const gender = Math.random() > 0.5 ? '男' : '女'

  const generated = {
    family: {
      surname,
      bloodStatus: pick(BLOOD_STATUS_OPTIONS).value,
      wealth: pick(WEALTH_LEVELS).value,
      residence: pick(residences),
      motto: '暗夜不熄，星火长明',
      description: `一个在英国魔法界略有名望的${surname}家族，家风严谨且珍视知识传承。`
    },
    parents: {
      father: {
        name: `${pick(fatherNames)}·${surname}`,
        bloodStatus: pick(BLOOD_STATUS_OPTIONS).value,
        house: pick(HOGWARTS_HOUSES),
        occupation: pick(jobs),
        personality: '沉稳内敛、言出必行，关键时刻极其可靠',
        relationship: '对你寄予厚望，常在书房教你辨认各类魔法器物'
      },
      mother: {
        name: `${pick(motherNames)}·${surname}`,
        bloodStatus: pick(BLOOD_STATUS_OPTIONS).value,
        house: pick(HOGWARTS_HOUSES),
        occupation: pick(jobs),
        personality: '聪慧敏锐、幽默风趣，擅长化解棘手难题',
        relationship: '无条件支持你的选择，鼓励你保持独立思考'
      }
    },
    protagonist: {
      firstName: gender === '男' ? pick(maleNames) : pick(femaleNames),
      gender,
      appearance: '神情沉静，眼神清澈而富有探究欲，穿着整洁得体的英伦风日常衣物。',
      traits: '思维敏捷、遇事冷静',
      attributes: normalizeAttributes({
        physique: 3 + Math.floor(Math.random() * 6),
        intellect: 3 + Math.floor(Math.random() * 6),
        perception: 3 + Math.floor(Math.random() * 6),
        charisma: 3 + Math.floor(Math.random() * 6),
        willpower: 3 + Math.floor(Math.random() * 6),
        magicAffinity: 3 + Math.floor(Math.random() * 6)
      }),
      personality: {
        bravery: 20 + Math.floor(Math.random() * 61),
        rationality: 20 + Math.floor(Math.random() * 61),
        order: 20 + Math.floor(Math.random() * 61),
        ambition: 20 + Math.floor(Math.random() * 61)
      }
    },
    memory: pick(memories)
  }

  return mergeWithLocks(currentData, generated, locks)
}

/**
 * 将新生成的数据与已锁定的板块合并（只替换未锁定的板块）
 */
export function mergeWithLocks(currentData, newData, locks) {
  const merged = JSON.parse(JSON.stringify(currentData))

  if (!locks.family && newData.family) {
    merged.family = { ...merged.family, ...newData.family }
  }

  if (!locks.father && newData.parents?.father) {
    merged.parents.father = { ...merged.parents.father, ...newData.parents.father }
  }

  if (!locks.mother && newData.parents?.mother) {
    merged.parents.mother = { ...merged.parents.mother, ...newData.parents.mother }
  }

  if (!locks.protagonist && newData.protagonist) {
    merged.protagonist = {
      ...merged.protagonist,
      ...newData.protagonist,
      attributes: normalizeAttributes(newData.protagonist.attributes),
      personality: normalizePersonality(newData.protagonist.personality)
    }
  }

  if (!locks.memory && newData.memory) {
    merged.memory = { ...merged.memory, ...newData.memory }
  }

  return merged
}

export const characterGeneratorService = {
  /**
   * 生成角色信息（支持全量生成 & 携带已锁定模块上下文的局部重新生成）
   * @param {Object} params
   * @param {Object|null} params.apiProfile - 当前激活的 API 配置（为 null 时自动使用本地随机）
   * @param {Object} params.currentData - 当前表单数据
   * @param {Object} params.locks - 各模块锁定状态 { family, father, mother, protagonist, memory }
   * @param {string} params.customPrompt - 用户可选的灵感关键词（如“古老黑魔法世家”、“孤儿院长大”）
   */
  async generateCharacter({ apiProfile, currentData, locks, customPrompt = '' }) {
    // 若全部已锁定，直接原样返回
    const allLocked = Object.values(locks).every(Boolean)
    if (allLocked) {
      return currentData
    }

    // 若未配置好 API，平滑降级为本地随机生成
    if (!apiProfile || !apiProfile.baseUrl || !apiProfile.apiKey || !apiProfile.selectedModel) {
      // 模拟短暂生成延迟提升交互手感
      await new Promise((r) => setTimeout(r, 400))
      return generateOfflineFallback(currentData, locks)
    }

    // 整理已锁定的既定事实，让 AI 围绕锁定内容保持高度一致
    const lockedContext = {}
    if (locks.family) lockedContext.family = currentData.family
    if (locks.father) lockedContext.father = currentData.parents.father
    if (locks.mother) lockedContext.mother = currentData.parents.mother
    if (locks.protagonist) lockedContext.protagonist = currentData.protagonist
    if (locks.memory) lockedContext.memory = currentData.memory

    const unlockedSections = Object.entries(locks)
      .filter(([, isLocked]) => !isLocked)
      .map(([key]) => key)

    const systemPrompt = `你是一位精通《哈利·波特》魔法世界观的资深设定师。请为一位即将入学霍格沃茨的一年级新生生成完整、自洽且富有英伦魔法质感的角色档案。

【核心规则】
1. 必须严格返回合法的纯 JSON 对象，不要包含任何 Markdown 解释文字。
2. 必须严格遵守【已锁定设定】中的既定事实（例如姓氏、血统、父母关系、性格倾向等必须逻辑自洽）。
3. 基础属性（physique体魄、intellect智识、perception感知、charisma魅力、willpower意志、magicAffinity魔力亲和）每项为 1~10 的整数，6项之和必须严格等于 ${ATTRIBUTE_TOTAL_POINTS}。
4. 动态性格（bravery勇敢度、rationality理性度、order守序度、ambition野心度）每项为 0~100 的整数（0为极度谨慎/感性/叛逆/谦逊，100为极度勇敢/理性/守序/野心）。
5. bloodStatus 只能从 ["纯血", "混血", "麻瓜出身"] 中选择。
6. wealth 只能从 ["赤贫", "拮据", "小康", "殷实", "豪门"] 中选择。
7. parents.father.house 和 parents.mother.house 只能从 ["格兰芬多", "斯莱特林", "拉文克劳", "赫奇帕奇", "麻瓜/非霍格沃茨"] 中选择。

【返回 JSON 结构模板】
{
  "family": {
    "surname": "姓氏（纯中文音译，如：沙菲克）",
    "bloodStatus": "纯血|混血|麻瓜出身",
    "wealth": "赤贫|拮据|小康|殷实|豪门",
    "residence": "居住地描述",
    "motto": "家族格言（若麻瓜家庭可写家庭信条）",
    "description": "家族背景简述（50-100字）"
  },
  "parents": {
    "father": {
      "name": "全名",
      "bloodStatus": "纯血|混血|麻瓜出身",
      "house": "格兰芬多|斯莱特林|拉文克劳|赫奇帕奇|麻瓜/非霍格沃茨",
      "occupation": "职业",
      "personality": "性格特征",
      "relationship": "与主角的关系"
    },
    "mother": {
      "name": "全名",
      "bloodStatus": "纯血|混血|麻瓜出身",
      "house": "格兰芬多|斯莱特林|拉文克劳|赫奇帕奇|麻瓜/非霍格沃茨",
      "occupation": "职业",
      "personality": "性格特征",
      "relationship": "与主角的关系"
    }
  },
  "protagonist": {
    "firstName": "名字（不含姓氏）",
    "gender": "男|女",
    "appearance": "外貌与气质描写（40-80字）",
    "traits": "2-3个核心性格标签",
    "attributes": {
      "physique": 6,
      "intellect": 6,
      "perception": 6,
      "charisma": 6,
      "willpower": 6,
      "magicAffinity": 6
    },
    "personality": {
      "bravery": 50,
      "rationality": 50,
      "order": 50,
      "ambition": 50
    }
  },
  "memory": {
    "title": "童年核心回忆标题",
    "age": "发生年龄（如：8岁）",
    "content": "一次关键的童年经历或魔力暴动事件描写（80-150字）",
    "impact": "这段回忆对主角性格或魔法倾向留下的深远影响（30-60字）"
  }
}`

    const userPrompt = `请生成角色档案。
需要重点重新生成的板块：${unlockedSections.join(', ')}
${Object.keys(lockedContext).length > 0 ? `【已锁定设定（请务必保持前后逻辑一致）】：\n${JSON.stringify(lockedContext, null, 2)}` : '当前无锁定板块，请自由发挥创作一组极具画面感的原创巫师角色。'}
${customPrompt.trim() ? `【玩家额外灵感要求】：${customPrompt.trim()}` : ''}`

    const rawReply = await llmService.chatCompletion({
      baseUrl: apiProfile.baseUrl,
      apiKey: apiProfile.apiKey,
      model: apiProfile.selectedModel,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ]
    })

    const parsed = parseJsonSafely(rawReply)
    return mergeWithLocks(currentData, parsed, locks)
  }
}

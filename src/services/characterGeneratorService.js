import { llmService } from '@/services/llmService'
import {
  ATTRIBUTE_TOTAL_POINTS,
  ATTRIBUTE_MIN,
  ATTRIBUTE_MAX,
  BLOOD_STATUS_OPTIONS,
  WEALTH_LEVELS,
  PARENTING_STYLES,
  MARRIAGE_STATUS_OPTIONS
} from '@/constants/characterPresets'

function parseJsonSafely(rawText) {
  const cleaned = rawText
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()
  return JSON.parse(cleaned)
}

/**
 * 根据父母血统自动推导主控默认血统
 */
export function inferProtagonistBloodStatus(fatherBlood, motherBlood) {
  if (fatherBlood === '纯血' && motherBlood === '纯血') return '纯血'
  if (fatherBlood === '麻瓜' && motherBlood === '麻瓜') return '麻瓜出身'
  return '混血'
}

/**
 * 校验六维属性 [1, 10] 且总和严格等于 ATTRIBUTE_TOTAL_POINTS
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
  while (sum !== ATTRIBUTE_TOTAL_POINTS && safety < 120) {
    safety++
    const key = keys[Math.floor(Math.random() * keys.length)]
    if (sum < ATTRIBUTE_TOTAL_POINTS && result[key] < ATTRIBUTE_MAX) {
      result[key]++
      sum++
    } else if (sum > ATTRIBUTE_TOTAL_POINTS && result[key] > ATTRIBUTE_MIN) {
      result[key]--
      sum--
    }
  }
  return result
}

/**
 * 八维动态性格初始偏移严格限制在 45 ~ 55（即 ±5）
 */
function normalizeInitialPersonality(pers) {
  const keys = ['bravery', 'rationality', 'order', 'ambition']
  const result = {}
  keys.forEach((k) => {
    const val = Number(pers?.[k])
    result[k] = Number.isFinite(val) ? Math.max(45, Math.min(55, Math.round(val))) : 50
  })
  return result
}

/**
 * 规范先天特质：严格 0 ~ 2 个，类别限定为 positive / neutral / negative
 */
function normalizeTraits(traits) {
  if (!Array.isArray(traits)) return []
  const validCats = ['positive', 'neutral', 'negative']
  return traits.slice(0, 2).map((t, idx) => ({
    id: t.id || `trait_${Date.now()}_${idx}`,
    name: String(t.name || '未命名特质').trim(),
    category: validCats.includes(t.category) ? t.category : 'neutral',
    desc: String(t.desc || '').trim()
  }))
}

/**
 * 规范双层地图节点
 */
function normalizeMapNodes(list, prefix) {
  if (!Array.isArray(list)) return []
  return list.slice(0, 6).map((node, idx) => ({
    id: node.id || `${prefix}_${idx + 1}`,
    name: String(node.name || `${prefix}地点${idx + 1}`).trim(),
    desc: String(node.desc || '').trim(),
    highlight: String(node.highlight || '').trim()
  }))
}

function normalizeParent(raw, fallback) {
  const details = raw?.bloodDetails || {}
  const memories = raw?.memories || {}
  return {
    ...fallback,
    ...raw,
    age: Number.isFinite(Number(raw?.age)) ? Math.max(18, Math.min(90, Number(raw.age))) : fallback.age,
    initialAffinity: Number.isFinite(Number(raw?.initialAffinity))
      ? Math.max(-100, Math.min(100, Number(raw.initialAffinity)))
      : fallback.initialAffinity,
    bloodDetails: {
      heritage: details.heritage ?? fallback.bloodDetails.heritage,
      schoolRecord: details.schoolRecord ?? fallback.bloodDetails.schoolRecord,
      wandAndSpecialty: details.wandAndSpecialty ?? fallback.bloodDetails.wandAndSpecialty,
      career: details.career ?? fallback.bloodDetails.career,
      attitude: details.attitude ?? fallback.bloodDetails.attitude
    },
    memories: {
      highlight: memories.highlight ?? fallback.memories.highlight,
      regret: memories.regret ?? fallback.memories.regret,
      keepsake: memories.keepsake ?? fallback.memories.keepsake
    }
  }
}

function generateOfflineFallback(currentData, locks) {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
  const surnames = ['霍桑', '阿伯克龙比', '卡文迪什', '温斯洛', '梅林顿', '贝克韦尔']
  const surname = locks.family && currentData.family.surname ? currentData.family.surname : pick(surnames)
  const fatherBlood = pick(BLOOD_STATUS_OPTIONS).value
  const motherBlood = pick(BLOOD_STATUS_OPTIONS).value
  const gender = Math.random() > 0.5 ? '男' : '女'

  const father = normalizeParent(
    {
      name: `爱德华·${surname}`,
      gender: '男',
      age: 34,
      appearance: '身形修长，眉骨深邃，习惯佩戴银框眼镜，指节留有细微老茧。',
      personality: '克制沉稳，习惯先观察再行动',
      coreValues: '信守承诺与独立判断',
      parentingStyle: pick(PARENTING_STYLES),
      bloodStatus: fatherBlood,
      bloodDetails: {
        heritage: `${fatherBlood}背景，重视家族礼仪与真实经历`,
        schoolRecord: fatherBlood === '麻瓜' ? '布里斯托大学理工科毕业' : '拉文克劳毕业，曾任级长',
        wandAndSpecialty: fatherBlood === '麻瓜' ? '精密机械维修与木工' : '山楂木杖与变形术、魔咒学',
        career: fatherBlood === '麻瓜' ? '机械工程师' : '古灵阁解咒员',
        attitude: fatherBlood === '麻瓜' ? '刚得知魔法界，仍在消化中' : '温和传统，不排斥现实常识'
      },
      biography: `出生于${surname}家支，早年经历过一次关键抉择后学会了把情绪藏在平静外表下。`,
      memories: {
        highlight: '年轻时独立完成了一项高难度任务并获得认可',
        regret: '曾因过于专注事务而忽略了家人',
        keepsake: '一枚磨得发亮的黄铜怀表'
      },
      initialAffinity: 65,
      relationNote: '父亲'
    },
    currentData.parents.father
  )

  const mother = normalizeParent(
    {
      name: `海伦·${surname}`,
      gender: '女',
      age: 32,
      appearance: '温婉清秀，目光柔和而敏锐，常穿深色针织衫。',
      personality: '细腻共情，重视生活秩序与温度',
      coreValues: '家庭纽带与诚实善良',
      parentingStyle: pick(PARENTING_STYLES),
      bloodStatus: motherBlood,
      bloodDetails: {
        heritage: `${motherBlood}背景，家风注重互助与韧性`,
        schoolRecord: motherBlood === '麻瓜' ? '地方学院人文专业毕业' : '赫奇帕奇毕业，擅长草药与魔药',
        wandAndSpecialty: motherBlood === '麻瓜' ? '草木辨识与家常料理' : '柳木杖与草药学、治愈魔咒',
        career: motherBlood === '麻瓜' ? '植物学助教' : '圣芒戈见习治疗师',
        attitude: motherBlood === '麻瓜' ? '对奇异事物充满好奇与谨慎' : '看重包容与务实'
      },
      biography: `在日常琐碎中维持着家的秩序，是连接不同观念之间的纽带。`,
      memories: {
        highlight: '在困境中守住了家人团聚的承诺',
        regret: '年轻时放弃过一个未竟的个人理想',
        keepsake: '一串干枯的薰衣草与银质发夹'
      },
      initialAffinity: 70,
      relationNote: '母亲'
    },
    currentData.parents.mother
  )

  const residence = locks.family && currentData.family.residence
    ? currentData.family.residence
    : `${surname}家位于英格兰乡野边缘的宅邸`

  const generated = {
    family: {
      surname,
      residence,
      wealth: pick(WEALTH_LEVELS).value,
      atmosphereKeywords: ['温暖包容', '书卷气浓厚'],
      motto: '守心明志',
      description: `${surname}一家定居于${residence}，日常生活兼具烟火气与隐秘的特殊印记。`
    },
    parents: {
      father,
      mother,
      meetStory: '经由共同的熟人与一场雨夜的偶遇相识，在相处中逐渐理解彼此的立场。',
      marriageStatus: pick(MARRIAGE_STATUS_OPTIONS)
    },
    protagonist: {
      firstName: gender === '男' ? '亚瑟' : '艾米莉',
      gender,
      birthDate: '1980-07-31',
      bloodStatus: inferProtagonistBloodStatus(fatherBlood, motherBlood),
      appearance: '幼年脸庞尚带稚气，眼神清亮，对周围环境充满试探与好奇。',
      attributes: normalizeAttributes({
        physique: 6,
        intellect: 6,
        perception: 6,
        charisma: 6,
        willpower: 6,
        magicAffinity: 6
      }),
      personality: normalizeInitialPersonality({
        bravery: 48 + Math.floor(Math.random() * 5),
        rationality: 48 + Math.floor(Math.random() * 5),
        order: 48 + Math.floor(Math.random() * 5),
        ambition: 48 + Math.floor(Math.random() * 5)
      }),
      traits: normalizeTraits([
        {
          name: '敏锐直觉',
          category: 'positive',
          desc: '对情绪变化与环境异样更早察觉。'
        }
      ])
    },
    map: {
      homeMap: [
        { id: 'home_nursery', name: '婴儿房 / 卧室', desc: '铺着柔软地毯与木质摇篮的房间，窗外能看到树影。', highlight: '童年最初的起居空间' },
        { id: 'home_living', name: '起居室与壁炉', desc: '家人常聚的地方，炉火温暖，摆着旧书架与相框。', highlight: '家庭日常交流核心' },
        { id: 'home_yard', name: '后院与花圃', desc: '围栏环绕的小院，种着草木与灌木，空气清新。', highlight: '适合户外活动与观察自然' }
      ],
      neighborhoodMap: [
        { id: 'nb_lane', name: '门前小径与街角', desc: '连接家门与外界的碎石路，偶有路人或邮差经过。', highlight: '通往外界的第一道门槛' },
        { id: 'nb_woods', name: '边缘林地', desc: '地势略显起伏的小树林，光影斑驳，充满未知气息。', highlight: '藏着秘境或奇异线索' },
        { id: 'nb_town', name: '附近集镇中心', desc: '商店、邮局与街巷聚集处，生活气息浓厚。', highlight: '采买与接触外部人群' }
      ]
    }
  }

  return mergeWithLocks(currentData, generated, locks)
}

export function mergeWithLocks(currentData, newData, locks) {
  const merged = JSON.parse(JSON.stringify(currentData))

  if (!locks.family && newData.family) {
    merged.family = { ...merged.family, ...newData.family }
  }

  if (newData.parents) {
    if (!locks.father && newData.parents.father) {
      merged.parents.father = normalizeParent(newData.parents.father, merged.parents.father)
    }
    if (!locks.mother && newData.parents.mother) {
      merged.parents.mother = normalizeParent(newData.parents.mother, merged.parents.mother)
    }
    if (!locks.father || !locks.mother) {
      if (newData.parents.meetStory) merged.parents.meetStory = newData.parents.meetStory
      if (newData.parents.marriageStatus) merged.parents.marriageStatus = newData.parents.marriageStatus
    }
  }

  if (!locks.protagonist && newData.protagonist) {
    const inferredBlood =
      newData.protagonist.bloodStatus ||
      inferProtagonistBloodStatus(merged.parents.father.bloodStatus, merged.parents.mother.bloodStatus)
    merged.protagonist = {
      ...merged.protagonist,
      ...newData.protagonist,
      bloodStatus: inferredBlood,
      attributes: normalizeAttributes(newData.protagonist.attributes),
      personality: normalizeInitialPersonality(newData.protagonist.personality),
      traits: normalizeTraits(newData.protagonist.traits)
    }
  }

  if (!locks.map && newData.map) {
    merged.map = {
      homeMap: normalizeMapNodes(newData.map.homeMap, 'home'),
      neighborhoodMap: normalizeMapNodes(newData.map.neighborhoodMap, 'nb')
    }
  }

  return merged
}

export const characterGeneratorService = {
  async generateCharacter({ apiProfile, currentData, locks, customPrompt = '' }) {
    const allLocked = Object.values(locks).every(Boolean)
    if (allLocked) return currentData

    if (!apiProfile || !apiProfile.baseUrl || !apiProfile.apiKey || !apiProfile.selectedModel) {
      await new Promise((r) => setTimeout(r, 350))
      return generateOfflineFallback(currentData, locks)
    }

    const lockedContext = {}
    if (locks.family) lockedContext.family = currentData.family
    if (locks.father) lockedContext.father = currentData.parents.father
    if (locks.mother) lockedContext.mother = currentData.parents.mother
    if (locks.protagonist) lockedContext.protagonist = currentData.protagonist
    if (locks.map) lockedContext.map = currentData.map

    const unlockedSections = Object.entries(locks)
      .filter(([, isLocked]) => !isLocked)
      .map(([key]) => key)

    const systemPrompt = `你是一位擅长从“出生养成”视角构建人物与世界观的设定师。请为玩家生成完整、自洽的角色与居住地设定。

【核心规则】
1. 严格输出纯 JSON，不要包含 Markdown 代码块或多余解释。
2. 尊重【已锁定设定】，未锁定模块需与其逻辑自洽。
3. 八维动态性格（bravery勇敢、rationality理性、order守序、ambition野心）为 0~100 的整数，但【初始生成必须严格在 45 ~ 55 之间（即围绕 50 做 ±5 以内的微调）】。
4. 六维基础属性（physique体魄、intellect智识、perception感知、charisma魅力、willpower意志、magicAffinity魔力亲和）每项 1~10 整数，6 项总和严格等于 ${ATTRIBUTE_TOTAL_POINTS}。
5. 主控先天特质 traits 数量必须为 0 ~ 2 个；每项包含 name、category（"positive" | "neutral" | "negative"）、desc。
6. 居住地地图 map 必须包含 homeMap（家里小地图，3~5 个房间/区域）和 neighborhoodMap（居住地周围，3~5 个周边地点），且与 family.residence 及血统/经济背景高度契合。

【JSON 结构模板】
{
  "family": {
    "surname": "姓氏",
    "residence": "居住地",
    "wealth": "赤贫|拮据|小康|殷实|豪门",
    "atmosphereKeywords": ["关键词1", "关键词2"],
    "motto": "家族格言/信条",
    "description": "家族简述"
  },
  "parents": {
    "father": {
      "name": "姓名",
      "gender": "男",
      "age": 34,
      "appearance": "外貌",
      "personality": "性格",
      "coreValues": "核心价值观（最看重什么）",
      "parentingStyle": "育儿风格",
      "bloodStatus": "纯血|混血|麻瓜",
      "bloodDetails": {
        "heritage": "家族渊源/血统来源/籍贯背景",
        "schoolRecord": "霍格沃茨履历/学历母校",
        "wandAndSpecialty": "魔杖与擅长魔法/职业技能特长",
        "career": "当前职业",
        "attitude": "对魔法/麻瓜的态度"
      },
      "biography": "个人小传",
      "memories": {
        "highlight": "高光回忆",
        "regret": "遗憾回忆",
        "keepsake": "旧物"
      },
      "initialAffinity": 65
    },
    "mother": {
      "name": "姓名",
      "gender": "女",
      "age": 32,
      "appearance": "外貌",
      "personality": "性格",
      "coreValues": "核心价值观（最看重什么）",
      "parentingStyle": "育儿风格",
      "bloodStatus": "纯血|混血|麻瓜",
      "bloodDetails": {
        "heritage": "家族渊源/血统来源/籍贯背景",
        "schoolRecord": "霍格沃茨履历/学历母校",
        "wandAndSpecialty": "魔杖与擅长魔法/职业技能特长",
        "career": "当前职业",
        "attitude": "对魔法/麻瓜的态度"
      },
      "biography": "个人小传",
      "memories": {
        "highlight": "高光回忆",
        "regret": "遗憾回忆",
        "keepsake": "旧物"
      },
      "initialAffinity": 70
    },
    "meetStory": "父母相识契机",
    "marriageStatus": "婚姻现状"
  },
  "protagonist": {
    "firstName": "名字",
    "gender": "男|女",
    "birthDate": "YYYY-MM-DD",
    "bloodStatus": "纯血|混血|麻瓜出身",
    "appearance": "外貌",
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
    },
    "traits": [
      { "name": "特质名", "category": "positive|neutral|negative", "desc": "说明" }
    ]
  },
  "map": {
    "homeMap": [
      { "id": "home_1", "name": "房间名", "desc": "描述", "highlight": "特色/可互动点" }
    ],
    "neighborhoodMap": [
      { "id": "nb_1", "name": "周边地点名", "desc": "描述", "highlight": "特色/可探索点" }
    ]
  }
}`

    const userPrompt = `待生成/更新模块：${unlockedSections.join(', ')}
${Object.keys(lockedContext).length > 0 ? `【已锁定设定】：\n${JSON.stringify(lockedContext, null, 2)}` : '当前无锁定设定，请创作完整原创设定。'}
${customPrompt.trim() ? `【灵感要求】：${customPrompt.trim()}` : ''}`

    const rawReply = await llmService.chatCompletion({
      baseUrl: apiProfile.baseUrl,
      apiKey: apiProfile.apiKey,
      model: apiProfile.selectedModel,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ]
    })

    return mergeWithLocks(currentData, parseJsonSafely(rawReply), locks)
  }
}

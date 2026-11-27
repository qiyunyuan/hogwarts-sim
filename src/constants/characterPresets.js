// 血统选项
export const BLOOD_STATUS_OPTIONS = [
  { value: '纯血', desc: '古老的巫师家族，拥有深厚的魔法底蕴与家族人脉' },
  { value: '混血', desc: '兼具巫师传统与麻瓜世界常识，适应力极强' },
  { value: '麻瓜出身', desc: '在普通人家庭长大，对魔法世界充满全新视角' }
]

// 家境等级
export const WEALTH_LEVELS = [
  { value: '赤贫', galleons: 15, desc: '经济拮据，日常开销需要精打细算' },
  { value: '拮据', galleons: 35, desc: '勉强维持体面生活，额外支出需权衡' },
  { value: '小康', galleons: 80, desc: '衣食无忧，生活节奏相对从容' },
  { value: '殷实', galleons: 200, desc: '家底厚实，能为成长提供充足支持' },
  { value: '豪门', galleons: 500, desc: '显赫财富与深厚底蕴，伴随相应家族期待' }
]

// 家庭氛围关键词预设
export const FAMILY_ATMOSPHERE_TAGS = [
  '书卷气浓厚',
  '严厉克制',
  '温暖包容',
  '各怀心事',
  '自由散漫',
  '传统守旧',
  '务实精明',
  '神秘疏离'
]

// 父母育儿风格选项
export const PARENTING_STYLES = [
  '放养探索型',
  '严格规训型',
  '温和引导型',
  '高期望施压型',
  '情绪化随性型',
  '保护过度型'
]

// 婚姻现状选项
export const MARRIAGE_STATUS_OPTIONS = [
  '恩爱和睦',
  '相敬如宾',
  '貌合神离',
  '裂痕渐显',
  '单亲/离异',
  '丧偶独居'
]

// 父母血统专属字段定义（对应纯血 / 混血 / 麻瓜三套档案）
export const PARENT_BLOOD_MODULES = {
  纯血: {
    title: '纯血巫师专属档案',
    fields: [
      { key: 'heritage', label: '家族渊源与声望', placeholder: '如：没落古族 / 新兴富豪 / 家训要点' },
      { key: 'schoolRecord', label: '霍格沃茨履历', placeholder: '如：斯莱特林、某年毕业、级长/魁地奇经历' },
      { key: 'wandAndSpecialty', label: '魔杖与擅长魔法', placeholder: '如：冬青木与凤凰尾羽、魔药/变形/黑魔法防御' },
      { key: 'career', label: '当前职业', placeholder: '如：魔法部官员、傲罗、家族产业打理人' },
      { key: 'attitude', label: '血统与魔法态度', placeholder: '如：狂热纯血至上 / 温和传统 / 叛逆开明' }
    ]
  },
  混血: {
    title: '混血巫师专属档案',
    fields: [
      { key: 'heritage', label: '血统来源与亲缘态度', placeholder: '如：父系巫师/母系麻瓜，对麻瓜亲戚的态度' },
      { key: 'schoolRecord', label: '霍格沃茨履历与社交圈', placeholder: '如：拉文克劳、毕业年份、在校社交倾向' },
      { key: 'wandAndSpecialty', label: '魔杖与拿手技能', placeholder: '如：魔杖材质、守护神、擅长魔法或麻瓜技能' },
      { key: 'career', label: '当前职业', placeholder: '如：魔法部职员、古灵阁解咒员、跨界工作者' },
      { key: 'attitude', label: '身份认同与生活方式', placeholder: '如：偏向巫师传统 / 习惯混用麻瓜科技' }
    ]
  },
  麻瓜: {
    title: '麻瓜专属档案',
    fields: [
      { key: 'heritage', label: '籍贯与家庭背景', placeholder: '如：工人家庭 / 中产阶级 / 知识分子家庭' },
      { key: 'schoolRecord', label: '最高学历与母校', placeholder: '如：某大学学位 / 本地技校 / 中学毕业' },
      { key: 'wandAndSpecialty', label: '职业技能与现实特长', placeholder: '如：外科手术、机械维修、园艺、烹饪' },
      { key: 'career', label: '当前职业', placeholder: '如：医生、教师、工程师、商人、职员' },
      { key: 'attitude', label: '对魔法世界的认知阶段', placeholder: '如：尚不知情 / 刚得知震惊中 / 习以为常 / 狂热好奇' }
    ]
  }
}

// 特质类别
export const TRAIT_CATEGORIES = {
  positive: { label: '正面天赋', badgeClass: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300' },
  neutral: { label: '中性特征', badgeClass: 'border-sky-500/40 bg-sky-500/15 text-sky-300' },
  negative: { label: '负面特质 / 家庭负担', badgeClass: 'border-rose-500/40 bg-rose-500/15 text-rose-300' }
}

// 六项基础属性定义（初始 1~10，总计 36 点；魔力亲和为隐藏属性）
export const BASE_ATTRIBUTES = [
  { key: 'physique', label: '体魄', hidden: false, desc: '生病概率、体力耐力、运动与实战体能' },
  { key: 'intellect', label: '智识', hidden: false, desc: '认字学习、逻辑推演、理论理解与学业表现' },
  { key: 'perception', label: '感知', hidden: false, desc: '察言观色、直觉敏锐度、发现细节与反应速度' },
  { key: 'charisma', label: '魅力', hidden: false, desc: '长辈喜爱度、交际说服力与人际亲和力' },
  { key: 'willpower', label: '意志', hidden: false, desc: '抗压恢复力、专注定力与精神抗性' },
  { key: 'magicAffinity', label: '魔力亲和', hidden: true, desc: '隐藏属性：幼年魔力波动与后续施法潜能' }
]

export const ATTRIBUTE_TOTAL_POINTS = 36
export const ATTRIBUTE_MIN = 1
export const ATTRIBUTE_MAX = 10

// 八维动态性格（4组对立维度，0~100，50为中立；初始 AI 生成控制在 45~55）
export const PERSONALITY_AXES = [
  { key: 'bravery', leftLabel: '谨慎', rightLabel: '勇敢', desc: '面对未知与危险时的行动倾向' },
  { key: 'rationality', leftLabel: '感性', rightLabel: '理性', desc: '做抉择时偏重情感直觉还是逻辑分析' },
  { key: 'order', leftLabel: '叛逆', rightLabel: '守序', desc: '对待规则、传统与权威的态度' },
  { key: 'ambition', leftLabel: '谦逊', rightLabel: '野心', desc: '对成就、地位与卓越表现的渴望程度' }
]

// 空白/中性初始骨架（不含任何示例角色卡故事）
export function createEmptyParent(defaultGender) {
  return {
    name: '',
    gender: defaultGender,
    age: 32,
    appearance: '',
    personality: '',
    coreValues: '',
    parentingStyle: '温和引导型',
    bloodStatus: '混血',
    bloodDetails: {
      heritage: '',
      schoolRecord: '',
      wandAndSpecialty: '',
      career: '',
      attitude: ''
    },
    biography: '',
    memories: {
      highlight: '',
      regret: '',
      keepsake: ''
    },
    initialAffinity: 60,
    relationNote: ''
  }
}

export function createDefaultCharacterData() {
  return {
    family: {
      surname: '',
      residence: '',
      wealth: '小康',
      atmosphereKeywords: [],
      motto: '',
      description: ''
    },
    parents: {
      father: createEmptyParent('男'),
      mother: createEmptyParent('女'),
      meetStory: '',
      marriageStatus: '恩爱和睦'
    },
    protagonist: {
      firstName: '',
      gender: '男',
      birthDate: '1980-07-31',
      bloodStatus: '混血',
      appearance: '',
      attributes: {
        physique: 6,
        intellect: 6,
        perception: 6,
        charisma: 6,
        willpower: 6,
        magicAffinity: 6
      },
      personality: {
        bravery: 50,
        rationality: 50,
        order: 50,
        ambition: 50
      },
      traits: [] // 0~2 项：{ name, category: 'positive'|'neutral'|'negative', desc }
    },
    map: {
      homeMap: [],         // 家里的小地图节点：[{ id, name, desc, highlight }]
      neighborhoodMap: []  // 居住地周围节点：[{ id, name, desc, highlight }]
    }
  }
}

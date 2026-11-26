// 血统选项
export const BLOOD_STATUS_OPTIONS = [
  { value: '纯血', desc: '古老的巫师家族，拥有深厚的魔法底蕴与家族人脉' },
  { value: '混血', desc: '兼具巫师传统与麻瓜世界常识，适应力极强' },
  { value: '麻瓜出身', desc: '在普通人家庭长大，对魔法世界充满全新视角' }
]

// 家境等级
export const WEALTH_LEVELS = [
  { value: '赤贫', galleons: 15, desc: '古灵阁金库里只有寥寥几枚加隆' },
  { value: '拮据', galleons: 35, desc: '勉强够买齐一年级二手课本与魔杖' },
  { value: '小康', galleons: 80, desc: '衣食无忧，偶尔能买些蜂蜜公爵糖果' },
  { value: '殷实', galleons: 200, desc: '拥有独立金库，生活体面从容' },
  { value: '豪门', galleons: 500, desc: '显赫的家族财富，金库里堆满成山的加隆' }
]

// 六项基础属性定义
export const BASE_ATTRIBUTES = [
  { key: 'physique', label: '体魄', desc: '体质、耐力、飞行与魁地奇表现' },
  { key: 'intellect', label: '智识', desc: '魔咒理解、魔药调配与学术推演' },
  { key: 'perception', label: '感知', desc: '直觉敏锐度、草药辨识与危机察觉' },
  { key: 'charisma', label: '魅力', desc: '社交说服力、人际好感与领导气质' },
  { key: 'willpower', label: '意志', desc: '抗压能力、大脑封闭术与黑魔法抗性' },
  { key: 'magicAffinity', label: '魔力亲和', desc: '魔力储备上限、施法威力与魔杖契合度' }
]

export const ATTRIBUTE_TOTAL_POINTS = 36 // 6项总点数（平均每项6点，范围1~10）
export const ATTRIBUTE_MIN = 1
export const ATTRIBUTE_MAX = 10

// 八维动态性格（4组对立维度，取值 0 ~ 100，50 为中立平衡）
export const PERSONALITY_AXES = [
  {
    key: 'bravery',
    leftLabel: '谨慎',
    rightLabel: '勇敢',
    desc: '面对未知与危险时的行动倾向'
  },
  {
    key: 'rationality',
    leftLabel: '感性',
    rightLabel: '理性',
    desc: '做出重大抉择时依赖逻辑还是直觉情感'
  },
  {
    key: 'order',
    leftLabel: '叛逆',
    rightLabel: '守序',
    desc: '对待校规、传统与权威的态度'
  },
  {
    key: 'ambition',
    leftLabel: '谦逊',
    rightLabel: '野心',
    desc: '对名望、权力与卓越成就的渴望程度'
  }
]

// 霍格沃茨学院列表（用于父母过往学院选择）
export const HOGWARTS_HOUSES = ['格兰芬多', '斯莱特林', '拉文克劳', '赫奇帕奇', '麻瓜/非霍格沃茨']

// 初始默认角色空白骨架
export function createDefaultCharacterData() {
  return {
    family: {
      surname: '埃弗里',
      bloodStatus: '混血',
      wealth: '小康',
      residence: '英国·约克郡荒原边缘的一座石砌老宅',
      motto: '于微光中窥见真实',
      description: '一个低调但世代保存着几本泛黄魔药手记的普通巫师家庭。'
    },
    parents: {
      father: {
        name: '亚瑟·埃弗里',
        bloodStatus: '纯血',
        house: '拉文克劳',
        occupation: '魔法部神秘事务司档案员',
        personality: '温和健谈、有些健忘，对麻瓜机械有莫名的执着',
        relationship: '亦师亦友，常在睡前给你讲魔法史轶事'
      },
      mother: {
        name: '克拉拉·埃弗里',
        bloodStatus: '麻瓜出身',
        house: '赫奇帕奇',
        occupation: '麻瓜社区植物学医生',
        personality: '果断务实、极具同理心，原则性强',
        relationship: '温柔而坚定，教会你尊重每一个生命'
      }
    },
    protagonist: {
      firstName: '莱昂',
      gender: '男',
      appearance: '黑发微卷，灰绿色眼眸，左眉尾有一道极浅的疤痕，习惯穿着略显宽松的旧毛衣。',
      traits: '好奇心旺盛、观察力敏锐',
      attributes: {
        physique: 5,
        intellect: 7,
        perception: 7,
        charisma: 5,
        willpower: 6,
        magicAffinity: 6
      },
      personality: {
        bravery: 60,     // 偏勇敢
        rationality: 65, // 偏理性
        order: 45,       // 略偏叛逆
        ambition: 55     // 略偏野心
      }
    },
    memory: {
      title: '阁楼里的无声爆裂',
      age: '8岁',
      content: '八岁那年冬天，你在阁楼翻找旧书时不小心打翻了祖父留下的银色沙漏。就在玻璃即将碎裂的瞬间，你下意识伸出手，沙漏竟违背重力悬停在半空，随后化作一团温暖的金色流光融入你的掌心。',
      impact: '这次魔力暴动让你提前感知到了体内流动的魔力，也让你对未知魔法产生了难以抑制的向往。'
    }
  }
}

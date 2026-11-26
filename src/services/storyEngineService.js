import { llmService } from '@/services/llmService'

function parseJsonSafely(rawText) {
  const cleaned = rawText
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()
  return JSON.parse(cleaned)
}

function buildCharacterContext(save) {
  const p = save.profile || {}
  const fam = p.family || {}
  const father = p.parents?.father || {}
  const mother = p.parents?.mother || {}
  const prot = p.protagonist || {}
  const attrs = prot.attributes || {}
  const mem = p.memory || {}

  return `【玩家角色档案】
- 姓名：${save.playerName}（性别：${prot.gender || '未知'}，年龄：11岁）
- 学院：${save.house} | 年级：${save.year}年级
- 血统与家世：${fam.bloodStatus || '未知'}，${fam.surname || ''}家族（家境：${fam.wealth || '小康'}，居住地：${fam.residence || '英国'}，家训：${fam.motto || '无'}）
- 家族背景：${fam.description || '普通家庭'}
- 父亲：${father.name || '未知'}（${father.bloodStatus || ''}，${father.house || ''}，职业：${father.occupation || '未知'}，性格：${father.personality || ''}，关系：${father.relationship || ''}）
- 母亲：${mother.name || '未知'}（${mother.bloodStatus || ''}，${mother.house || ''}，职业：${mother.occupation || '未知'}，性格：${mother.personality || ''}，关系：${mother.relationship || ''}）
- 外貌与特质：${prot.appearance || '普通少年'}；性格标签：${prot.traits || '好奇'}
- 六维属性（1-10）：体魄${attrs.physique ?? 6} / 智识${attrs.intellect ?? 6} / 感知${attrs.perception ?? 6} / 魅力${attrs.charisma ?? 6} / 意志${attrs.willpower ?? 6} / 魔力亲和${attrs.magicAffinity ?? 6}
- 童年回忆：${mem.title ? `《${mem.title}》——${mem.content}（影响：${mem.impact || ''}）` : '无'}
- 当前状态：时间【${save.dateText}】，地点【${save.location}】，金加隆【${save.galleons}】，精力【${save.stats.energy}/${save.stats.maxEnergy}】，魔力【${save.stats.magic}/${save.stats.maxMagic}】`
}

export const storyEngineService = {
  async generateNextTurn({ apiProfile, saveData, historyLogs, playerAction = '' }) {
    // 离线演练降级文本（同步更新为收到录取通知书长篇）
    if (!apiProfile || !apiProfile.baseUrl || !apiProfile.apiKey || !apiProfile.selectedModel) {
      await new Promise((r) => setTimeout(r, 600))
      const isOpening = historyLogs.length === 0
      const home = saveData.profile?.family?.residence || '家中的餐厅'

      return {
        story: isOpening
          ? `七月末的阳光透过窗棂洒在${home}的木桌上，空气里飘着淡淡的烤面包与红茶香气。你刚满十一岁不久，正百无聊赖地翻看着手边的旧笔记，窗外却突然传来一阵急促而沉重的扑棱声。\n\n一只体型硕大的灰林鸮收拢双翼，稳稳停在窗台边缘。它琥珀色的圆眼睛一眨不眨地盯着你，随后用尖喙轻轻叩击着玻璃窗——“笃、笃、笃”，节奏沉稳得仿佛一位绅士在敲门。你走上前推开窗户，猫头鹰顺势将爪子里抓着的一封信丢进你怀里，拍拍翅膀便消失在湛蓝的天际。\n\n那是一封厚重的羊皮纸信封，正面用醒目的翠绿色墨水写着你的名字与精确到房间位置的地址，背面则封着一块紫红色的盾牌形火漆印，上面清晰地雕刻着狮子、鹰、獾和蛇环绕着一个大写的“H”。\n\n你小心翼翼地挑开火漆，抽出里面折得整整齐齐的信纸。霍格沃茨魔法学校副校长米勒娃·麦格工整而有力的字迹映入眼帘——你被正式录取了，随信还附带着一张列满魔杖、坩埚、长袍与课本的购物清单。真正的魔法世界，此刻终于向你敞开了大门。`
          : `你决定【${playerAction}】。\n\n羊皮纸在指尖发出轻微的沙沙声，翠绿色的墨迹在晨光下仿佛隐隐流转着微光。客厅的座钟滴答作响，距离九月一日霍格沃茨特快列车发车还有整整一个月的时间，而在此之前，你必须先想办法前往伦敦的对角巷，购齐清单上那些听起来不可思议的魔法物品。`,
        options: [
          { text: '拿着录取通知书去找父母，看他们对这封信有何反应', hint: '家庭互动 · 推进主线' },
          { text: '仔细研读背面的新生装备清单，盘算手头的金加隆预算', hint: '智识检定' },
          { text: '走到窗边观察天空，试着回想童年那次奇异的魔力波动', hint: '感知 / 魔力亲和' }
        ],
        stateChanges: {
          location: home,
          dateText: '1991年7月31日 · 上午',
          chapter: '第一章 · 翡翠墨水的来信',
          energyDelta: 0,
          addItems: isOpening
            ? [
                {
                  name: '霍格沃茨录取通知书',
                  category: '重要物品',
                  count: 1,
                  desc: '盖有霍格沃茨四学院火漆印的羊皮纸信函，内附一年级新生所需课本与装备清单。'
                }
              ]
            : []
        }
      }
    }

    const systemPrompt = `你是一位文笔极佳、沉浸感拉满的《哈利·波特》长篇文字冒险游戏主持人（DM）。请严格围绕玩家的角色档案与历史剧情，以丰富细腻的小说笔法推演下一幕发展。

${buildCharacterContext(saveData)}

【长篇叙事与规则要求】
1. **篇幅硬性要求**：每次生成的 story 正文必须达到 **900～1200 个汉字左右**！请充分展开环境氛围、光影气味、人物神态与微表情、对话交锋以及主角的内心活动，切忌流水账式概括。
2. **排版分段**：使用第二人称“你”进行沉浸式叙事，正文请合理拆分为 5～8 个自然段（段间用 \\n\\n 分隔），节奏张弛有度，并在末尾留下自然的行动抉择点。
3. **设定高度联动**：必须紧密结合玩家的【血统】、【家庭居住地】、【父母职业与关系】以及【童年回忆】来推进剧情。例如：纯血/混血家庭看到猫头鹰送信会习以为常并开始筹备对角巷之行；麻瓜出身家庭则会震惊疑惑，甚至可能引来霍格沃茨教授（如麦格教授）亲自登门拜访解释魔法界的存在。
4. **JSON 格式输出**：必须严格返回合法的纯 JSON 对象，不要包含任何 Markdown 代码块以外的多余文字。注意 JSON 字符串内的双引号请用 \\" 转义，换行请用 \\n\\n。

【返回 JSON 结构模板】
{
  "story": "900~1200字的详细剧情正文（使用 \\n\\n 分段）",
  "options": [
    { "text": "推荐行动选项1（具体且富有戏剧张力）", "hint": "简短提示，如：智识检定 / 家庭对话" },
    { "text": "推荐行动选项2", "hint": "简短提示" },
    { "text": "推荐行动选项3", "hint": "简短提示" }
  ],
  "stateChanges": {
    "location": "当前最新所在地点",
    "dateText": "当前最新时间（如：1991年7月31日 · 上午）",
    "chapter": "当前章节名",
    "house": "若经历分院仪式则填写格兰芬多/斯莱特林/拉文克劳/赫奇帕奇，否则填未分院",
    "galleonsDelta": 0,
    "energyDelta": -5,
    "magicDelta": 0,
    "housePointsDelta": 0,
    "addItems": [],
    "addSpells": [],
    "relationshipUpdates": []
  }
}`

    const recentMessages = historyLogs.slice(-10).map((log) => ({
      role: log.role === 'player' ? 'user' : 'assistant',
      content: log.content
    }))

    const currentUserPrompt =
      historyLogs.length === 0
        ? `请正式开启【第一章 · 翡翠墨水的来信】的开篇长文（900~1200字）：
描写1991年7月31日清晨，主角在自家居住地（${saveData.profile?.family?.residence || '家中'}）收到第一封霍格沃茨录取通知书的完整过程。
要求：
1. 细致描写收到信件前的日常氛围、猫头鹰（或信件投递方式）出现的画面、厚重羊皮纸与翠绿色墨水字迹、紫红色火漆印的质感。
2. 结合主角的血统（${saveData.profile?.family?.bloodStatus || '未知'}）与性格展现拆信时的心理波澜，并自然引出父母的动静或反应。
3. 在 stateChanges.addItems 中自动为玩家添加“霍格沃茨录取通知书”。`
        : `【玩家本回合行动】：${playerAction}
请基于上述行动推演接下来的长篇剧情（900~1200字），保持人物性格与前后细节连贯，并更新状态变化与 3 个后续行动选项。`

    const rawReply = await llmService.chatCompletion({
      baseUrl: apiProfile.baseUrl,
      apiKey: apiProfile.apiKey,
      model: apiProfile.selectedModel,
      messages: [
        { role: 'system', content: systemPrompt },
        ...recentMessages,
        { role: 'user', content: currentUserPrompt }
      ]
    })

    return parseJsonSafely(rawReply)
  }
}

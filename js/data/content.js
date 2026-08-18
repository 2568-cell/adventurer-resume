/* ============================================
 * content.js — 简历内容数据（用户修改内容的唯一入口）
 * 修改本文件即可更新网站全部文案，无需动其他代码
 * ============================================ */
window.CONTENT = {
  // —— 基本信息 ——
  name: '周烨楠', title: '前端冒险者', mbti: 'ENFP',
  motto: '与 AI 同行，把每个新领域变成新大陆',   // 默认由自我评价提炼，可自行替换
  school: '燕山大学', major: '应用物理学', grade: '2026 级新生',
  email: '2568119453@qq.com', phone: '19503326797',
  avatar: 'assets/img/avatar.svg',  // 占位头像，替换方法见 README
  // —— 六维属性条（0-100，装饰性展示）——
  attributes: [
    { key: 'wis', label: '智慧', value: 78, desc: 'AI 提示词与知识拆解' },
    { key: 'str', label: '力量', value: 62, desc: '硬件组装与动手能力' },
    { key: 'agi', label: '敏捷', value: 74, desc: '跑步习惯与执行力' },
    { key: 'spr', label: '精神', value: 82, desc: 'AI 学习工作流' },
    { key: 'cha', label: '魅力', value: 70, desc: '共情与沟通' },
    { key: 'luk', label: '幸运', value: 88, desc: '总能撞见彩蛋' },
  ],
  // —— 冒险者档案 ——
  profile: {
    intro: '一名行走在 AI 大陆上的新生冒险者。熟练驾驭 Kimi、ChatGPT 等大模型工具，擅长把 AI 变成代码、文案、图像与灵感。相信 AI 不是替代人，而是放大人的可能性。',
    edu: { period: '2026.09 — 至今', school: '燕山大学 · 应用物理学',
      desc: '理科思维与动手能力的修行场：物理训练我拆解问题的框架，AI 给我快速跨界的翅膀。' },
    selfEval: '对 AI 技术有浓厚兴趣并已有实际产出，学习主动性强，能快速适应新环境。具备扎实的理科思维与动手能力，期待在社团中发挥 AI 应用特长，参与技术或宣传类工作，与团队共同成长。'
  },
  // —— 技能树（修炼场）三档：legend=传说/精通, advanced=进阶/熟练, basic=入门/了解 ——
  skills: { branches: [
    { name: '魔法技艺', sub: 'AI 核心', nodes: [
      { name: '提示词工程', tier: 'legend', desc: '设计提示词让 AI 稳定产出高质量结果，核心技能' },
      { name: 'AI 工具驾驭', tier: 'legend', desc: '熟练使用 Kimi、ChatGPT 等主流大模型工具' },
      { name: '输出甄别与优化', tier: 'advanced', desc: '甄别 AI 输出的错误与平庸，迭代到可用水准' },
    ]},
    { name: '实战法术', sub: '多场景应用', nodes: [
      { name: '代码生成', tier: 'advanced', desc: '用 AI 完成小游戏等代码实现，独立调试运行' },
      { name: '文案写作', tier: 'advanced', desc: '借助 AI 高效产出高质量文案' },
      { name: '资料调研', tier: 'advanced', desc: '用 AI 快速搜集、整理与核实资料' },
      { name: '图像生成', tier: 'advanced', desc: '用 AI 生成图像素材并甄别可用性' },
      { name: '演示文稿', tier: 'advanced', desc: 'AI 完成 PPT 大纲与内容生成，兼顾逻辑与视觉' },
    ]},
    { name: '成长天赋', sub: '底层能力', nodes: [
      { name: 'AI 学习工作流', tier: 'advanced', desc: 'AI 融入日常学习，快速拆解新知识、上手新领域' },
      { name: '前端三件套', tier: 'basic', desc: 'HTML / CSS / JS 基础，本站即为练习作' },
      { name: '编程逻辑', tier: 'basic', desc: '理解基础编程逻辑与开发流程' },
      { name: '共情沟通', tier: 'basic', desc: '心理学爱好者，共情力强，善倾听' },
      { name: '自律韧性', tier: 'basic', desc: '长期坚持跑步，目标感强' },
      { name: '硬件组装', tier: 'basic', desc: '独立完成电脑硬件组装，爱钻研细节' },
    ]}
  ]},
  // —— 任务日志（项目经历）难度 S/A/B；tags 决定向导点评选词（game/ppt/web）——
  quests: [
    { id: 'pixel-game', name: '像素大陆的创世纪', difficulty: 'B', client: '委托人：好奇心',
      tags: ['game'], summary: '借助 AI 完成小游戏的创意策划与代码实现，独立调试解决运行中的问题。',
      stacks: ['AI 代码生成', '调试', '创意策划'], reward: '收获：基础编程逻辑与完整开发流程', status: '已完成' },
    { id: 'magic-slides', name: '幻灯的魔法书', difficulty: 'B', client: '委托人：展示与汇报之神',
      tags: ['ppt'], summary: '使用 AI 高效完成 PPT 大纲设计与内容生成，兼顾逻辑结构与视觉呈现。',
      stacks: ['AI 内容生成', '逻辑结构', '视觉呈现'], reward: '收获：可直接用于展示汇报的成品', status: '已完成' },
    { id: 'portal', name: '异世界门户搭建', difficulty: 'A', client: '委托人：冒险者公会',
      tags: ['web'], summary: '运用 AI 独立完成个人网站的设计与搭建，融入动漫元素与交互创意。',
      stacks: ['HTML', 'CSS', 'JavaScript', 'AI 协作'], reward: '收获：前端审美与产品意识，以及你正在浏览的这片大陆', status: '进行中' }
  ],
  // —— 公会酒馆（个人特质）——
  traits: [
    { icon: 'heart', name: '心灵吟游诗人', desc: '长期关注心理学，共情能力强，善于倾听与理解他人需求，适合协作与沟通。' },
    { icon: 'boot', name: '黎明跑者', desc: '坚持跑步锻炼，自律、有韧性、目标感强，能为长期任务保持持续投入。' },
    { icon: 'gear', name: '机械工坊学徒', desc: '独立完成电脑硬件组装，动手能力强，乐于钻研技术细节，解决问题有耐心。' }
  ],
  contact: { email: '2568119453@qq.com', phone: '19503326797', note: '欢迎投递委托：社团技术 / 宣传 / 项目协作' }
};

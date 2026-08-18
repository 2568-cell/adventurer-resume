# 异世界冒险者在线简历站 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个以「异世界冒险者」为主题的在线个人简历站：向导伊蕾娜陪同、游戏化技能树、成就系统、开屏动画、粒子特效、暗色魔幻配色，全静态零依赖，可离线打开，最终部署 GitHub Pages。

**Architecture:** 零构建纯静态站。index.html 单页 = 冒险地图（各板块 = 地点，滚动 = 移动），404.html 迷路页、secret.html 隐藏彩蛋页。原生 HTML/CSS/JS 按模块拆分，`js/main.js` 定义全局事件总线 `Bus` 并在 DOMContentLoaded 后按序初始化各模块；内容与代码分离（`js/data/content.js` 是用户改内容的唯一入口）。数据持久化走 `window.Store`（localStorage，前缀 `ar_`）。

**Tech Stack:** 原生 HTML5 + CSS3（自定义属性双主题）+ Vanilla JS（无 npm/CDN/外部依赖）；内联自绘 SVG 图标与占位图；canvas 粒子；WebAudio 合成音效。

**Spec:** `docs/superpowers/specs/2026-08-18-adventurer-resume-design.md`（执行者先读 spec 再动手，本计划与之配套）

## Global Constraints

- 零构建、零外部依赖（无 npm、无 CDN、无 Google Fonts）；解压后双击 `index.html`（file://）必须完整运行
- 数据一律 `.js` 文件挂 `window` 全局，**禁止 fetch/JSON 请求**（file:// 会失败）
- 暗夜主题（默认）色值：底 `#0a0e1a`、面板 `#131a2e`、魔女紫 `#8b5cf6`、星辉金 `#f5c76a`、魔法青 `#38bdf8`、正文 `#e2e8f0`；黎明主题：底 `#f6f1e7`、面板 `#fffaf0`、紫 `#7c3aed`、金 `#b8860b`、青 `#0284c7`、正文 `#3f3a33`
- 断点：桌面 ≥1024px（全特效）/ 平板 640–1023 / 移动 <640px（粒子关、视差关、向导=边缘小头像、技能树纵列、**简洁模式默认开**；桌面默认关）
- localStorage key 前缀 `ar_`：`visited / tour_done / affection / achievements / theme / simple_mode / audio / dialogue_used / guide_minimized / seen_sections / secret_found / skill_viewed / quest_opened`
- 好感度：+1 向导闲聊；+3 完成引导一步；+2 首次展开任务卡；+1 首次查看技能节点；+5 提交表单；+5 发现隐藏页。等级阈值：Lv1=0 / Lv2=15 / Lv3=35 / Lv4=60 / **Lv5=85（满级）**
- 每个 JS 文件头注释块：职责 / 依赖 / 对外接口；中文注释；每个模块只暴露单一全局对象 `window.X`
- 尊重 `prefers-reduced-motion`；图片 `loading="lazy"`；向导人格=毒舌但热心（台词风格以 dialogues.js 为基准）
- 音效默认静音（`ar_audio` 默认 false），开启后才播
- 验证工具已探测可用：Node v24（`node --check`）、Edge headless（`--dump-dom` 冒烟）
- 每个任务结束必须 git commit（本地仓库 `d:/AI/adventurer-resume`，main 分支，不 push）

---

## 验证命令模板（每个任务通用）

```bash
# JS 语法检查
node --check js/xxx.js && echo OK
# 渲染冒烟：dump-dom 后检查关键标记存在
"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless=new --disable-gpu \
  --user-data-dir="C:/Users/zhou2/AppData/Local/Temp/edge-headless-ar" \
  --dump-dom "file:///D:/AI/adventurer-resume/index.html" > /tmp/dom.html 2>/dev/null
grep -c '<标记>' /tmp/dom.html   # 预期 ≥1
```

> dump-dom 只能验证「初始渲染」；交互行为（点击展开、开屏进入后状态）由各任务在实现时用 node 语法检查 + 代码走查保障，里程碑由用户真实浏览器验收（见 Task 14）。

## 文件结构总览

```
adventurer-resume/
├─ index.html           页面骨架（所有板块 + 契约 DOM id）
├─ 404.html             迷路页（自带小脚本，复用 css/tokens.css+base.css）
├─ secret.html          隐藏彩蛋页（自带小脚本）
├─ README.md            Task 14 编写
├─ css/
│  ├─ tokens.css        设计令牌（双主题变量）        Task 1
│  ├─ base.css          重置+排版                     Task 1
│  ├─ layout.css        骨架布局+断点                 Task 3
│  ├─ components.css    全部组件样式（逐任务追加）    Task 3 起
│  └─ animations.css    关键帧                        Task 4 起
├─ js/
│  ├─ main.js           事件总线+导航+seen 观察+模块初始化编排  Task 1（后续任务追加 init 调用）
│  ├─ store.js          localStorage 封装            Task 1
│  ├─ theme.js          主题切换                     Task 3
│  ├─ splash.js         开屏逻辑                     Task 4
│  ├─ particles.js      星空+鼠标拖尾                Task 5
│  ├─ guide.js          向导状态机+好感度            Task 6
│  ├─ achievements.js   成就引擎+图鉴+toast          Task 7
│  ├─ tour.js           新手引导                     Task 8
│  ├─ skills.js         技能树渲染                   Task 9
│  ├─ quests.js         任务卡渲染                   Task 10
│  ├─ form.js           联系表单+信鸽               Task 11
│  ├─ audio.js          WebAudio 合成音效           Task 12
│  ├─ eastereggs.js     Konami 彩蛋                 Task 13
│  └─ data/
│     ├─ content.js     简历全部内容（用户只改这里）  Task 2
│     └─ dialogues.js   向导台词库                   Task 2
└─ assets/img/          avatar.svg / elaina.svg / favicon.svg  Task 2
```

**模块初始化顺序（main.js 中，后续任务依次追加进 `startApp()`）：** `Bus 定义 → Store(自执行) → Splash.init(startApp)` →（契约缔结后）`Theme.init → Particles.init → AudioFX.init → Guide.init → Achievements.init → Skills.render → Quests.render → Form.init → EasterEggs.init → Tour.init`

---

### Task 1: 骨架 + 设计令牌 + 存储层

**Files:**
- Create: `index.html`, `css/tokens.css`, `css/base.css`, `js/store.js`, `js/main.js`

**Interfaces:**
- Produces: `window.Store.get(key, fallback)` / `Store.set(key, value)` / `Store.toggle(key, fallback)`；`window.Bus.on(evt, fn)` / `Bus.emit(evt, data)`；以下 DOM 契约 id 供后续所有任务使用：`#splash #splash-enter #splash-skip`、`#particles`、`#topnav #nav-burger #nav-links`、`#hero #attr-bars`、`#profile #skills #skill-tree #quests #quest-list #tavern #guild #contact-form`、`#btn-codex #btn-theme #btn-audio #btn-simple #btn-guide`、`#guide #guide-avatar #guide-bubble #guide-minimize #guide-close`、`#codex-overlay #codex-grid #codex-close`、`#toast-root`、`#dove`

- [ ] **Step 1: 写 index.html 骨架**

所有板块语义化结构（样式由后续任务提供，本步只有结构与契约 id）。`<html lang="zh-CN">`；head 引 `css/tokens.css css/base.css`，script 按序 `defer` 引 `store.js` + `main.js`（后续任务追加 script 标签）；favicon 用内联 SVG data URI（紫色魔法帽简笔）。板块结构：

```html
<body data-theme="night">
  <div id="splash" aria-label="开屏动画">
    <div class="magic-circle"><span class="rune">✦</span>…</div>
    <h1 id="splash-title">异世界冒险者 · 档案加载中</h1>
    <button id="splash-enter">缔结冒险契约</button>
    <button id="splash-skip">跳过</button>
  </div>
  <canvas id="particles"></canvas>
  <header id="topnav">
    <a href="#" class="logo">✦ 冒险地图</a>
    <button id="nav-burger" aria-label="菜单">☰</button>
    <nav id="nav-links">
      <a href="#profile">冒险者档案</a><a href="#skills">修炼场</a>
      <a href="#quests">任务日志</a><a href="#tavern">公会酒馆</a><a href="#guild">公会登记处</a>
    </nav>
  </header>
  <main>
    <section id="hero"><h1 class="name"></h1><p class="title"></p><p class="mbti"></p>
      <p class="motto"></p><div id="attr-bars"></div><img id="hero-avatar" alt="头像"></section>
    <section id="profile" class="section">…</section>
    <section id="skills" class="section"><div id="skill-tree"></div></section>
    <section id="quests" class="section"><div id="quest-list"></div></section>
    <section id="tavern" class="section"><div id="trait-list"></div></section>
    <section id="guild" class="section">
      <div id="contact-info"></div>
      <form id="contact-form"><input name="name" placeholder="你的称呼">
        <textarea name="msg" placeholder="委托内容"></textarea>
        <button type="submit">放飞信鸽</button></form>
    </section>
  </main>
  <footer>
    <button id="btn-codex">彩蛋图鉴</button><button id="btn-theme">🌙</button>
    <button id="btn-audio">🔇</button><button id="btn-simple">简洁模式</button>
    <button id="btn-guide" hidden>召唤伊蕾娜</button>
  </footer>
  <div id="guide" hidden>
    <img id="guide-avatar" src="assets/img/elaina.svg" alt="伊蕾娜">
    <div id="guide-bubble"><p id="guide-text"></p></div>
    <button id="guide-minimize" aria-label="最小化">—</button>
    <button id="guide-close" aria-label="关闭">×</button>
  </div>
  <div id="codex-overlay" hidden><button id="codex-close">×</button><div id="codex-grid"></div></div>
  <div id="toast-root"></div>
  <div id="dove" hidden>🕊</div>
</body>
```

- [ ] **Step 2: 写 css/tokens.css（完整）**

```css
/* tokens.css — 设计令牌：双主题 CSS 变量，其余 css 文件只消费不定义 */
:root, [data-theme="night"] {
  --bg: #0a0e1a; --panel: #131a2e; --panel-2: #1a2340;
  --purple: #8b5cf6; --gold: #f5c76a; --cyan: #38bdf8;
  --text: #e2e8f0; --text-dim: #94a3b8; --border: #2b3a5e;
  --glow-purple: 0 0 18px rgba(139, 92, 246, .45);
  --glow-gold: 0 0 18px rgba(245, 199, 106, .45);
  --star-opacity: .8;
  --radius: 12px; --space-1: .5rem; --space-2: 1rem; --space-3: 2rem; --space-4: 4rem;
  --font-title: Georgia, "Times New Roman", "STZhongsong", "SimSun", serif;
  --font-body: system-ui, "Segoe UI", "Microsoft YaHei", sans-serif;
}
[data-theme="dawn"] {
  --bg: #f6f1e7; --panel: #fffaf0; --panel-2: #fdf6e3;
  --purple: #7c3aed; --gold: #b8860b; --cyan: #0284c7;
  --text: #3f3a33; --text-dim: #8a7f6d; --border: #e4d9c3;
  --glow-purple: 0 0 12px rgba(124, 58, 237, .25);
  --glow-gold: 0 0 12px rgba(184, 134, 11, .25);
  --star-opacity: .15;
}
```

- [ ] **Step 3: 写 css/base.css** — 重置（box-sizing、margin 清零、`img{max-width:100%}`）、`body{background:var(--bg);color:var(--text);font-family:var(--font-body)}`、标题族 `h1,h2{font-family:var(--font-title);letter-spacing:.04em}`、`.section` 通用节距、`a` 色用 `var(--cyan)`、`html{scroll-behavior:smooth}`（配合 reduced-motion 关闭）

- [ ] **Step 4: 写 js/store.js（完整，见上方 Global Constraints 中 Store 语义）**

```js
/* store.js — localStorage 封装（key 前缀 ar_，JSON 序列化，隐私模式静默降级） */
(function () {
  const PREFIX = 'ar_';
  const Store = {
    get(key, fallback = null) {
      try { const raw = localStorage.getItem(PREFIX + key);
        return raw === null ? fallback : JSON.parse(raw); } catch (e) { return fallback; }
    },
    set(key, value) { try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch (e) {} },
    toggle(key, fallback = false) { const n = !this.get(key, fallback); this.set(key, n); return n; }
  };
  window.Store = Store;
})();
```

- [ ] **Step 5: 写 js/main.js（本任务版：Bus + 导航 + seen_sections）**

```js
/* main.js — 入口：全局事件总线、导航交互、板块浏览记录、模块初始化编排
 * 依赖: store.js；后续任务向 startApp() 追加模块 init 调用 */
window.Bus = { handlers: {}, on(e, f) { (this.handlers[e] = this.handlers[e] || []).push(f); },
  emit(e, d) { (this.handlers[e] || []).forEach(f => f(d)); } };
document.addEventListener('DOMContentLoaded', () => {
  if (!Store.get('visited')) Store.set('visited', true);   // 首访标记
  const burger = document.getElementById('nav-burger');
  const links = document.getElementById('nav-links');
  burger.addEventListener('click', () => links.classList.toggle('open'));
  links.addEventListener('click', (ev) => { if (ev.target.tagName === 'A') links.classList.remove('open'); });
  // 板块浏览记录（结局评语用）：section 进入视口 30% 即记录
  const seen = new Set(Store.get('seen_sections', []));
  const observer = new IntersectionObserver((entries) => entries.forEach(en => {
    if (en.isIntersecting) { seen.add(en.target.id); Store.set('seen_sections', [...seen]); }
  }), { threshold: .3 });
  document.querySelectorAll('.section').forEach(sec => observer.observe(sec));
});
```

- [ ] **Step 6: 验证**

```bash
node --check js/store.js && node --check js/main.js && echo SYNTAX_OK
msedge --headless=new --disable-gpu --user-data-dir="C:/Users/zhou2/AppData/Local/Temp/edge-headless-ar" \
  --dump-dom "file:///D:/AI/adventurer-resume/index.html" > /tmp/dom.html 2>/dev/null
grep -c 'id="skill-tree"' /tmp/dom.html    # 预期 1
grep -c 'id="guide"' /tmp/dom.html          # 预期 1
grep -c 'id="contact-form"' /tmp/dom.html   # 预期 1
```

- [ ] **Step 7: Commit** `git add -A && git commit -m "feat: 页面骨架/设计令牌/存储层"`

---

### Task 2: 数据层（真实简历内容 + 台词库 + 占位图）

**Files:**
- Create: `js/data/content.js`, `js/data/dialogues.js`, `assets/img/avatar.svg`, `assets/img/elaina.svg`, `assets/img/favicon.svg`
- Modify: `index.html`（追加 data 两个 script 标签，位置在 store.js 之后）

**Interfaces:**
- Produces: `window.CONTENT`（结构见下）、`window.DIALOGUES`（场景键→字符串数组）

- [ ] **Step 1: 写 js/data/content.js（完整，逐字照抄——这是用户真实简历内容）**

```js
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
```

- [ ] **Step 2: 写 js/data/dialogues.js（完整台词库，逐字照抄）**

```js
/* dialogues.js — 伊蕾娜台词库（人格：毒舌但热心）。每个场景 2-3 句，轮换不重复 */
window.DIALOGUES = {
  intro: [
    '哦呀，新来的冒险者？我是灰之魔女伊蕾娜。别误会，我只是恰好路过，才不是特意来当向导的。',
    '欢迎来到这片大陆。这里躺着一位把简历做成 RPG 的怪人……介绍就免了，自己逛吧，我会适当地跟着你。',
    '看来又有人被这座奇怪的网站吸引进来了。既然有缘，就由我伊蕾娜为你带路——要心怀感激哦。'
  ],
  tour_profile: [
    '先看这个人的档案吧。燕山大学应用物理系……学物理的跑来写代码，还真是有勇气。',
    '这里是他的基本档案。记得看邮箱，委托都要从那里发出哦。'
  ],
  tour_skills: [
    '修炼场到了。那些闪着光的技能点，点一点也不会爆炸的，放心。',
    '这就是他的技能树。别看等级不高，对付社团委托够用了。'
  ],
  tour_quests: [
    '任务日志——他完成过的委托。全是借 AI 之力完成的，至少他敢承认，这点还算诚实。',
    '这些是他的战果。数量不多，但每一件都认真打磨过。'
  ],
  tour_guild: [
    '最后一站，公会登记处。想委托他的话，把信投进这里就行。当然，投不投是你的自由。',
    '导览的终点。他的联系方式都在这里了，需要的时候再来。'
  ],
  tour_done: [
    '导览结束。接下来你自己逛吧，我就在这儿看着。……别误会，我不是在关心你有没有看懂。',
    '辛苦啦。作为奖励，去图鉴看看你收集到了什么吧。'
  ],
  tour_skip: ['要跳过导览？随你。不过之后迷路了可别来问我哦。……算了，我还是会回答的。'],
  skill_view: [
    '盯着技能树看呢？想偷师的话，我可以打个五折教你——开个玩笑。',
    '那些金色的节点是他的招牌。看起来确实努力过，这点我承认。'
  ],
  project_game: [
    '像素大陆……他做的那个小游戏。BUG 大概比关卡还多吧？能修完也算本事。',
    '这个小游戏是他用 AI 写的。听说调试的时候很狼狈，不过成品能跑起来，及格了。'
  ],
  project_ppt: [
    '用 AI 做的演示文稿？倒是很符合他的风格——擅长把麻烦事交给工具。',
    '幻灯的魔法书……汇报用的东西。至少排版不辣眼睛，这一点值得表扬。'
  ],
  project_web: [
    '这就是你正在逛的网站。对，你现在踩的每一行代码都有他的功劳。夸我的话，也算你一份。',
    '异世界门户——也就是本站。他花了不少心思，虽然配色是我提议的……才怪。'
  ],
  form_submit: [
    '委托信寄出了！放心，以他的效率，很快会回复你的。',
    '收到委托！他这会儿估计已经在回信的路上了，你比他有诚意多了。'
  ],
  theme_dawn: ['换成黎明了？偶尔晒晒太阳也不错，虽然我更喜欢夜晚。', '哦？天亮了。魔法在黎明会减弱——骗你的。'],
  theme_night: ['回到夜晚了。果然魔法和星星都更适合暗色，对吧？', '夜之魔法恢复中……说笑的，只是换个皮肤而已。'],
  idle: ['喂，还在吗？页面晾太久，我都快睡着了。', '你不点点什么的话，我可要开始数星星了。……一颗，两颗。'],
  wake: ['哦，把我叫醒了？有什么事，说吧。', '我一直在哦。只是刚才去喝了杯茶。……才没有偷懒。'],
  lvup_2: ['嗯？和我说话好像变多了。……我也没有很开心，只是记录一下。'],
  lvup_3: ['你已经算是这儿的熟客了。行吧，我承认你眼光不错——居然懂得和我聊天。'],
  lvup_4: ['挚友认证。虽然不知道什么时候和你关系这么好了……不过，感觉不坏。'],
  lvup_5: ['灵魂契约，成立。从今天起，你在这片大陆上就是我的正式同行者了。……要好好珍惜哦。'],
  ending_1: ['结局评价：伯乐型访客。你认真看完了他的每件作品，还找到了登记处。他很幸运，遇到你这样的访客。'],
  ending_2: ['结局评价：修炼狂。你在技能树前停留最久……是来偷师的吧？嘛，这份上进心我认可。'],
  ending_3: ['结局评价：旅行者。你漫无目的地逛完了这片大陆。随心而行也不坏，下次再认真看看他的作品吧。'],
  notfound: ['我们好像迷路了。都怪你乱点……好吧，也怪我没看路。', '这里什么都没有哦。404，意思是连我都没来过的地方。'],
  secret: ['居然被你找到了这里。彩蛋猎人，了不起。……要听我的故事吗？', '欢迎来到秘密之地。能发现这里的人不多，算你有本事。'],
  affection_max: ['好感度已经满格了。作为谢礼，这面壁纸送给你——我亲手（用代码）画的。好好收着。'],
  guide_hidden: ['又见面了。想继续逛的话，我奉陪。']
};
```

- [ ] **Step 3: 写 3 个 SVG 占位图** — `avatar.svg`（斗篷剪影+法杖，紫色渐变，圆形，200×200）；`elaina.svg`（灰发魔女半身简笔：灰发+尖帽+披风，简洁几何风，150×200）；`favicon.svg`（紫色魔法帽，32×32）。风格统一：暗底紫金配色、简单几何、无文字。文件头加 `<!-- 占位图，替换方法见 README -->` 注释。

- [ ] **Step 4: 验证**

```bash
node --check js/data/content.js && node --check js/data/dialogues.js && echo SYNTAX_OK
msedge --headless=new --disable-gpu --user-data-dir="C:/Users/zhou2/AppData/Local/Temp/edge-headless-ar" \
  --dump-dom "file:///D:/AI/adventurer-resume/index.html" > /tmp/dom.html 2>/dev/null
node -e "global.window={};require('fs').readFileSync('js/data/content.js','utf8')" 2>/dev/null; echo done
# 内容完整性抽查：
node --check js/data/content.js && grep -c "燕山大学" js/data/content.js   # 预期 ≥2
grep -c "伊蕾娜" js/data/dialogues.js    # 预期 ≥1
```

- [ ] **Step 5: Commit** `git add -A && git commit -m "feat: 简历数据层与台词库、SVG 占位图"`

---

### Task 3: 布局响应式 + 主题切换

**Files:**
- Create: `css/layout.css`, `js/theme.js`
- Modify: `css/components.css`（新建：导航/hero/属性条/页脚基础样式）、`js/main.js`（`startApp()` 中追加 `Theme.init();` 与 `#btn-theme` 绑定）、`index.html`（追加 `js/theme.js` script）

**Interfaces:**
- Consumes: `Store`、`Bus`、`CONTENT`
- Produces: `window.Theme.init()` / `Theme.toggle()`；切换后 `<html data-theme>` 变化并 `Bus.emit('theme', mode)`

- [ ] **Step 1: 写 css/layout.css** — 骨架布局：`#topnav` sticky 顶栏（backdrop-filter 毛玻璃）；`main` 最大宽 1100px 居中；`.section` 上下 `padding: var(--space-4) var(--space-2)`；hero 两栏网格（左文字右头像，`grid-template-columns: 1.2fr .8fr`）；断点 `@media (max-width: 1023px)` 单列；`@media (max-width: 639px)`：汉堡按钮显示、`#nav-links` 折叠成下拉（`.open` 展开）、字号下调、`#guide` 形态切换基础钩子（`.mobile` 类由 guide.js 加）。**桌面全特效 / 移动端形态差异的具体规则见 Global Constraints 断点条。**

- [ ] **Step 2: 写 css/components.css 本任务部分** — `.magic-circle`（先静态占位，动画 Task 4）；`#topnav` 链接 hover 金边下划线；`.logo` 用 `--gold`；hero `.name` 大标题（clamp(2rem,5vw,3.5rem)）+ 文字发光 `text-shadow: var(--glow-purple)`；`#attr-bars` 六条 `.attr-bar`（label + 渐变进度条 `--purple→--cyan`）；`footer` 按钮统一幽灵按钮样式（透明底、`--border` 边框、hover 紫光）；`#codex-overlay` 全屏弹层基础（fixed、rgba 底、居中网格、`.show` 显示）。

- [ ] **Step 3: 写 js/theme.js（完整）**

```js
/* theme.js — 主题切换：night(默认)/dawn，持久化 ar_theme，切换后广播 Bus 'theme' 事件
 * 依赖: store.js, main.js(Bus)；对外: window.Theme = { init, toggle, mode } */
(function () {
  const Theme = {
    mode: 'night',
    init() {
      this.mode = Store.get('theme', 'night');
      document.documentElement.dataset.theme = this.mode;
      const btn = document.getElementById('btn-theme');
      btn.textContent = this.mode === 'night' ? '🌙' : '☀️';
      btn.addEventListener('click', () => this.toggle());
    },
    toggle() {
      this.mode = this.mode === 'night' ? 'dawn' : 'night';
      document.documentElement.dataset.theme = this.mode;
      Store.set('theme', this.mode);
      document.getElementById('btn-theme').textContent = this.mode === 'night' ? '🌙' : '☀️';
      Bus.emit('theme', this.mode);
    }
  };
  window.Theme = Theme;
})();
```

- [ ] **Step 4: 写 hero/档案/酒馆/登记处静态渲染（放 main.js 的 `renderStatic()`）** — 从 `CONTENT` 填充：`.name/.title/.mbti/.motto`、`#hero-avatar.src`、`#attr-bars` 六条（label+value 宽度%）、`#profile` 内 intro/edu/selfEval 三段（HTML 结构：`h2` + `p`）、`#tavern` 三张 `.trait-card`（内联 SVG 图标 heart/boot/gear 简笔）、`#guild` 的 `#contact-info`（邮箱 mailto 链接 + 手机号）。`renderStatic()` 在 `startApp()` 中最先调用。

- [ ] **Step 5: 验证**

```bash
node --check js/theme.js && node --check js/main.js && echo SYNTAX_OK
msedge --headless=new --disable-gpu --user-data-dir="C:/Users/zhou2/AppData/Local/Temp/edge-headless-ar" \
  --dump-dom "file:///D:/AI/adventurer-resume/index.html" > /tmp/dom.html 2>/dev/null
grep -c '周烨楠' /tmp/dom.html          # 预期 ≥1（静态渲染成功）
grep -c 'class="attr-bar"' /tmp/dom.html # 预期 6
grep -c 'class="trait-card"' /tmp/dom.html # 预期 3
```

- [ ] **Step 6: Commit** `git add -A && git commit -m "feat: 响应式布局、主题切换与静态内容渲染"`

---

### Task 4: 开屏动画（传送阵 + 契约缔结）

**Files:**
- Create: `js/splash.js`；Modify: `css/animations.css`（新建）、`js/main.js`（启动改为 `Splash.init(startApp)`）

**Interfaces:**
- Consumes: `Store`
- Produces: `window.Splash.init(onEnter)` — 点击 `#splash-enter` 或 `#splash-skip` 后播放退场动画（0.8s）→ 隐藏 `#splash` → 调 `onEnter()`；若 `ar_visited` 已存在则直接跳过开屏调 `onEnter()`

- [ ] **Step 1: 写 css/animations.css** — 关键帧：`spin`（360° 线性旋转）、`spin-reverse`（反向）、`splash-fade-out`（opacity 1→0 + scale 1.05）、`rune-pulse`（符文 opacity 呼吸）、`float`（上下浮动，供头像/向导用）、`shake`（表单错误用，Task 11 消费）、`dove-fly`（信鸽从左下飞至右上，Task 11 消费）、`toast-in`（Task 7 消费）。`.magic-circle` 正式样式：两层虚线圆环（`border: 2px dashed var(--purple)` 反向旋转）+ 中心符文 ✦ 呼吸，`animation: spin 12s linear infinite`。

- [ ] **Step 2: 写 js/splash.js（完整）**

```js
/* splash.js — 开屏：魔法阵 + 「缔结冒险契约」。回访（ar_visited 存在）直接进入。
 * 依赖: store.js；对外: window.Splash = { init(onEnter) } */
(function () {
  const Splash = {
    init(onEnter) {
      const el = document.getElementById('splash');
      const enter = () => {
        el.classList.add('leaving');
        setTimeout(() => { el.hidden = true; onEnter(); }, 800);
      };
      document.getElementById('splash-enter').addEventListener('click', enter);
      document.getElementById('splash-skip').addEventListener('click', enter);
      if (Store.get('visited')) { enter(); }
    }
  };
  window.Splash = Splash;
})();
```

- [ ] **Step 3: 改 js/main.js** — DOMContentLoaded 末尾改为 `Splash.init(startApp);`，并将本任务前所有 init 调用移入 `function startApp() { renderStatic(); Theme.init(); }`（后续任务继续往里追加）。index.html 追加 `js/splash.js` script（在 main.js 之前）。

- [ ] **Step 4: 验证**

```bash
node --check js/splash.js && node --check js/main.js && echo SYNTAX_OK
msedge --headless=new --disable-gpu --user-data-dir="C:/Users/zhou2/AppData/Local/Temp/edge-headless-ar" \
  --dump-dom "file:///D:/AI/adventurer-resume/index.html" > /tmp/dom.html 2>/dev/null
grep -c 'id="splash-enter"' /tmp/dom.html   # 预期 1
```
- [ ] **Step 5: 人工抽查**：浏览器首次打开 → 魔法阵旋转 → 点「缔结冒险契约」→ 0.8s 淡出后进入页面；刷新（已有 ar_visited）→ 无开屏直接进入。

- [ ] **Step 6: Commit** `git add -A && git commit -m "feat: 开屏魔法阵动画与契约进入逻辑"`

---

### Task 5: 粒子系统（星空 + 鼠标魔法拖尾）

**Files:**
- Create: `js/particles.js`；Modify: `js/main.js`（`startApp()` 追加 `Particles.init();`）、`index.html`（追加 script）

**Interfaces:**
- Consumes: `Store`、`Bus`（监听 `theme` 事件重取颜色；监听 `simple-mode` 事件，Task 14 由页脚按钮发出）
- Produces: `window.Particles.init()` / `Particles.enable(on)` / `Particles.burst(x, y, n)`（开屏进入与表单提交时调用金色爆发）

- [ ] **Step 1: 写 js/particles.js（完整核心）**

```js
/* particles.js — canvas 星空 + 鼠标魔法拖尾。桌面默认开；<640px、简洁模式或
 * prefers-reduced-motion 时关闭。颜色从 CSS 变量读取，主题切换时重取。
 * 依赖: store.js, main.js(Bus)；对外: window.Particles = { init, enable, burst } */
(function () {
  const STAR_COUNT = 90, TRAIL_LIFE = 600, MAX_TRAIL = 40;
  let cv, ctx, stars = [], trail = [], raf = null, enabled = false, colors = {};
  function readColors() {  // 从 :root 读取主题色
    const cs = getComputedStyle(document.documentElement);
    colors = { star: cs.getPropertyValue('--text-dim').trim(),
               spark: cs.getPropertyValue('--purple').trim(),
               gold: cs.getPropertyValue('--gold').trim() };
  }
  function resize() { cv.width = innerWidth; cv.height = innerHeight; }
  function spawn() {  // 星空初始化：随机位置/半径 .5-2px/闪烁相位
    stars = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random() * cv.width, y: Math.random() * cv.height,
      r: .5 + Math.random() * 1.5, ph: Math.random() * Math.PI * 2, vy: .08 + Math.random() * .2 }));
  }
  function tick() {  // 每帧：清屏→星空缓慢上浮(vy)+alpha=sin(t*0.001+ph)闪烁→拖尾粒子衰减
    if (!enabled) return;
    ctx.clearRect(0, 0, cv.width, cv.height);
    const t = performance.now();
    stars.forEach(s => { s.y -= s.vy; if (s.y < -4) { s.y = cv.height + 4; s.x = Math.random() * cv.width; }
      ctx.globalAlpha = .25 + .55 * Math.abs(Math.sin(t * .001 + s.ph));
      ctx.fillStyle = colors.star; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill(); });
    trail = trail.filter(p => t - p.born < TRAIL_LIFE);
    trail.forEach(p => { const k = 1 - (t - p.born) / TRAIL_LIFE;
      ctx.globalAlpha = k * .8; ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * k + .3, 0, 7); ctx.fill(); });
    ctx.globalAlpha = 1; raf = requestAnimationFrame(tick);
  }
  const Particles = {
    init() {
      cv = document.getElementById('particles'); ctx = cv.getContext('2d'); readColors(); resize();
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const mobile = innerWidth < 640;
      const simple = Store.get('simple_mode', mobile);  // 移动端默认开简洁
      this.enable(!simple && !reduced && !mobile);
      addEventListener('resize', resize);
      Bus.on('theme', readColors);
      Bus.on('simple-mode', v => this.enable(!v && !reduced && innerWidth >= 640));
      addEventListener('pointermove', e => {  // 拖尾：节流到每帧最多 2 粒
        if (!enabled || trail.length > MAX_TRAIL) return;
        trail.push({ x: e.clientX + (Math.random() * 10 - 5), y: e.clientY + (Math.random() * 10 - 5),
                     r: 1 + Math.random() * 2, color: colors.spark, born: performance.now() });
      });
      spawn();
    },
    enable(on) { enabled = on; cv.style.display = on ? '' : 'none';
      if (on) raf = requestAnimationFrame(tick); else cancelAnimationFrame(raf); },
    burst(x, y, n = 24) {  // 金色爆发：用于契约缔结/表单提交
      if (!enabled) return;
      for (let i = 0; i < n; i++) trail.push({ x, y, r: 1.5 + Math.random() * 2.5, color: colors.gold, born: performance.now() });
    }
  };
  window.Particles = Particles;
})();
```

- [ ] **Step 2: 契约爆发接线** — 修改 `splash.js` 的 `enter()`：**必须在 `onEnter()` 之后**再触发爆发（此时 `startApp()` 已同步执行完 `Particles.init()`，粒子才可见）：

```js
const enter = () => {
  el.classList.add('leaving');
  setTimeout(() => {
    el.hidden = true; onEnter();
    if (window.Particles) setTimeout(() => Particles.burst(innerWidth / 2, innerHeight / 2, 40), 60);
  }, 800);
};
```

- [ ] **Step 3: 验证**

```bash
node --check js/particles.js && node --check js/splash.js && echo SYNTAX_OK
```
- [ ] **Step 4: 人工抽查**：桌面打开 → 星空上浮闪烁、鼠标划过有紫色拖尾；开发者工具切到 <640px 刷新 → canvas 隐藏。
- [ ] **Step 5: Commit** `git add -A && git commit -m "feat: 星空粒子与鼠标魔法拖尾"`

---

### Task 6: 向导伊蕾娜（状态机 + 台词轮换 + 好感度）

**Files:**
- Create: `js/guide.js`；Modify: `css/components.css`（向导组件样式）、`js/main.js`（`startApp()` 追加 `Guide.init()`；`#btn-guide` 唤醒绑定）、`index.html`（追加 script）

**Interfaces:**
- Consumes: `Store`、`Bus`、`DIALOGUES`；响应 Bus 事件：`theme`（theme_dawn/night 台词）、`affection`(n)（好感累积）、`form-submit`（form_submit 台词）、`ach:unlock`（无动作，仅 v2 预留）
- Produces: `window.Guide = { init, say(sceneKey), addAffection(n), minimize, close, wake, state }`；Bus 广播 `affection` 供图鉴显示等级；向导 UI 状态：`full`（立绘卡+气泡，右下）/ `mini`（44px 圆头像，右下）/ `hidden`

- [ ] **Step 1: 写 css/components.css 向导部分** — `#guide` fixed 右下（`bottom:16px;right:16px;z-index:90`）；`full` 态卡片宽 260px（立绘 150×200 + 气泡白色圆角框带小三角、`--panel` 底 `--border` 边框）；`mini` 态只显 `#guide-avatar` 圆角 50%（加 `.pulse` 呼吸光晕提示可点）；移动端（<640px）：`full` 态缩小为边缘探出（right:-8px 半藏 avatar 的圆头，气泡浮其上）；`#guide-bubble` 最大高 120px 溢出滚动。类名：`#guide.mini`、`#guide.hidden`。

- [ ] **Step 2: 写 js/guide.js（完整核心，本任务最长文件）**

```js
/* guide.js — 向导伊蕾娜：状态机(full/mini/hidden)、打字机气泡、台词轮换、好感度、待机催促
 * 依赖: store.js, main.js(Bus), dialogues.js
 * 对外: window.Guide = { init, say, addAffection, minimize, close, wake, state }
 * 广播: Bus.emit('guide-state', mode)（音频语气音用；好感度不回发事件，外部通过 Bus.emit('affection', n) 增好感）
 * 互动数值见 Global Constraints；满级(85)解锁「挚友」成就与壁纸下载提示 */
(function () {
  const LV = [0, 15, 35, 60, 85];                       // 等级阈值
  const state = { affection: 0, level: 1, ui: 'full', typing: null, used: {} };
  let idleTimer = null;
  function pick(sceneKey) {                             // 台词轮换：记录已用索引，用完重置
    const lines = DIALOGUES[sceneKey]; if (!lines) return '';
    const used = state.used[sceneKey] = state.used[sceneKey] || [];
    const fresh = lines.map((_, i) => i).filter(i => !used.includes(i));
    const idx = (fresh.length ? fresh : [0])[Math.floor(Math.random() * (fresh.length || 1))];
    used.push(idx); if (used.length >= lines.length) used.length = 0;
    Store.set('dialogue_used', state.used); return lines[idx];
  }
  function typewrite(text) {                            // 打字机：每字 30ms，点击气泡跳过
    const el = document.getElementById('guide-text'); el.textContent = '';
    clearInterval(state.typing);
    let i = 0; state.typing = setInterval(() => {
      el.textContent = text.slice(0, ++i);
      if (i >= text.length) clearInterval(state.typing);
    }, 30);
  }
  const Guide = {
    init() {
      state.affection = Store.get('affection', 0);
      state.level = LV.filter(v => v <= state.affection).length;
      state.ui = Store.get('guide_minimized', false) ? 'mini' : 'full';
      this.applyUi();
      document.getElementById('guide').hidden = false;
      document.getElementById('guide-avatar').addEventListener('click', () => this.onAvatarClick());
      document.getElementById('guide-minimize').addEventListener('click', () => this.minimize());
      document.getElementById('guide-close').addEventListener('click', () => this.close());
      document.getElementById('btn-guide').addEventListener('click', () => this.wake());
      document.getElementById('guide-bubble').addEventListener('click', () => {  // 点气泡=闲聊
        clearInterval(state.typing); typewrite(pick('intro')); this.addAffection(1); });
      Bus.on('affection', n => this.addAffection(n));
      Bus.on('theme', m => this.say(m === 'dawn' ? 'theme_dawn' : 'theme_night'));
      Bus.on('form-submit', () => this.say('form_submit'));
      this.resetIdle();
      addEventListener('pointerdown', () => this.resetIdle());
      if (state.ui === 'full') this.say('intro');        // 开场白（mini 态等用户点击唤醒再说话）
    },
    say(sceneKey) { const t = pick(sceneKey);
      if (t && state.ui === 'full') typewrite(t);   // mini/hidden 态不显示，避免破坏最小化持久化
      return t; },
    addAffection(n) {
      state.affection = Math.min(100, state.affection + n);
      Store.set('affection', state.affection);   // 不回发 affection 事件，避免与自身订阅回环
      const lv = LV.filter(v => v <= state.affection).length;
      if (lv > state.level) {
        state.level = lv;
        this.say('lvup_' + lv);
        if (state.affection >= 85) { Bus.emit('ach:unlock', 'soulmate'); this.say('affection_max'); }
      }
    },
    resetIdle() { clearTimeout(idleTimer); idleTimer = setTimeout(() => this.say('idle'), 60000); },
    onAvatarClick() {                                   // mini 态唤醒；连点 5 次(3s)触发隐藏页提示
      if (state.ui === 'mini') this.wake();
      const now = performance.now(); this._clicks = (this._clicks || []).filter(t => now - t < 3000);
      this._clicks.push(now);
      if (this._clicks.length >= 5) { this._clicks = [];
        Bus.emit('ach:unlock', 'hunter'); this.say('secret'); }
    },
    setUi(mode) { state.ui = mode; document.getElementById('guide').className = mode; Bus.emit('guide-state', mode); },
    applyUi() { this.setUi(state.ui); },
    minimize() { this.setUi('mini'); Store.set('guide_minimized', true); },
    close() { this.setUi('hidden'); document.getElementById('btn-guide').hidden = false; },
    wake() { this.setUi('full'); Store.set('guide_minimized', false);
      document.getElementById('btn-guide').hidden = true; this.say('wake'); }
  };
  window.Guide = Guide;
})();
```

- [ ] **Step 3: 接线** — main.js `startApp()` 追加 `Guide.init();`。注意初始化顺序：Guide 在 Theme 之后（需订阅 theme 事件，Bus 顺序无关，但稳妥放后）。

- [ ] **Step 4: 验证**

```bash
node --check js/guide.js && echo SYNTAX_OK
msedge --headless=new --disable-gpu --user-data-dir="C:/Users/zhou2/AppData/Local/Temp/edge-headless-ar" \
  --dump-dom "file:///D:/AI/adventurer-resume/index.html" > /tmp/dom.html 2>/dev/null
grep -c 'id="guide"' /tmp/dom.html   # 预期 1
```
- [ ] **Step 5: 人工抽查**：进站后向导气泡逐字打出 intro 台词；最小化→角落圆头；点击圆头→wake 台词+展开；关闭→页脚出现「召唤伊蕾娜」；切主题→吐槽台词；点气泡闲聊→affection 增加（localStorage ar_affection 可见）。
- [ ] **Step 6: Commit** `git add -A && git commit -m "feat: 向导伊蕾娜状态机、台词轮换与好感度"`

---

### Task 7: 成就引擎 + 图鉴 + Toast

**Files:**
- Create: `js/achievements.js`；Modify: `css/components.css`（toast/图鉴样式）、`js/main.js`（`startApp()` 追加 `Achievements.init()`）、`index.html`（追加 script）

**Interfaces:**
- Consumes: `Store`、`Bus`（订阅 `ach:unlock`）、`CONTENT` 不需要
- Produces: `window.Achievements = { init, unlock(id), openCodex, closeCodex, unlockedCount }`；`window.ACHIEVEMENTS_DATA`（8 条注册表，本文件内定义）；Bus 广播 `ach:unlocked`(id)

- [ ] **Step 1: 写 js/achievements.js（完整）**

```js
/* achievements.js — 成就引擎：8 枚成就、解锁 toast、彩蛋图鉴弹层。localStorage 持久化。
 * 依赖: store.js, main.js(Bus)；对外: window.Achievements = { init, unlock, openCodex, closeCodex, unlockedCount }
 * 广播: Bus.emit('ach:unlocked', id)。「博物学家」= 集齐全部自动解锁 */
window.ACHIEVEMENTS_DATA = [
  { id: 'contract', name: '契约者',     icon: 'scroll', desc: '首次踏入异世界大陆',        secret: false },
  { id: 'graduate', name: '毕业学员',   icon: 'hat',    desc: '完成伊蕾娜的新手导览',      secret: false },
  { id: 'trainer',  name: '修炼场常客', icon: 'sword',  desc: '查看全部技能节点',          secret: false },
  { id: 'observer', name: '任务观察员', icon: 'eye',    desc: '展开全部任务日志',          secret: false },
  { id: 'hunter',   name: '彩蛋猎人',   icon: 'egg',    desc: '发现隐藏的秘密之地',        secret: true  },
  { id: 'entrust',  name: '委托达成',   icon: 'letter', desc: '在公会登记处提交委托',      secret: false },
  { id: 'soulmate', name: '挚友',       icon: 'heart',  desc: '与向导好感度达到 Lv5',      secret: false },
  { id: 'scholar',  name: '博物学家',   icon: 'book',   desc: '集齐全部 8 枚成就',         secret: false },
];
const ICONS = { scroll:'📜', hat:'🎓', sword:'⚔️', eye:'👁', egg:'🥚', letter:'✉️', heart:'💜', book:'📖' };
(function () {
  const Achievements = {
    unlocked: [],
    init() {
      this.unlocked = Store.get('achievements', []);
      if (!this.unlocked.includes('contract')) this.unlock('contract', true);  // 到访即得（静默）
      document.getElementById('btn-codex').addEventListener('click', () => this.openCodex());
      document.getElementById('codex-close').addEventListener('click', () => this.closeCodex());
      Bus.on('ach:unlock', id => this.unlock(id));
    },
    unlock(id, silent) {
      if (this.unlocked.includes(id)) return;
      this.unlocked.push(id); Store.set('achievements', this.unlocked);
      Bus.emit('ach:unlocked', id);
      if (!silent) this.toast(id);
      if (this.unlocked.length >= ACHIEVEMENTS_DATA.length - 1) this.unlock('scholar', true);   // 除 scholar 外共 7 枚，集齐即解锁博物学家
    },
    toast(id) {   // 右上角滑入 3s：图标+名称+描述，金色描边
      const item = ACHIEVEMENTS_DATA.find(a => a.id === id); if (!item) return;
      const t = document.createElement('div'); t.className = 'ach-toast';
      t.innerHTML = `<span class="ach-icon">${ICONS[item.icon]}</span>
        <div><b>成就解锁：${item.name}</b><p>${item.desc}</p></div>`;
      document.getElementById('toast-root').appendChild(t);
      setTimeout(() => { t.classList.add('out');
        setTimeout(() => t.remove(), 400); }, 3000);
    },
    openCodex() {   // 图鉴：4×2 网格；未解锁显示？？？+暗示文案
      const grid = document.getElementById('codex-grid'); grid.innerHTML = '';
      ACHIEVEMENTS_DATA.forEach(a => {
        const got = this.unlocked.includes(a.id);
        const card = document.createElement('div');
        card.className = 'codex-card' + (got ? ' got' : ' locked');
        card.innerHTML = got
          ? `<span class="ach-icon">${ICONS[a.icon]}</span><b>${a.name}</b><p>${a.desc}</p>`
          : `<span class="ach-icon">❓</span><b>？？？</b><p>还有 ${ACHIEVEMENTS_DATA.length - this.unlocked.length} 个彩蛋等待发现</p>`;
        grid.appendChild(card);
      });
      document.getElementById('codex-overlay').hidden = false;
    },
    closeCodex() { document.getElementById('codex-overlay').hidden = true; },
    unlockedCount() { return this.unlocked.length; }
  };
  window.Achievements = Achievements;
})();
```

- [ ] **Step 2: css/components.css 追加** — `.ach-toast`（fixed 右上、`--panel` 底、`--gold` 左边框 3px、滑入动画 `toast-in`、`.out` 淡出）；`#codex-overlay` 全屏遮罩 + `.codex-card`（`.got` 金色微光 / `.locked` 半透明+`filter: grayscale(.6)`）；响应式：<640px 网格 2 列。

- [ ] **Step 3: 验证**

```bash
node --check js/achievements.js && echo SYNTAX_OK
msedge --headless=new --disable-gpu --user-data-dir="C:/Users/zhou2/AppData/Local/Temp/edge-headless-ar" \
  --dump-dom "file:///D:/AI/adventurer-resume/index.html" > /tmp/dom.html 2>/dev/null
grep -c 'ach:unlock' /tmp/dom.html   # 预期 0（dom 里不含源码，改用下行）
node -e "const s=require('fs').readFileSync('js/achievements.js','utf8');console.log(s.includes('scholar')&&s.includes('openCodex')?'DATA_OK':'BAD')"
```
- [ ] **Step 4: 人工抽查**：进站（契约者静默获得，无 toast）；页脚「彩蛋图鉴」→ 弹层显示 8 格、7 个？？？；控制台 `Achievements.unlock('hunter')` → toast 弹出 + 图鉴第 5 格点亮。
- [ ] **Step 5: Commit** `git add -A && git commit -m "feat: 成就引擎、解锁 toast 与彩蛋图鉴"`

---

### Task 8: 新手引导 Tour

**Files:**
- Create: `js/tour.js`；Modify: `css/components.css`（遮罩/聚光样式）、`js/main.js`（`startApp()` 末尾追加 `Tour.init()`）、`index.html`（追加 script；body 内追加 `<div id="tour-mask" hidden></div>`）

**Interfaces:**
- Consumes: `Store`、`Bus`、`Guide`（say）、`DIALOGUES`
- Produces: `window.Tour.init()`（首访且未完成时自动开始，在 Guide intro 台词播完 2s 后）、`Tour.start()`、`Tour.skip()`
- 广播：`Bus.emit('affection', 3)`（每步）、`Bus.emit('ach:unlock', 'graduate')`（完成）、结局评语按 seen_sections 判定

- [ ] **Step 1: 写 js/tour.js（完整核心）**

```js
/* tour.js — 新手引导：遮罩+聚光灯依次高亮 profile→skills→quests→guild。
 * 首访（!ar_tour_done）自动开始；可跳过；完成发「毕业学员」并按浏览路径给结局评语。
 * 依赖: store.js, main.js(Bus), guide.js, dialogues.js
 * 对外: window.Tour = { init, start, skip } */
(function () {
  const STEPS = [
    { id: 'profile', scene: 'tour_profile' }, { id: 'skills', scene: 'tour_skills' },
    { id: 'quests', scene: 'tour_quests' }, { id: 'guild', scene: 'tour_guild' }
  ];
  let mask, spot, step = 0, running = false, dismissFn = null;
  function position() {   // 聚光框跟随目标区块，滚动/缩放时重算
    const el = document.getElementById(STEPS[step].id);
    const r = el.getBoundingClientRect();
    spot.style.cssText = `left:${r.left - 12}px;top:${r.top - 12}px;width:${r.width + 24}px;height:${r.height + 24}px;`;
    spot.innerHTML = '';  // box-shadow 挖洞 + 步骤文案区
    spot.appendChild(document.createElement('div')).className = 'tour-note';
    spot.querySelector('.tour-note').textContent = '伊蕾娜正在带路…';
  }
  const Tour = {
    init() {
      mask = document.getElementById('tour-mask');
      spot = document.getElementById('tour-spot');
      // index.html 契约：mask 内含 <button id="tour-next">下一步</button> <button id="tour-skip">跳过</button>
      document.getElementById('tour-next').addEventListener('click', () => this.next());
      document.getElementById('tour-skip').addEventListener('click', () => this.skip());
      addEventListener('resize', () => running && position());
      addEventListener('scroll', () => running && position(), { passive: true });
      if (!Store.get('tour_done')) setTimeout(() => this.start(), 2500);   // 等 intro 台词
    },
    start() {
      if (Store.get('tour_done')) return; step = 0; running = true; mask.hidden = false;
      document.getElementById(STEPS[0].id).scrollIntoView({ behavior: 'smooth', block: 'start' });
      position(); Guide.say(STEPS[0].scene); Bus.emit('affection', 3);
    },
    next() {
      step++; if (step >= STEPS.length) return this.finish();
      document.getElementById(STEPS[step].id).scrollIntoView({ behavior: 'smooth', block: 'start' });
      position(); Guide.say(STEPS[step].scene); Bus.emit('affection', 3);
    },
    finish() {   // 结局评语：看过 quests+guild→伯乐型；只含 skills→修炼狂；否则旅行者
      running = false; mask.hidden = true; Store.set('tour_done', true);
      const seen = Store.get('seen_sections', []);
      const ending = seen.includes('quests') && seen.includes('guild') ? 'ending_1'
        : seen.includes('skills') && !seen.includes('quests') ? 'ending_2' : 'ending_3';
      Guide.say('tour_done'); setTimeout(() => Guide.say(ending), 3500);
      Bus.emit('ach:unlock', 'graduate');
    },
    skip() { running = false; mask.hidden = true; Store.set('tour_done', true);
      Guide.say('tour_skip'); Bus.emit('ach:unlock', 'graduate'); }
  };
  window.Tour = Tour;
})();
```

- [ ] **Step 2: index.html 追加 tour-mask 契约 DOM** — `<div id="tour-mask" hidden><div id="tour-spot"></div><button id="tour-next">下一步</button><button id="tour-skip">跳过导览</button></div>`；css：`#tour-mask` fixed 全屏 `background:rgba(5,8,18,.85);z-index:80`；`#tour-spot` absolute 圆角 14px，`box-shadow: 0 0 0 9999px rgba(5,8,18,.85)` 挖洞，边框 `2px solid var(--gold)` + `--glow-gold`，`transition: all .35s ease`；`#tour-next/#tour-skip` fixed 底部居中/右下角，幽灵按钮风格。

- [ ] **Step 3: 验证**

```bash
node --check js/tour.js && echo SYNTAX_OK
msedge --headless=new --disable-gpu --user-data-dir="C:/Users/zhou2/AppData/Local/Temp/edge-headless-ar" \
  --dump-dom "file:///D:/AI/adventurer-resume/index.html" > /tmp/dom.html 2>/dev/null
grep -c 'id="tour-mask"' /tmp/dom.html    # 预期 1
grep -c 'id="tour-next"' /tmp/dom.html    # 预期 1
```
- [ ] **Step 4: 人工抽查**：清 localStorage → 刷新 → 开屏契约后 2.5s 自动高亮「冒险者档案」+ 伊蕾娜台词；下一步×3 → 完成 → 结局评语 +「毕业学员」toast；中途点「跳过导览」→ 立即结束 + 成就照发。
- [ ] **Step 5: Commit** `git add -A && git commit -m "feat: 新手引导聚光 tour 与多结局评语"`

---

### Task 9: 技能树（修炼场）

**Files:**
- Create: `js/skills.js`；Modify: `css/components.css`（技能树样式）、`js/main.js`（`startApp()` 追加 `Skills.render()`）、`index.html`（追加 script）

**Interfaces:**
- Consumes: `CONTENT.skills`、`Store`、`Bus`、`Guide`
- Produces: `window.Skills.render()`；节点查看事件：首次点击 `Bus.emit('affection', 1)` + `Guide.say('skill_view')`（仅首次全局）；全部节点查看过 → `Bus.emit('ach:unlock', 'trainer')`

- [ ] **Step 1: 写 js/skills.js（完整核心）**

```js
/* skills.js — 技能树渲染：三分支树状（CSS 竖线连接）、进入视口逐个点亮、点击查看说明。
 * 三档: legend(金)/advanced(紫)/basic(青)。移动端(<640)或简洁模式降级为纵向列表。
 * 依赖: store.js, main.js(Bus), data/content.js, guide.js
 * 对外: window.Skills = { render } */
(function () {
  const TIER = { legend: '传说', advanced: '进阶', basic: '入门' };
  const viewed = new Set(Store.get('skill_viewed', []));   // 复用 ar_ 前缀键 skill_viewed
  const Skills = {
    render() {
      const root = document.getElementById('skill-tree'); root.innerHTML = '';
      const simple = Store.get('simple_mode', innerWidth < 640);
      root.className = simple ? 'skill-list' : 'skill-tree';
      const all = [];
      CONTENT.skills.branches.forEach((b, bi) => {
        const col = document.createElement('div'); col.className = 'branch';
        col.innerHTML = `<h3>${b.name}</h3><p class="branch-sub">${b.sub}</p>`;
        b.nodes.forEach((n, ni) => {
          const node = document.createElement('button');
          node.className = 'skill-node tier-' + n.tier;
          node.innerHTML = `<span class="dot"></span><span class="skill-name">${n.name}</span>`;
          node.dataset.id = b.name + ':' + n.name;
          node.dataset.desc = n.desc;   // CSS ::after{content:attr(data-desc)} 气泡用
          node.addEventListener('click', () => {
            if (!viewed.has(node.dataset.id)) {
              viewed.add(node.dataset.id); Store.set('skill_viewed', [...viewed]);
              Bus.emit('affection', 1); Guide.say('skill_view');
              if (viewed.size >= all.length) Bus.emit('ach:unlock', 'trainer');
            }
            node.classList.toggle('open');   // 展开说明气泡
            node.title = `${TIER[n.tier]} · ${n.desc}`;  // 基础 tooltip；另配 .open 内联说明
          });
          col.appendChild(node); all.push(node);
        });
        root.appendChild(col);
      });
      // 进入视口逐个点亮（stagger 80ms）
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('lit'); io.unobserve(e.target); }
      }), { threshold: .5 });
      all.forEach((n, i) => { n.style.transitionDelay = (i % 6) * 80 + 'ms'; io.observe(n); });
    }
  };
  window.Skills = Skills;
})();
```

- [ ] **Step 2: css/components.css 追加** — `.skill-tree` 三分列 `display:grid;grid-template-columns:repeat(3,1fr)`（<1024px 改 1 列横排树、<640px 转 `.skill-list` 纵向卡片）；`.skill-node` 节点：`.dot` 圆点 14px + `--glow-*` 按档位（`.tier-legend` 金 `#f5c76a`、`.tier-advanced` 紫 `#8b5cf6`、`.tier-basic` 青 `#38bdf8`）；未 `.lit` 前 `opacity:0;translateY(8px)`，`.lit` 后过渡显现；`.branch` 内节点由竖线连接（`.branch::before` 2px 渐变线，节点左侧圆点落线上）；`.skill-node.open` 展开说明（`::after` 气泡显示 desc——用 CSS content 从 `data-desc` 属性取：节点构建时设 `node.dataset.desc = n.desc`，`::after{content:attr(data-desc)}`）。

- [ ] **Step 3: 验证**

```bash
node --check js/skills.js && echo SYNTAX_OK
msedge --headless=new --disable-gpu --user-data-dir="C:/Users/zhou2/AppData/Local/Temp/edge-headless-ar" \
  --dump-dom "file:///D:/AI/adventurer-resume/index.html" > /tmp/dom.html 2>/dev/null
grep -c 'skill-node' /tmp/dom.html        # 预期 14（节点总数）
grep -c 'tier-legend' /tmp/dom.html       # 预期 2
```
- [ ] **Step 4: 人工抽查**：滚动到修炼场 → 节点依次点亮；金/紫/青三档区分明显；点击节点 → 说明气泡 + 首点好感 +1；14 个点完 → 「修炼场常客」toast；<640px → 纵向列表。
- [ ] **Step 5: Commit** `git add -A && git commit -m "feat: 游戏化技能树渲染与点亮动画"`

---

### Task 10: 任务日志（项目经历）

**Files:**
- Create: `js/quests.js`；Modify: `css/components.css`（任务卡样式）、`js/main.js`（`startApp()` 追加 `Quests.render()`）、`index.html`（追加 script）

**Interfaces:**
- Consumes: `CONTENT.quests`、`Store`、`Bus`、`Guide`
- Produces: `window.Quests.render()`；首次展开某任务卡 → `Guide.say('project_' + tag)`（无 tag 匹配则 `project_generic`——用 `project_web` 兜底）+ `Bus.emit('affection', 2)`；全部展开 → `Bus.emit('ach:unlock', 'observer')`

- [ ] **Step 1: 写 js/quests.js（完整核心）**

```js
/* quests.js — 任务日志渲染：任务卡（难度徽章/委托人/技术栈/展开详情）。
 * 首次展开触发向导点评 + 好感 +2；全部展开解锁「任务观察员」。
 * 依赖: store.js, main.js(Bus), data/content.js, guide.js
 * 对外: window.Quests = { render } */
(function () {
  const opened = new Set(Store.get('quest_opened', []));   // ar_ 前缀键 quest_opened
  const Quests = {
    render() {
      const list = document.getElementById('quest-list'); list.innerHTML = '';
      CONTENT.quests.forEach((q, i) => {
        const card = document.createElement('article'); card.className = 'quest-card';
        card.innerHTML = `
          <div class="quest-head">
            <span class="quest-diff diff-${q.difficulty.toLowerCase()}">${q.difficulty}</span>
            <h3>${q.name}</h3><span class="quest-status">${q.status}</span>
          </div>
          <p class="quest-client">${q.client}</p>
          <p class="quest-summary">${q.summary}</p>
          <div class="quest-tags">${q.stacks.map(s => `<span class="chip">${s}</span>`).join('')}</div>
          <div class="quest-detail" hidden><p>${q.reward}</p></div>`;
        card.addEventListener('click', () => {
          const detail = card.querySelector('.quest-detail');
          detail.hidden = !detail.hidden;
          if (!opened.has(q.id)) {
            opened.add(q.id); Store.set('quest_opened', [...opened]);
            const scene = 'project_' + (DIALOGUES['project_' + q.tags[0]] ? q.tags[0] : 'web');
            Guide.say(scene); Bus.emit('affection', 2);
            if (opened.size >= CONTENT.quests.length) Bus.emit('ach:unlock', 'observer');
          }
        });
        list.appendChild(card);
      });
    }
  };
  window.Quests = Quests;
})();
```

- [ ] **Step 2: css/components.css 追加** — `.quest-card`（`--panel` 底、左边框 3px 按难度：`.diff-a` 金 / `.diff-b` 紫 / `.diff-s` 青；hover 上浮+紫光）；`.chip` 圆角小徽章（`--panel-2` 底 `--cyan` 字）；`.quest-detail` 展开区过渡（max-height 动画）；`.quest-status` 进行中=金色闪烁小圆点。

- [ ] **Step 3: 验证**

```bash
node --check js/quests.js && echo SYNTAX_OK
msedge --headless=new --disable-gpu --user-data-dir="C:/Users/zhou2/AppData/Local/Temp/edge-headless-ar" \
  --dump-dom "file:///D:/AI/adventurer-resume/index.html" > /tmp/dom.html 2>/dev/null
grep -c 'quest-card' /tmp/dom.html        # 预期 3
grep -c '像素大陆的创世纪' /tmp/dom.html   # 预期 1
```
- [ ] **Step 4: 人工抽查**：3 张任务卡渲染正确；点「异世界门户搭建」→ 伊蕾娜第四面墙台词；3 张全展开 → 「任务观察员」toast。
- [ ] **Step 5: Commit** `git add -A && git commit -m "feat: 任务日志任务卡与向导点评"`

---

### Task 11: 联系表单 + 信鸽动画

**Files:**
- Create: `js/form.js`；Modify: `css/components.css`（表单/信鸽样式）、`js/main.js`（`startApp()` 追加 `Form.init()`）、`index.html`（追加 script）

**Interfaces:**
- Consumes: `Bus`、`Guide`、`Particles`
- Produces: `window.Form.init()`；提交成功 → `Bus.emit('form-submit')` + `Bus.emit('affection', 5)` + `Bus.emit('ach:unlock', 'entrust')` + `Particles.burst()` + 信鸽动画

- [ ] **Step 1: 写 js/form.js（完整）**

```js
/* form.js — 公会登记处表单：静态演示交互（不真实发送，README 说明可接 Formspree）。
 * 校验失败抖动；成功 → 信鸽飞过 + 金色粒子 + 向导庆祝 + 成就/好感。
 * 依赖: main.js(Bus), guide.js, particles.js
 * 对外: window.Form = { init } */
(function () {
  const Form = {
    init() {
      const form = document.getElementById('contact-form');
      form.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const name = form.elements.name.value.trim();
        const msg = form.elements.msg.value.trim();
        if (!name || !msg) {           // 校验失败：抖动 + 红边
          form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
          return;
        }
        const dove = document.getElementById('dove');
        dove.hidden = false; dove.classList.remove('fly'); void dove.offsetWidth;
        dove.classList.add('fly');     // 信鸽从屏幕左下飞过（1.5s 动画 dove-fly）
        setTimeout(() => { dove.classList.remove('fly'); dove.hidden = true; }, 1600);
        Particles.burst(innerWidth - 80, 80, 30);
        Bus.emit('form-submit'); Bus.emit('affection', 5);
        Bus.emit('ach:unlock', 'entrust');
        form.reset();
      });
    }
  };
  window.Form = Form;
})();
```

- [ ] **Step 2: css 追加** — `.shake` 动画（引用 animations.css 的 shake 关键帧）；`#dove` fixed 左下 64px 字号，`.fly{animation:dove-fly 1.5s ease-out forwards}`（关键帧：translate 从左下到右上 + 轻微上下扇动 scaleY）；表单控件样式（`--panel-2` 底、聚焦紫光边框）。

- [ ] **Step 3: 验证**

```bash
node --check js/form.js && echo SYNTAX_OK
```
- [ ] **Step 4: 人工抽查**：空表单提交 → 抖动不发送；填好提交 → 信鸽飞过+金粒子+伊蕾娜庆祝台词+「委托达成」toast+好感 +5。
- [ ] **Step 5: Commit** `git add -A && git commit -m "feat: 联系表单校验、信鸽动画与提交庆祝"`

---

### Task 12: 音效（WebAudio 合成）

**Files:**
- Create: `js/audio.js`；Modify: `js/main.js`（`startApp()` 追加 `AudioFX.init()`）、`index.html`（追加 script）

**Interfaces:**
- Consumes: `Store`、`Bus`
- Produces: `window.AudioFX = { init, play(name), setEnabled(on), enabled }`；`play('click'|'talk'|'achievement')`；默认静音，`#btn-audio` 切换并持久化 `ar_audio`

- [ ] **Step 1: 写 js/audio.js（完整）**

```js
/* audio.js — WebAudio 合成音效（零音频文件）：click 短促 UI 音 / talk 语气「叮」 / achievement 上行琶音。
 * 默认静音（浏览器 autoplay 政策 + 用户偏好），#btn-audio 开启/关闭，持久化 ar_audio。
 * 依赖: store.js；对外: window.AudioFX = { init, play, setEnabled, enabled } */
(function () {
  let ctx = null, enabled = false;
  function ensure() { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); }
  function tone(freq, dur, type = 'sine', gain = .08, when = 0) {
    const t = ctx.currentTime + when, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
  }
  const AudioFX = {
    enabled: false,
    init() {
      this.enabled = Store.get('audio', false);
      this.syncBtn();
      document.getElementById('btn-audio').addEventListener('click', () => this.setEnabled(!this.enabled));
      Bus.on('guide-state', () => this.play('talk'));          // 向导说话语气音
      Bus.on('ach:unlocked', () => this.play('achievement'));  // 成就解锁
    },
    syncBtn() { document.getElementById('btn-audio').textContent = this.enabled ? '🔊' : '🔇'; },
    setEnabled(on) { this.enabled = on; Store.set('audio', on); this.syncBtn(); if (on) { ensure(); this.play('click'); } },
    play(name) {
      if (!this.enabled) return;
      ensure();
      if (name === 'click') tone(660, .06, 'square', .05);
      if (name === 'talk') { tone(880, .09, 'sine', .06); tone(1320, .12, 'sine', .05, .08); }
      if (name === 'achievement') [523, 659, 784, 1047].forEach((f, i) => tone(f, .18, 'triangle', .07, i * .09));
    }
  };
  window.AudioFX = AudioFX;
})();
```

- [ ] **Step 2: 接线** — guide.js 状态切换处补 `Bus.emit('guide-state', state)`（Task 6 已定义广播，若未实现则本任务补上）；main.js 顺序：AudioFX 在 Guide 之前 init（先订阅后广播）。

- [ ] **Step 3: 验证**

```bash
node --check js/audio.js && echo SYNTAX_OK
```
- [ ] **Step 4: 人工抽查**：默认 🔇；点开 🔊 有 click 音；向导说话有「叮」；`Achievements.unlock('observer')` 有琶音；刷新后状态保持。
- [ ] **Step 5: Commit** `git add -A && git commit -m "feat: WebAudio 合成音效与开关"`

---

### Task 13: 404 迷路页 + 隐藏彩蛋页 + Konami

**Files:**
- Create: `404.html`, `secret.html`, `js/eastereggs.js`；Modify: `js/main.js`（`startApp()` 追加 `EasterEggs.init()`）、`index.html`（追加 script）

**Interfaces:**
- Consumes: `Store`、`Bus`、`Guide`、`DIALOGUES`
- Produces: `window.EasterEggs.init()` — 注册 Konami 序列监听；`secret.html` 加载时自动 `Bus.emit('ach:unlock','hunter')` 等效（独立小脚本直接写 `Store.set` + 展示）

- [ ] **Step 1: 写 js/eastereggs.js（完整）**

```js
/* eastereggs.js — Konami 彩蛋：↑↑↓↓←→←→BA → 金色粒子雨 → 1.5s 后跳转 secret.html
 * 依赖: main.js(Bus)；对外: window.EasterEggs = { init } */
(function () {
  const SEQ = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  const EasterEggs = {
    init() {
      let i = 0;
      addEventListener('keydown', (e) => {
        i = (e.key === SEQ[i]) ? i + 1 : (e.key === SEQ[0] ? 1 : 0);
        if (i === SEQ.length) {
          i = 0;
          for (let k = 0; k < 5; k++) setTimeout(() =>
            Particles.burst(innerWidth * (0.2 + Math.random() * 0.6), innerHeight * (0.2 + Math.random() * 0.4), 24), k * 200);
          setTimeout(() => location.href = 'secret.html', 1500);
        }
      });
    }
  };
  window.EasterEggs = EasterEggs;
})();
```

- [ ] **Step 2: 写 404.html** — 复用 `css/tokens.css` + `css/base.css`（相对路径），自带 `<script>`（defer，文件内联，~40 行）：`document.title='迷路了 · 404'`；居中魔法阵简化版（复用 `.magic-circle` 静态）；随机取 `DIALOGUES.notfound` 一句写入 `#nf-text`；「返回传送阵」按钮 → `location.href='index.html'`；页面加载后 `AudioFX` 不存在则跳过音效（守卫判断）。引入 `js/data/dialogues.js`（相对路径 `js/data/dialogues.js`）+ `js/store.js`。

- [ ] **Step 3: 写 secret.html** — 同 404 复用资源；结构：标题「秘密之地」、伊蕾娜背景故事两段（通用设定文案：「灰之魔女伊蕾娜，来自魔法之国，正在世界各处旅行的魔女。……她为什么会出现在这个网站里？大概是因为，这座网站的主人把'冒险'两个字写进了简历。至于更多故事，请期待本站后续更新。」）、「返回」按钮、页面加载即 `Store.set('secret_found', true)` 并在图鉴解锁逻辑同步（`if (!unlocked.includes('hunter')) unlock('hunter')` —— 直接复用 `js/achievements.js` 的 `Achievements`，页面加载后调 `Achievements.init()` 会因缺 DOM 节点报错 → 改用内联小脚本直接 `Store.get/set achievements` 数组并 toast 展示）。**实现约束**：secret.html 不依赖完整站点 DOM，只引 store.js + dialogues.js + 自己的内联脚本；内联脚本负责：`const got = Store.get('achievements', []); if (!got.includes('hunter')) { got.push('hunter'); Store.set('achievements', got); }` + 页面中央显示一句 `DIALOGUES.secret` 随机台词 + 已解锁徽章样式。

- [ ] **Step 4: 验证**

```bash
node --check js/eastereggs.js && echo SYNTAX_OK
msedge --headless=new --disable-gpu --user-data-dir="C:/Users/zhou2/AppData/Local/Temp/edge-headless-ar" \
  --dump-dom "file:///D:/AI/adventurer-resume/404.html" > /tmp/dom404.html 2>/dev/null
grep -c '返回传送阵' /tmp/dom404.html      # 预期 1
msedge --headless=new --disable-gpu --user-data-dir="C:/Users/zhou2/AppData/Local/Temp/edge-headless-ar" \
  --dump-dom "file:///D:/AI/adventurer-resume/secret.html" > /tmp/domsec.html 2>/dev/null
grep -c '秘密之地' /tmp/domsec.html        # 预期 1
```
- [ ] **Step 5: 人工抽查**：主页敲 Konami → 粒子雨 → 跳 secret；直接访问 404.html → 随机台词+返回按钮；secret.html → 解锁徽章提示 + localStorage `ar_achievements` 含 hunter；回主页图鉴第 5 格已点亮。
- [ ] **Step 6: Commit** `git add -A && git commit -m "feat: 404 迷路页、隐藏彩蛋页与 Konami 入口"`

---

### Task 14: 简洁模式开关 + README + 全站验收

**Files:**
- Create: `README.md`；Modify: `js/main.js`（`#btn-simple` 绑定：`const v = Store.toggle('simple_mode', innerWidth < 640); Bus.emit('simple-mode', v);` 按钮文案「简洁模式 ✓/简洁模式」）、`index.html`（图片 `loading="lazy"`、`decoding="async"`）、`css/base.css`（`@media (prefers-reduced-motion: reduce){*{animation:none!important;transition:none!important}}`）

**Interfaces:**
- Consumes: 全部模块；Produce: README

- [ ] **Step 1: 简洁模式开关接线** — 见上 Modify 说明；`#btn-simple` 初始化时按当前值同步文案；确认 `Particles` 与 `Skills` 已订阅 `simple-mode`（Skills 需在切换时重渲染：`Bus.on('simple-mode', () => Skills.render())` 在本任务补进 skills.js）。
- [ ] **Step 2: 写 README.md** — 六节：①项目简介+世界观；②本地打开方式（双击 index.html，或 `npx serve` 均可，无依赖）；③内容修改指南（content.js 字段对照表——姓名/联系方式/技能树节点/任务卡/特质/自我评价；改完刷新即生效）；④图片替换指南（avatar.svg 换成个人照片：放 `assets/img/` 并改 content.js `avatar` 路径；elaina.svg 替换立绘；版权提示：不要使用未授权动漫截图）；⑤隐私提示（手机号公开风险，如介意可删除 contact.phone 并在 guild 区域隐藏）；⑥部署指南（GitHub Pages 五步：建仓库→push→Settings→Pages→发布，附 gh CLI 命令）；⑦技术栈与结构说明（零依赖、模块清单表）；⑧致谢（伊蕾娜角色来自《魔女之旅》，仅供学习交流）。
- [ ] **Step 3: 全站验收清单（全部跑一遍，任何一项失败即修复）**

```bash
# A. 语法全查
for f in js/*.js js/data/*.js; do node --check "$f" || echo "FAIL: $f"; done; echo ALL_SYNTAX_OK
# B. 三页冒烟
for p in index.html 404.html secret.html; do
  msedge --headless=new --disable-gpu --user-data-dir="C:/Users/zhou2/AppData/Local/Temp/edge-headless-ar" \
    --dump-dom "file:///D:/AI/adventurer-resume/$p" > /tmp/d.html 2>/dev/null
  echo "$p: $(grep -c 'class="' /tmp/d.html) 处样式节点"; done
# C. 契约 id 完整性（对照 Task 1 清单逐个 grep）
for id in splash-enter splash-skip particles topnav nav-burger nav-links hero attr-bars profile skills skill-tree quests quest-list tavern trait-list guild contact-form btn-codex btn-theme btn-audio btn-simple btn-guide guide guide-avatar guide-bubble guide-minimize guide-close codex-overlay codex-grid codex-close toast-root dove tour-mask tour-next tour-skip; do
  grep -q "id=\"$id\"" index.html || echo "MISSING: $id"; done; echo ID_CHECK_DONE
# D. 首访流程（临时目录起服务，Edge 截图存档给用户抽查）
#    （执行者用 --screenshot 输出 1440x900 与 375x667 两张截图到 /tmp/ 供核对布局）
msedge --headless=new --disable-gpu --user-data-dir="C:/Users/zhou2/AppData/Local/Temp/edge-headless-ar" \
  --screenshot=/tmp/desktop.png --window-size=1440,900 "file:///D:/AI/adventurer-resume/index.html"
msedge --headless=new --disable-gpu --user-data-dir="C:/Users/zhou2/AppData/Local/Temp/edge-headless-ar" \
  --screenshot=/tmp/mobile.png --window-size=375,667 "file:///D:/AI/adventurer-resume/index.html"
```
- [ ] **Step 4: 人工终检（执行者 Read 两张截图核对，然后请用户在真实浏览器验收）** — 检查项：开屏可跳过、向导气泡正常、技能树 14 节点、任务卡 3 张、图鉴 8 格、双主题切换、移动端无横向滚动、控制台零报错。请用户过一遍后，此任务才算完成。
- [ ] **Step 5: Commit** `git add -A && git commit -m "feat: 简洁模式、README 与全站验收修复"`

---

### Task 15: 部署 GitHub Pages

**Files:** 无代码改动（可能新增 `.nojekyll` 空文件）

- [ ] **Step 1: 提醒用户开启代理**（user-rules 要求：涉及 GitHub 网络前必须先提醒并等确认；若 gh 未登录，需用户浏览器授权一次）
- [ ] **Step 2: 检查 gh** — `gh auth status`；未安装/未登录则引导：`winget install GitHub.cli` → `gh auth login`（浏览器授权，用户参与）或给出网页版手动操作清单
- [ ] **Step 3: 建仓库并推送** — `gh repo create <owner>/adventurer-resume --public --source d:/AI/adventurer-resume --push`（Pages 免费版要求 public；README 已含隐私提示，用户已知情）；补 `touch .nojekyll && git add .nojekyll && git commit && git push`
- [ ] **Step 4: 开启 Pages** — `gh api repos/<owner>/adventurer-resume/pages -X POST -f source[branch]=main -f source[path]=/`（或引导网页 Settings→Pages 两键开启）
- [ ] **Step 5: 验证与交付** — 等 1-2 分钟构建，`curl -I https://<owner>.github.io/adventurer-resume/` 返回 200；把访问网址、本地压缩包路径（`zip -r adventurer-resume.zip d:/AI/adventurer-resume` 不含 .git 与 docs）交付用户
- [ ] **Step 6: Commit/交付** — 部署完成即作业交付：报告网址 + 压缩包位置 + 提交清单建议

---

## Self-Review 记录（写作时执行）

- **Spec 覆盖**：spec §3 信息架构→T1/T3；§4 视觉→T1/T3/T4；§5 向导→T6/T8；§6 技能树→T9；§7 任务日志→T10；§8 成就→T7；§9 404/隐藏页→T13；§10 音效→T12；§11 性能响应式→T3/T5/T14；§12 文件组织→T1-T14 全覆盖；§13 部署→T15；§2 内容→T2 完整落库。无缺口。
- **类型一致性**：`Guide.say/addAffection/minimize/close/wake/state`、`Bus.emit('affection'|'ach:unlock'|'theme'|'simple-mode'|'form-submit'|'guide-state')`、`Store.get/set/toggle`、`Particles.init/enable/burst`、`Achievements.init/unlock/openCodex` 在各任务间一致（已核对 T5-T12 调用点）。
- **已知偏差声明**：spec 中「好感度 +3 每步」与「满级解锁壁纸下载提示」的实现为台词提示（`affection_max`），壁纸文件本身按 spec §16 风险控制仅以 README 说明留待 v2；若用户要求可补 SVG 生成下载。

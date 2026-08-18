/* main.js — 入口：全局事件总线、导航交互、板块浏览记录、静态内容渲染与模块编排
 * 依赖: store.js、data/(content.js CONTENT + dialogues.js DIALOGUES)、theme.js、splash.js、particles.js、
 *       guide.js、achievements.js、skills.js、quests.js、tour.js、form.js、audio.js、eastereggs.js
 * 对外: window.Bus；各模块 init 编排见 startApp()（注释含顺序理由） */
window.Bus = { handlers: {}, on(e, f) { (this.handlers[e] = this.handlers[e] || []).push(f); },
  emit(e, d) { (this.handlers[e] || []).forEach(f => f(d)); } };

/* —— 特质卡片内联 SVG 简笔图标（心/靴/齿轮；紫金色由 components.css 描边）—— */
const TRAIT_ICONS = {
  heart: '<path d="M12 21C7 16.4 2.5 12.8 2.5 8.7 2.5 5.9 4.6 4 7.2 4 9.1 4 10.8 4.9 12 6.5 13.2 4.9 14.9 4 16.8 4 19.4 4 21.5 5.9 21.5 8.7 21.5 12.8 17 16.4 12 21Z"/>' +
    '<path class="gold" d="M15.6 4.6l1.1 1.7 1.7 1.1-1.7 1.1-1.1 1.7-1.1-1.7-1.7-1.1 1.7-1.1Z"/>',
  boot: '<path d="M4.5 20.5C2 18 3 15 5.5 12.8 7 11.4 8.5 11 10.5 11H11V6h4v5h2C20 11.3 20.5 13.5 20.5 16v4.5"/>' +
    '<path class="gold" d="M4.5 20.5h16M11.5 7.5h3M11.5 9.5h3"/>',
  gear: '<circle cx="12" cy="12" r="4.2"/>' +
    '<g class="gold"><path d="M12 6.4V4.5M12 17.6v1.9M6.4 12H4.5M17.6 12h1.9M8 8 6.7 6.7M16 16l1.3 1.3M16 8l1.3-1.3M8 16 6.7 17.3"/></g>'
};

/* —— 静态内容渲染：从 CONTENT 填充 hero/档案/酒馆/登记处 —— */
function renderStatic() {
  const C = window.CONTENT;
  if (!C) return;                     // 数据层缺失时静默跳过
  const $ = (id) => document.getElementById(id);

  // hero：姓名/称号/MBTI/座右铭 + 头像
  document.querySelector('#hero .name').textContent = C.name;
  document.querySelector('#hero .title').textContent = C.title;
  document.querySelector('#hero .mbti').textContent = C.mbti;
  document.querySelector('#hero .motto').textContent = C.motto;
  $('hero-avatar').src = C.avatar;

  // 六维属性条：label + 渐变进度条（宽度 = value%）
  $('attr-bars').innerHTML = C.attributes.map(a =>
    '<div class="attr-bar">' +
      '<div class="attr-head"><span class="attr-name">' + a.label + '</span><span class="attr-value">' + a.value + '</span></div>' +
      '<div class="attr-track"><div class="attr-fill" style="width:' + a.value + '%"></div></div>' +
      '<p class="attr-desc">' + a.desc + '</p>' +
    '</div>').join('');

  // 冒险者档案：自我介绍 / 教育背景 / 自我评价
  $('profile').insertAdjacentHTML('beforeend',
    '<h3>自我介绍</h3><p>' + C.profile.intro + '</p>' +
    '<h3>教育背景</h3><p>' + C.profile.edu.period + ' · ' + C.profile.edu.school + '</p><p>' + C.profile.edu.desc + '</p>' +
    '<h3>自我评价</h3><p>' + C.profile.selfEval + '</p>');

  // 公会酒馆：三张特质卡片（内联 SVG 简笔图标）
  $('trait-list').innerHTML = C.traits.map(t =>
    '<div class="trait-card"><svg viewBox="0 0 24 24" aria-hidden="true">' +
      (TRAIT_ICONS[t.icon] || '') + '</svg>' +
      '<h3>' + t.name + '</h3><p>' + t.desc + '</p></div>').join('');

  // 公会登记处：邮箱(mailto) + 手机号（字段缺失时整行不渲染，不显示 undefined）+ 委托文案
  $('contact-info').innerHTML =
    '<p class="contact-line"><span class="contact-label">📮 邮箱</span><a href="mailto:' + C.contact.email + '">' + C.contact.email + '</a></p>' +
    (C.contact.phone ? '<p class="contact-line"><span class="contact-label">📞 手机</span><span>' + C.contact.phone + '</span></p>' : '') +
    '<p class="contact-note">' + C.contact.note + '</p>';
}

/* —— 应用启动编排：静态渲染最先，随后各模块 init（入口经开屏 Splash.init 放行）—— */
function startApp() {
  renderStatic();
  Theme.init();
  Particles.init();              // 星空粒子 + 鼠标拖尾（桌面/非简洁/无 reduced-motion 时启用）
  AudioFX.init();                // 合成音效（T12）：订阅 guide-state/ach:unlocked；须在 Guide/Achievements 之前（先订阅后广播）
  Guide.init();                  // 向导伊蕾娜（T6）：状态机/台词/好感度；在 Theme 之后（订阅 theme 事件，顺序无关但稳妥放后）
  Achievements.init();           // 成就引擎（T7）：契约者静默入库 + 图鉴/toast 事件绑定；在 Guide 之后（依赖 store/Bus 就绪）
  Skills.render();               // 技能树（T9）：在 Guide/Achievements 之后（节点点击依赖 store/Bus/Guide 就绪），在 Tour 之前（导览聚焦技能区时节点已就位）
  Quests.render();               // 任务日志（T10）：在 Skills 之后（任务卡依赖 store/Bus/Guide/CONTENT 就绪），在 Tour 之前（导览聚焦任务区时卡片已就位）
  Tour.init();                   // 新手引导（T8）：首访 2.5s 后聚光导览；在 Guide/Achievements 之后（依赖 store/Bus/Guide 就绪）
  Form.init();                   // 登记表单（T11）：校验/信鸽/粒子/事件广播；放最后（仅订阅表单 submit，无后续依赖）
  EasterEggs.init();             // Konami 彩蛋（T13）：↑↑↓↓←→←→BA → 粒子雨 → 跳转 secret.html；须在 Particles.init 之后
}

document.addEventListener('DOMContentLoaded', () => {
  const burger = document.getElementById('nav-burger');
  const links = document.getElementById('nav-links');
  burger.addEventListener('click', () => links.classList.toggle('open'));
  links.addEventListener('click', (ev) => { if (ev.target.tagName === 'A') links.classList.remove('open'); });
  // 简洁模式开关：切换并广播，按钮文案按当前值同步（Particles/Skills 各自订阅响应）
  const btnSimple = document.getElementById('btn-simple');
  const syncSimpleBtn = (v) => { btnSimple.textContent = v ? '简洁模式 ✓' : '简洁模式'; };
  syncSimpleBtn(Store.get('simple_mode', innerWidth < 640));
  btnSimple.addEventListener('click', () => {
    const v = Store.toggle('simple_mode', innerWidth < 640);
    Bus.emit('simple-mode', v); syncSimpleBtn(v);
  });
  // 板块浏览记录（结局评语用）：section 进入视口 30% 即记录
  const seenRaw = Store.get('seen_sections', []);   // 先取原始值再判型，localStorage 损坏守卫（脏数据不炸页）
  const seen = new Set(Array.isArray(seenRaw) ? seenRaw : []);
  const observer = new IntersectionObserver((entries) => entries.forEach(en => {
    if (en.isIntersecting) { seen.add(en.target.id); Store.set('seen_sections', [...seen]); }
  }), { threshold: .3 });
  document.querySelectorAll('.section').forEach(sec => observer.observe(sec));

  Splash.init(startApp);               // 开屏（T4）：首访显示传送阵，回访（ar_visited）直接进入
  if (!Store.get('visited')) Store.set('visited', true);   // 首访标记（须在 Splash.init 之后，否则首访也会被当作回访跳过开屏）
});

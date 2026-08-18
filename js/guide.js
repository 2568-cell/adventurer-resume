/* guide.js — 向导伊蕾娜：状态机(full/mini/hidden)、打字机气泡、台词轮换、好感度、待机催促
 * 依赖: store.js, main.js(Bus), dialogues.js
 * 对外: window.Guide = { init, say, addAffection, minimize, close, wake }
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
      // 跨页回流（收尾修复）：secret.html 的「+5 好感度」可能把 affection 推过 85，
      // 本页 addAffection 不会触发 lvup/挚友事件——此处补发挚友成就。startApp 中 Guide.init 先于
      // Achievements.init 订阅 ach:unlock，同步 emit 会被丢弃，故延迟到订阅就绪后（成就幂等，台词错过可接受）。
      if (state.affection >= 85) setTimeout(() => Bus.emit('ach:unlock', 'soulmate'), 0);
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
      state.affection = Math.max(0, Math.min(100, state.affection + n));   // 双向钳位 [0,100]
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
        Bus.emit('ach:unlock', 'hunter'); this.say('secret');
        setTimeout(() => { location.href = 'secret.html'; }, 2000);   // 留 2 秒看台词再跳转（spec §9 入口 2）
      }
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

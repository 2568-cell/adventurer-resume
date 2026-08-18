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
      if (!Array.isArray(this.unlocked)) this.unlocked = [];   // localStorage 损坏守卫：脏数据不进成就栈
      if (!this.unlocked.includes('contract')) this.unlock('contract', true);  // 到访即得（静默）
      // 复评（收尾修复）：secret.html 直写 Store 绕过 unlock()，若 hunter 恰为第 7 枚则回主页后
      // 无 ach:unlock 事件再触发，博物学家会永久锁死——此处加载后按「集齐 7/7」重评一次；unlock 自带 includes 守卫，幂等安全。
      if (this.unlocked.length >= ACHIEVEMENTS_DATA.length - 1) this.unlock('scholar', true);
      document.getElementById('btn-codex').addEventListener('click', () => this.openCodex());
      document.getElementById('codex-close').addEventListener('click', () => this.closeCodex());
      Bus.on('ach:unlock', id => this.unlock(id));
    },
    unlock(id, silent) {
      if (!ACHIEVEMENTS_DATA.some(a => a.id === id)) return;   // 未知成就 id 直接忽略（防脏数据入栈）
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
      // 彩蛋入口（spec §9 入口 3）：hunter 解锁后在图鉴底部显示「前往秘密之地」链接。
      // grid.innerHTML='' 已同步清掉旧入口（重建 grid 时一并重建，不会重复）
      if (this.unlocked.includes('hunter')) {
        const a = document.createElement('a');
        a.className = 'codex-entry';
        a.href = 'secret.html';
        a.textContent = '→ 前往秘密之地（secret.html）';
        grid.appendChild(a);
      }
      // 显示机制（T3 审查裁决）：components.css 基础态 display:none，.show 类切换 display:grid；hidden 属性一并同步（双保险）
      const overlay = document.getElementById('codex-overlay');
      overlay.classList.add('show');
      overlay.hidden = false;
    },
    closeCodex() {
      const overlay = document.getElementById('codex-overlay');
      overlay.classList.remove('show');
      overlay.hidden = true;
    },
    unlockedCount() { return this.unlocked.length; }
  };
  window.Achievements = Achievements;
})();

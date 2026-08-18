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

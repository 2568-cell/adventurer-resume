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

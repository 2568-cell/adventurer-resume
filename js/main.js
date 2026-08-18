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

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

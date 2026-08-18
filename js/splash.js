/* splash.js — 开屏：魔法阵 + 「缔结冒险契约」。回访（ar_visited 存在）直接进入，不播退场动画。
 * 依赖: store.js；对外: window.Splash = { init(onEnter) }；
 * 进入时在 onEnter 之后触发 window.Particles.burst 金色爆发（契约缔结特效） */
(function () {
  const Splash = {
    init(onEnter) {
      const el = document.getElementById('splash');
      const enter = () => {
        if (el.hidden || el.classList.contains('leaving')) return;   // 双击守卫（T4 审查遗留）
        el.classList.add('leaving');
        setTimeout(() => {
          el.hidden = true; onEnter();
          if (window.Particles) setTimeout(() => Particles.burst(innerWidth / 2, innerHeight / 2, 40), 60);
        }, 800);
      };
      document.getElementById('splash-enter').addEventListener('click', enter);
      document.getElementById('splash-skip').addEventListener('click', enter);
      if (Store.get('visited')) { el.hidden = true; onEnter(); return; }   // 回访直接进入
    }
  };
  window.Splash = Splash;
})();

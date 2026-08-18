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

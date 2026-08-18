/* eastereggs.js — Konami 彩蛋：↑↑↓↓←→←→BA → 金色粒子雨 → 1.5s 后跳转 secret.html
 * 依赖: main.js(Bus)、particles.js(Particles.burst)；对外: window.EasterEggs = { init } */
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

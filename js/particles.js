/* particles.js — canvas 星空 + 鼠标魔法拖尾。桌面默认开；<640px、简洁模式或
 * prefers-reduced-motion 时关闭。颜色从 CSS 变量读取，主题切换时重取。
 * 依赖: store.js, main.js(Bus)；对外: window.Particles = { init, enable, burst } */
(function () {
  const STAR_COUNT = 90, TRAIL_LIFE = 600, MAX_TRAIL = 40;
  let cv, ctx, stars = [], trail = [], raf = null, enabled = false, colors = {};
  function readColors() {  // 从 :root 读取主题色
    const cs = getComputedStyle(document.documentElement);
    colors = { star: cs.getPropertyValue('--text-dim').trim(),
               spark: cs.getPropertyValue('--purple').trim(),
               gold: cs.getPropertyValue('--gold').trim() };
  }
  function resize() {
    cv.width = innerWidth; cv.height = innerHeight;
    // 移动端重评（收尾修复 M5）：resize 后「变窄关闭 / 变宽按 init 同款判定式重开」。
    // 不追踪关闭原因，仅按全局判定（simple_mode 未开 && !reduced-motion && >=640 才重开），
    // 与简洁模式开关互不冲突：enable 有幂等守卫，simple-mode 事件仍独立控制。
    // 注：init 内首次 resize 调用即生效（此时尚未 enable，判定结果与 init 的 on 一致，无双开风险）
    if (innerWidth < 640 && enabled) Particles.enable(false);
    else if (innerWidth >= 640 && !Store.get('simple_mode', false) &&
             !matchMedia('(prefers-reduced-motion: reduce)').matches) Particles.enable(true);
  }
  function spawn() {  // 星空初始化：随机位置/半径 .5-2px/闪烁相位
    stars = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random() * cv.width, y: Math.random() * cv.height,
      r: .5 + Math.random() * 1.5, ph: Math.random() * Math.PI * 2, vy: .08 + Math.random() * .2 }));
  }
  function tick() {  // 每帧：清屏→星空缓慢上浮(vy)+alpha=sin(t*0.001+ph)闪烁→拖尾粒子衰减
    if (!enabled) return;
    ctx.clearRect(0, 0, cv.width, cv.height);
    const t = performance.now();
    stars.forEach(s => { s.y -= s.vy; if (s.y < -4) { s.y = cv.height + 4; s.x = Math.random() * cv.width; }
      ctx.globalAlpha = .25 + .55 * Math.abs(Math.sin(t * .001 + s.ph));
      ctx.fillStyle = colors.star; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill(); });
    trail = trail.filter(p => t - p.born < TRAIL_LIFE);
    trail.forEach(p => { const k = 1 - (t - p.born) / TRAIL_LIFE;
      ctx.globalAlpha = k * .8; ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * k + .3, 0, 7); ctx.fill(); });
    ctx.globalAlpha = 1; raf = requestAnimationFrame(tick);
  }
  const Particles = {
    init() {
      cv = document.getElementById('particles'); ctx = cv.getContext('2d'); readColors(); resize();
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const mobile = innerWidth < 640;
      const simple = Store.get('simple_mode', mobile);  // 移动端默认开简洁
      const on = !simple && !reduced && !mobile;
      cv.style.display = on ? '' : 'none';   // 幂等守卫会跳过首次同值调用，初值在此显式同步
      this.enable(on);
      addEventListener('resize', resize);
      Bus.on('theme', readColors);
      Bus.on('simple-mode', v => this.enable(!v && !reduced && innerWidth >= 640));
      addEventListener('pointermove', e => {  // 拖尾：节流到每帧最多 2 粒
        if (!enabled || trail.length > MAX_TRAIL) return;
        trail.push({ x: e.clientX + (Math.random() * 10 - 5), y: e.clientY + (Math.random() * 10 - 5),
                     r: 1 + Math.random() * 2, color: colors.spark, born: performance.now() });
      });
      spawn();
    },
    enable(on) {
      if (on === enabled) return;          // 幂等守卫：重复开启不叠加 rAF（T14 审查遗留修复）
      enabled = on; cv.style.display = on ? '' : 'none';
      if (on) raf = requestAnimationFrame(tick); else cancelAnimationFrame(raf);
    },
    burst(x, y, n = 24) {  // 金色爆发：用于契约缔结/表单提交
      if (!enabled) return;
      for (let i = 0; i < n; i++) trail.push({ x, y, r: 1.5 + Math.random() * 2.5, color: colors.gold, born: performance.now() });
    }
  };
  window.Particles = Particles;
})();

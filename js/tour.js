/* tour.js — 新手引导：遮罩+聚光灯依次高亮 profile→skills→quests→guild。
 * 首访（!ar_tour_done）自动开始；可跳过；完成发「毕业学员」并按浏览路径给结局评语。
 * 依赖: store.js, main.js(Bus), guide.js, dialogues.js
 * 对外: window.Tour = { init, start, skip } */
(function () {
  const STEPS = [
    { id: 'profile', scene: 'tour_profile' }, { id: 'skills', scene: 'tour_skills' },
    { id: 'quests', scene: 'tour_quests' }, { id: 'guild', scene: 'tour_guild' }
  ];
  let mask, spot, step = 0, running = false;
  function position() {   // 聚光框跟随目标区块，滚动/缩放时重算
    const el = document.getElementById(STEPS[step].id);
    const r = el.getBoundingClientRect();
    spot.style.cssText = `left:${r.left - 12}px;top:${r.top - 12}px;width:${r.width + 24}px;height:${r.height + 24}px;`;
    spot.innerHTML = '';  // box-shadow 挖洞 + 步骤文案区
    spot.appendChild(document.createElement('div')).className = 'tour-note';
    spot.querySelector('.tour-note').textContent = '伊蕾娜正在带路…';
  }
  const Tour = {
    init() {
      mask = document.getElementById('tour-mask');
      spot = document.getElementById('tour-spot');
      // index.html 契约：mask 内含 <button id="tour-next">下一步</button> <button id="tour-skip">跳过</button>
      document.getElementById('tour-next').addEventListener('click', () => this.next());
      document.getElementById('tour-skip').addEventListener('click', () => this.skip());
      addEventListener('resize', () => running && position());
      addEventListener('scroll', () => running && position(), { passive: true });
      if (!Store.get('tour_done')) setTimeout(() => this.start(), 2500);   // 等 intro 台词
    },
    start() {
      if (Store.get('tour_done')) return; step = 0; running = true; mask.hidden = false;
      document.getElementById(STEPS[0].id).scrollIntoView({ behavior: 'smooth', block: 'start' });
      position(); Guide.say(STEPS[0].scene); Bus.emit('affection', 3);
    },
    next() {
      const now = performance.now();
      if (now - (this._lastNext || 0) < 400) return;   // 防连点跳步
      this._lastNext = now;
      step++; if (step >= STEPS.length) return this.finish();
      document.getElementById(STEPS[step].id).scrollIntoView({ behavior: 'smooth', block: 'start' });
      position(); Guide.say(STEPS[step].scene); Bus.emit('affection', 3);
    },
    finish() {   // 结局评语：看过 quests+guild→伯乐型；只含 skills→修炼狂；否则旅行者
      running = false; mask.hidden = true; Store.set('tour_done', true);
      const seen = Store.get('seen_sections', []);
      const ending = seen.includes('quests') && seen.includes('guild') ? 'ending_1'
        : seen.includes('skills') && !seen.includes('quests') ? 'ending_2' : 'ending_3';
      Guide.say('tour_done'); setTimeout(() => Guide.say(ending), 3500);
      Bus.emit('ach:unlock', 'graduate');
    },
    skip() { running = false; mask.hidden = true; Store.set('tour_done', true);
      Guide.say('tour_skip'); Bus.emit('ach:unlock', 'graduate'); }
  };
  window.Tour = Tour;
})();

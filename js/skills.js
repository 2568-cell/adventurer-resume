/* skills.js — 技能树渲染：三分支树状（CSS 竖线连接）、进入视口逐个点亮、点击查看说明。
 * 三档: legend(金)/advanced(紫)/basic(青)。移动端(<640)或简洁模式降级为纵向列表。
 * 依赖: store.js, main.js(Bus), data/content.js, guide.js
 * 对外: window.Skills = { render } */
(function () {
  const TIER = { legend: '传说', advanced: '进阶', basic: '入门' };
  const viewedRaw = Store.get('skill_viewed', []);   // 复用 ar_ 前缀键 skill_viewed；localStorage 损坏守卫（脏数据不炸页）
  const viewed = new Set(Array.isArray(viewedRaw) ? viewedRaw : []);
  let subscribed = false;   // 简洁模式订阅：首次 render 时注册一次（main.js 最后加载 Bus 才就绪，IIFE 顶部订阅会炸）
  const Skills = {
    render() {
      if (!subscribed) { subscribed = true; Bus.on('simple-mode', () => Skills.render()); }
      const root = document.getElementById('skill-tree'); root.innerHTML = '';
      const simple = Store.get('simple_mode', innerWidth < 640);
      root.className = simple ? 'skill-list' : 'skill-tree';
      const all = [];
      CONTENT.skills.branches.forEach((b, bi) => {
        const col = document.createElement('div'); col.className = 'branch';
        col.innerHTML = `<h3>${b.name}</h3><p class="branch-sub">${b.sub}</p>`;
        b.nodes.forEach((n, ni) => {
          const node = document.createElement('button');
          node.className = 'skill-node tier-' + n.tier;
          node.innerHTML = `<span class="dot"></span><span class="skill-name">${n.name}</span>`;
          node.dataset.id = b.name + ':' + n.name;
          node.dataset.desc = n.desc;   // CSS ::after{content:attr(data-desc)} 气泡用
          node.addEventListener('click', () => {
            if (!viewed.has(node.dataset.id)) {
              viewed.add(node.dataset.id); Store.set('skill_viewed', [...viewed]);
              Bus.emit('affection', 1);
              if (viewed.size === 1) Guide.say('skill_view');   // 首次查看技能树时全局播一次（控制器裁决：spec §5 为全局一次，非逐节点）
              if (viewed.size >= all.length) Bus.emit('ach:unlock', 'trainer');
            }
            node.classList.toggle('open');   // 展开说明气泡
            node.title = `${TIER[n.tier]} · ${n.desc}`;  // 基础 tooltip；另配 .open 内联说明
          });
          col.appendChild(node); all.push(node);
        });
        root.appendChild(col);
      });
      // 进入视口逐个点亮（stagger 80ms）
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('lit'); io.unobserve(e.target); }
      }), { threshold: .5 });
      all.forEach((n, i) => { n.style.transitionDelay = (i % 6) * 80 + 'ms'; io.observe(n); });
    }
  };
  window.Skills = Skills;
})();

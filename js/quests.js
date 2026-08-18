/* quests.js — 任务日志渲染：任务卡（难度徽章/委托人/技术栈/展开详情）。
 * 首次展开触发向导点评 + 好感 +2；全部展开解锁「任务观察员」。
 * 依赖: store.js, main.js(Bus), data/content.js, guide.js
 * 对外: window.Quests = { render }
 * 注: 「进行中」状态追加 .ongoing 类（components.css 金色闪烁小圆点钩子；
 *     CSS 无法按文字内容选择，故状态类由本文件按 q.status 追加） */
(function () {
  const openedRaw = Store.get('quest_opened', []);   // ar_ 前缀键 quest_opened；localStorage 损坏守卫（脏数据不炸页）
  const opened = new Set(Array.isArray(openedRaw) ? openedRaw : []);
  const Quests = {
    render() {
      const list = document.getElementById('quest-list'); list.innerHTML = '';
      CONTENT.quests.forEach((q, i) => {
        const card = document.createElement('article'); card.className = 'quest-card';
        card.innerHTML = `
          <div class="quest-head">
            <span class="quest-diff diff-${q.difficulty.toLowerCase()}">${q.difficulty}</span>
            <h3>${q.name}</h3><span class="quest-status${q.status === '进行中' ? ' ongoing' : ''}">${q.status}</span>
          </div>
          <p class="quest-client">${q.client}</p>
          <p class="quest-summary">${q.summary}</p>
          <div class="quest-tags">${q.stacks.map(s => `<span class="chip">${s}</span>`).join('')}</div>
          <div class="quest-detail" hidden><p>${q.reward}</p></div>`;
        card.addEventListener('click', () => {
          const detail = card.querySelector('.quest-detail');
          detail.hidden = !detail.hidden;
          if (!opened.has(q.id)) {
            opened.add(q.id); Store.set('quest_opened', [...opened]);
            const scene = 'project_' + (DIALOGUES['project_' + q.tags[0]] ? q.tags[0] : 'web');
            Guide.say(scene); Bus.emit('affection', 2);
            if (opened.size >= CONTENT.quests.length) Bus.emit('ach:unlock', 'observer');
          }
        });
        list.appendChild(card);
      });
    }
  };
  window.Quests = Quests;
})();

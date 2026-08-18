/* audio.js — WebAudio 合成音效（零音频文件）：click 短促 UI 音 / talk 语气「叮」 / achievement 上行琶音。
 * 默认静音（浏览器 autoplay 政策 + 用户偏好），#btn-audio 开启/关闭，持久化 ar_audio。
 * 依赖: store.js；对外: window.AudioFX = { init, play, setEnabled, enabled } */
(function () {
  let ctx = null;
  function ensure() {
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
    } catch (e) { ctx = null; }   // 创建失败静默降级，不中断 Bus 后续 handler
  }
  function tone(freq, dur, type = 'sine', gain = .08, when = 0) {
    if (!ctx) return;   // ensure 失败已置 null，防止解引用异常中断 Bus 链
    const t = ctx.currentTime + when, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
  }
  const AudioFX = {
    enabled: false,
    init() {
      this.enabled = Store.get('audio', false);
      this.syncBtn();
      document.getElementById('btn-audio').addEventListener('click', () => this.setEnabled(!this.enabled));
      Bus.on('guide-state', () => this.play('talk'));          // 向导说话语气音
      Bus.on('ach:unlocked', () => this.play('achievement'));  // 成就解锁
    },
    syncBtn() { document.getElementById('btn-audio').textContent = this.enabled ? '🔊' : '🔇'; },
    setEnabled(on) { this.enabled = on; Store.set('audio', on); this.syncBtn(); if (on) { ensure(); this.play('click'); } },
    play(name) {
      if (!this.enabled) return;
      ensure();
      if (name === 'click') tone(660, .06, 'square', .05);
      if (name === 'talk') { tone(880, .09, 'sine', .06); tone(1320, .12, 'sine', .05, .08); }
      if (name === 'achievement') [523, 659, 784, 1047].forEach((f, i) => tone(f, .18, 'triangle', .07, i * .09));
    }
  };
  window.AudioFX = AudioFX;
})();

'use strict';
// Shared controls for the two phrase books. The practice page stays independent.
const Guide = (() => {
  const $ = id => document.getElementById(id);
  function text(tag, cls, value = '') {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    node.textContent = value;
    return node;
  }
  function button(cls, label, action) {
    const b = text('button', cls, label);
    b.type = 'button';
    b.addEventListener('click', action);
    return b;
  }
  const normalize = value => value.normalize('NFC').toLowerCase().replace(/[\s\p{P}]/gu, '');
  function matches(query, fields) {
    const q = normalize(query);
    return !q || fields.some(value => normalize(value).includes(q));
  }
  function toTop() {
    window.scrollTo?.(0, 0);
  }
  let timer;
  function notice(message) {
    const box = $('reader').open ? $('readerNotice') : $('toast');
    box.textContent = message;
    box.hidden = false;
    if (window.setTimeout) {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => { box.hidden = true; }, 2400);
    }
  }
  const synth = window.speechSynthesis;
  let voice;
  function chooseVoice() {
    const voices = synth.getVoices().filter(v => /^ko(?:$|[-_])/i.test(v.lang));
    voice = voices.find(v => /female|sora|sun-?hi|yuna|heami|ji.?young|서연|유나|소라/i.test(v.name)) || voices[0];
  }
  if (synth) {
    chooseVoice();
    synth.addEventListener?.('voiceschanged', chooseVoice);
  }
  function speak(korean, rate = .82) {
    const unavailable = () => notice('無法播放，請確認裝置已安裝韓語語音。');
    if (!synth || !window.SpeechSynthesisUtterance) return unavailable();
    try {
      synth.cancel();
      const speech = new window.SpeechSynthesisUtterance(korean.replace(/[.!?,~。！？]/g, '').trim());
      speech.lang = 'ko-KR';
      speech.rate = rate;
      if (voice) speech.voice = voice;
      speech.onerror = e => {
        if (!['canceled', 'interrupted'].includes(e.error)) unavailable();
      };
      synth.speak(speech);
    } catch { unavailable(); }
  }

  function showReader(ko, zh) {
    $('readerKo').textContent = ko;
    $('readerZh').textContent = zh;
    $('readerNotice').textContent = '';
    $('toast').hidden = true;
    $('reader').showModal();
  }
  async function copy(ko, zh) {
    try {
      await navigator.clipboard.writeText(ko);
      notice('已複製韓文');
    } catch {
      if (!$('reader').open) showReader(ko, zh);
      notice('請長按上方韓文複製');
    }
  }
  $('closeReader').addEventListener('click', () => $('reader').close());
  $('readerPlay').addEventListener('click', () => speak($('readerKo').textContent));
  $('readerCopy').addEventListener('click', () => copy($('readerKo').textContent, $('readerZh').textContent));
  $('toggleRoman').addEventListener('click', () => {
    const hidden = document.body.classList.toggle('hide-roman');
    $('toggleRoman').setAttribute('aria-pressed', String(!hidden));
  });

  // Build the native picker just once so filtering preserves keyboard focus.
  function navigation(shortcuts, categories, label, change) {
    const host = $('categoryNav');
    const buttons = shortcuts.map(([id, title]) => {
      const b = button('chip ' + id, title, () => change(id));
      host.append(b);
      return [id, b];
    });
    const select = text('select', 'picker');
    select.setAttribute('aria-label', label);
    for (const [id, title] of [['all', label], ...categories]) {
      const option = text('option', '', title);
      option.value = id;
      select.append(option);
    }
    select.addEventListener('change', () => change(select.value));
    host.append(select);
    return selected => {
      for (const [id, b] of buttons) b.setAttribute('aria-pressed', String(id === selected));
      select.value = categories.some(([id]) => id === selected) ? selected : 'all';
      select.classList.toggle('active', select.value !== 'all');
    };
  }
  function favorites(key, state, render) {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(saved)) state.favorites = new Set(saved.filter(x => typeof x === 'string'));
    } catch { /* In private mode keep favorites for this visit. */ }
    return (id, label) => {
      const fav = button('favorite', '', () => {
        const saved = state.favorites;
        if (saved.has(id)) saved.delete(id);
        else saved.add(id);
        try {
          localStorage.setItem(key, JSON.stringify([...saved]));
          notice(saved.has(id) ? '已加入收藏' : '已取消收藏');
        } catch { notice('無法儲存變更，僅本次瀏覽有效'); }
        if (state.category === 'favorites') render();
        else update();
      });
      function update() {
        const on = state.favorites.has(id);
        fav.textContent = on ? '★' : '☆';
        fav.setAttribute('aria-pressed', String(on));
        fav.setAttribute('aria-label', (on ? '取消收藏 ' : '收藏 ') + label);
      }
      update();
      return fav;
    };
  }
  function actions(ko, zh, travel) {
    const row = text('div', 'actions');
    const play = button('play', '整句播放', () => speak(ko));
    play.setAttribute('aria-label', '播放整句 ' + ko);
    row.append(play, button('slow', '慢速', () => speak(ko, .57)),
      travel ? button('expand', '放大韓文', () => showReader(ko, zh))
        : button('copy', '複製韓文', () => copy(ko, zh)));
    return row;
  }
  return {text, button, navigation, matches, toTop, favorites, actions, speak};
})();

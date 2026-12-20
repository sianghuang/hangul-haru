'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const {text, button, speak} = Guide;
  const sections = window.DRAMA_SCENES;
  const state = {category:'all', kind:'all', query:'', spotlight:null, letters:false, favorites:new Set()};
  const favorite = Guide.favorites('hangul-haru-drama-favorites-v1', state, render);
  const all = sections.flatMap(section => section.items.map(item => ({
    ...item, section:section.id, sectionName:section.title, id:section.id+'|'+item.ko
  })));
  const renderNav = Guide.navigation(
    [['all','全部'],['favorites','收藏']], sections.map(s => [s.id,s.title]), '心情', category => {
      state.category = category;
      state.query = $('searchInput').value = '';
      state.kind = 'all';
      resetList();
    }
  );

  function pairedWords(item) {
    const line = text('div','speech-line');
    const readings = item.rr.split(/\s+/);
    line.lang = 'ko';
    item.ko.split(/\s+/).forEach((word,i) => {
      const strip = value => value.replace(/[.!?,~。！？]+$/g,'');
      const clean = strip(word);
      const units = window.TRAVEL_SYLLABLES.align(clean, strip(readings[i]));
      const group = state.letters ? text('div','syllable-row') : button('word-token','',() => speak(clean));
      if (!state.letters) group.setAttribute('aria-label','播放詞語 '+clean);
      units.forEach(({ko,rr},j) => {
        const unit = state.letters ? button('syllable-unit','',() => speak(ko)) : text('span','syllable-unit');
        if (state.letters) unit.setAttribute('aria-label','播放韓文字塊 '+ko);
        const punctuation = j === units.length-1 ? word.slice(clean.length) : '';
        unit.append(text('span','syllable-ko',ko+punctuation),text('span','syllable-roman',rr));
        group.append(unit);
      });
      line.append(group);
    });
    return line;
  }

  function renderCard(item) {
    const card = text('article','quote-card');
    const head = text('div','quote-head');
    const type = text('span','quote-source',item.verified?'劇中原句':'原創韓劇風');
    const info = text('div','attribution');
    info.append(type);
    head.append(info,favorite(item.id,item.zh));
    card.append(head,text('p','chinese',item.zh),pairedWords(item));
    if (item.verified && item.source) {
      const link = text('a','source-link',item.drama+' ↗');
      link.href = item.source;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label','查看《'+item.drama+'》台詞參考來源');
      info.append(link);
    }
    card.append(Guide.actions(item.ko,item.zh,false));
    return card;
  }

  function filtered() {
    return all.filter(item => {
      if (state.category==='favorites' && !state.favorites.has(item.id)) return false;
      if (!['all','favorites',item.section].includes(state.category)) return false;
      if (state.kind==='verified' && !item.verified) return false;
      if (state.kind==='original' && item.verified) return false;
      return Guide.matches(state.query,[item.ko,item.rr,item.zh,item.drama,item.sectionName]);
    });
  }
  function resetList() {
    state.spotlight = null;
    render();
    Guide.toTop();
  }
  function render() {
    renderNav(state.category);
    $('sourceFilters').value = state.kind;
    $('sourceFilters').classList.toggle('active', state.kind!=='all');
    const matches = filtered();
    $('resultCount').textContent = matches.length+' 句';
    const host = $('sections'), feature = $('featured');
    host.replaceChildren();
    feature.replaceChildren();
    if (!matches.includes(state.spotlight)) state.spotlight = null;
    feature.hidden = !state.spotlight;
    $('randomBtn').disabled = !matches.length || (!!state.spotlight && matches.length===1);
    $('randomBtn').textContent = state.spotlight ? (matches.length===1?'僅此一句':'✦ 下一句') : '✦ 抽一句';
    if (state.spotlight) {
      const top = text('div','feature-heading');
      top.append(text('h2','',state.spotlight.sectionName),button('back','回到清單',resetList));
      feature.append(top,renderCard(state.spotlight));
      return;
    }
    for (const section of sections) {
      const entries = matches.filter(item => item.section===section.id);
      if (!entries.length) continue;
      const panel = text('section','scene-section');
      const heading = text('div','section-heading');
      heading.append(text('h2','',section.title),text('span','section-count',entries.length+' 句'));
      const grid = text('div','quote-grid');
      entries.forEach(item => grid.append(renderCard(item)));
      panel.append(heading,grid);
      host.append(panel);
    }
    if (!matches.length) {
      const noFavorites = state.category==='favorites' && !state.favorites.size;
      const empty = text('div','empty-state');
      empty.append(text('h2','',noFavorites?'還沒有收藏的台詞':'找不到符合的台詞'),
        text('p','',noFavorites?'點台詞右上方的 ☆ 就能收藏。':'試試「想你」、「鬼怪」或「사랑」。'),
        button('empty-link','看全部台詞',() => {
          state.category = state.kind = 'all';
          state.query = $('searchInput').value = '';
          resetList();
        }));
      host.append(empty);
    }
  }
  $('searchInput').addEventListener('input',ev => {
    state.query = ev.target.value.trim();
    resetList();
  });
  $('sourceFilters').addEventListener('change',ev => {
    state.kind = ev.target.value;
    // Specific moods have only one source. A deliberate source change takes precedence.
    if (state.category!=='favorites') state.category = 'all';
    resetList();
  });
  for (const id of ['byWord','byLetter']) {
    $(id).addEventListener('click',() => {
      state.letters = id==='byLetter';
      $('byWord').setAttribute('aria-pressed',String(!state.letters));
      $('byLetter').setAttribute('aria-pressed',String(state.letters));
      render();
    });
  }
  $('randomBtn').addEventListener('click',() => {
    const pool = filtered().filter(item => item!==state.spotlight);
    if (!pool.length) return;
    state.spotlight = pool[Math.floor(Math.random()*pool.length)];
    render();
    Guide.toTop();
  });
  render();
})();

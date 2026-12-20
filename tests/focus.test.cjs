'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

function setup(hash='#focus'){
  const file=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
  class Element{
    constructor(tag){this.tag=tag;this.events={};this.style={};this.classList={toggle(){}}}
    addEventListener(event,fn){this.events[event]=fn}
    fire(event){this.events[event]({target:this})}
    append(...children){(this.children??=[]).push(...children)}
    replaceChildren(...children){this.children=children}
    setAttribute(key,value){this[key]=value}
  }
  const dom=new Map(Array.from(file('index.html').matchAll(/ id="([^"]+)"/g),m=>[m[1],new Element(m[1])]));
  const document={
    getElementById:id=>dom.get(id),createElement:tag=>new Element(tag),
    querySelectorAll:()=>[],addEventListener(){}
  };
  const played=[];
  const audio={
    speechSynthesis:{getVoices:()=>[],cancel(){},speak(u){played.push(u)}},
    SpeechSynthesisUtterance:class{constructor(text){this.text=text}}
  };
  const window={...audio,location:{hash},addEventListener(){}};
  const ctx={document,window,...audio,localStorage:{getItem(){},setItem(){}}};
  vm.runInNewContext(file('travel/syllables.js'),ctx);
  vm.runInNewContext(file('app.js')+'\nthis.api={$,state,sounds,SOUND_WORDS,selectSound,changeMode,takeQuestion,resetDeck,wordSyllables};',ctx);
  return {...ctx.api,played};
}

test('all targets have several distinct matching words, including advanced sounds',()=>{
  const {sounds,SOUND_WORDS}=setup();
  assert.equal(new Set(SOUND_WORDS.map(w=>w.ko)).size,SOUND_WORDS.length);
  assert.equal(sounds.onset.length,19);
  assert.equal(sounds.vowel.length,21);
  assert.equal(sounds.final.length,7);
  for(const [type,entries] of Object.entries(sounds)){
    for(const entry of entries){
      assert.ok(entry.words.length>=(type==='syllable'?2:5),entry.ko);
      // Independently check the Unicode decomposition, including every word position.
      const idx={onset:0,vowel:1,final:2}[type];
      const base={onset:0x1100,vowel:0x1161,final:0x11a7}[type];
      const expected=SOUND_WORDS.filter(w=>[...w.ko].some(c=>type==='syllable'
        ?c===entry.ko:c.normalize('NFD').codePointAt(idx)===base+entry.index));
      assert.deepEqual(entry.words,expected);
    }
  }
});

test('all targets cycle without omissions or consecutive duplicates in both orders',()=>{
  const {sounds,selectSound,state,takeQuestion}=setup();
  for(const random of [false,true]){
    state.settings.random=random;
    for(const [type,entries] of Object.entries(sounds))for(const entry of entries){
      selectSound(type,entry.ko);
      for(let round=0;round<3;round++){
        const seen=new Set();
        for(let i=0;i<entry.words.length;i++){
          const old=state.current.ko;
          seen.add(old);
          state.current=takeQuestion();
          assert.notEqual(state.current.ko,old);
        }
        assert.equal(seen.size,entry.words.length);
      }
    }
  }
});

test('selecting a syllable highlights only exact matches and next hides the answer',()=>{
  const {$,state,played}=setup();
  $('soundType').value='syllable';
  $('soundType').fire('change');
  $('soundTarget').value='가';
  $('soundTarget').fire('change');
  assert.ok(state.deck.some(w=>w.ko==='가방'));
  assert.ok(state.deck.some(w=>w.ko==='휴가'));
  assert.ok(state.deck.every(w=>w.ko.includes('가')));
  for(const node of $('soundWord').children)assert.equal(node.tag==='mark',node.textContent==='가');
  $('readNext').checked=true;
  $('readNext').fire('change');
  $('soundCard').fire('click');
  assert.equal($('soundZh').textContent,state.current.zh);
  assert.equal($('soundAnswer').hidden,false);
  $('soundCard').fire('click');
  $('soundCard').fire('click');
  assert.equal(state.todayCount,1);
  $('mainBtn').fire('click');
  assert.equal($('soundAnswer').hidden,true);
  assert.equal(played.length,2);
  assert.equal(played[1].text,state.current.ko);
  assert.equal(played[1].lang,'ko-KR');
  $('blind').checked=false;
  $('blind').fire('change');
  $('mainBtn').fire('click');
  assert.equal($('soundAnswer').hidden,false);
});

test('normal landing and letter shortcut keep separate progress and settings',()=>{
  const {$,state,changeMode,selectSound}=setup('');
  assert.equal(state.mode,'letters');
  assert.equal(state.started,false);
  assert.equal(state.deck.length,24);
  changeMode('letters','ㄱ');
  $('mainBtn').fire('click');
  $('focusThis').fire('click');
  assert.equal(state.mode,'focus');
  assert.equal($('soundTarget').value,'ㄱ');
  $('soundCard').fire('click');
  assert.equal($('seenCount').textContent,1);
  selectSound('final','ㄱ');
  assert.equal($('seenCount').textContent,0);
  changeMode('letters');
  assert.equal($('seenCount').textContent,1);
  assert.equal($('focusFilters').hidden,true);
});

test('every word preserves its spelling and romanization with one reading per Korean block',()=>{
  const {SOUND_WORDS,wordSyllables}=setup();
  for(const word of SOUND_WORDS){
    const pairs=wordSyllables(word);
    if(word.ko==='얘들아')assert.equal(pairs.map(x=>x.rr).join(' '),'yae deu ra');
    assert.equal(pairs.map(x=>x.ko).join(''),word.ko);
    assert.equal(pairs.map(x=>x.rr).join(''),word.rr);
    for(const {ko,rr} of pairs)assert.match(rr,ko===' '?/^ $/:/^[a-z]+$/,word.ko);
  }
});

test('word, related vocabulary and focused practice show spaced readings without changing speech',()=>{
  const {$,changeMode,played,selectSound,state}=setup('');
  const row=id=>$(id).children.map(x=>typeof x==='string'?x:x.textContent).join('');
  for(const [ko,rr] of [['안녕하세요','an nyeong ha se yo'],['감사합니다','gam sa ham ni da'],
    ['맛있어요','ma si sseo yo'],['잘 자요','jal   ja yo']]){
    changeMode('words',ko);
    $('mainBtn').fire('click');
    assert.equal(row('wordKo'),ko);
    assert.equal(row('wordRoman'),rr);
    assert.equal(row('vocabRoman').trim().split(/ +/).length,row('vocabKo').replaceAll(' ','').length);
    $('audioBtn').fire('click');
    assert.equal(played.at(-1).text,ko);
  }
  selectSound('syllable','가');
  assert.equal($('soundRoman').hidden,true);
  $('soundCard').fire('click');
  assert.equal($('soundRoman').hidden,false);
  assert.equal(row('soundRoman').split(' ').length,state.current.ko.length);
  $('mainBtn').fire('click');
  assert.equal($('soundRoman').hidden,true);
  changeMode('letters','ㅏ');
  $('mainBtn').fire('click');
  assert.equal($('wordReading').hidden,true);
  assert.equal($('roman').textContent,'a');
});

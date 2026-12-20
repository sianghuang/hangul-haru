'use strict';
// Dependency-free smoke tests: run with \`node --test travel/smoke.test.cjs\`.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const source = name => fs.readFileSync(path.join(__dirname, name), 'utf8');

function setup(){
  const win = {};
  vm.runInNewContext(source('phrases.js'), {window:win});
  vm.runInNewContext(source('syllables.js'), {window:win});
  class Element {
    constructor(tag='div'){
      this.tag=tag;this.children=[];this.attrs={};this.events={};
      this.hidden=false;this.value='';
      this.classList={toggle(){},add(){}};
    }
    append(...items){this.children.push(...items)}
    replaceChildren(...items){this.children=items}
    setAttribute(k,v){this.attrs[k]=v}
    addEventListener(k,callback){this.events[k]=callback}
  }
  const elements = new Map();
  const document={
    getElementById(id){if(!elements.has(id))elements.set(id,new Element(id));return elements.get(id)},
    createElement(tag){return new Element(tag)}
  };
  document.getElementById('numberInput').value='12000';
  const storage=new Map();
  const localStorage={
    getItem(k){return storage.get(k)??null},
    setItem(k,v){storage.set(k,v)}
  };
  const sandbox={window:win,document,localStorage,console};
  vm.runInNewContext(source('../guides.js'),sandbox);
  vm.runInNewContext(source('travel.js')+'\nthis.testApi={sinoNumber,nativeNumber,state,render};',sandbox);
  return {api:sandbox.testApi,window:win,document,storage,elements};
}

test('Korean phrase corpus has aligned tokens and meaningful categories',()=>{
  const {window}=setup();
  const categories=window.TRAVEL_CATEGORIES;
  assert.equal(categories.length,11);
  assert.equal(categories.reduce((sum,c)=>sum+c.phrases.length,0),124);
  for(const cat of categories){
    assert.ok(cat.label && cat.sub && cat.phrases.length>=8);
    const keys=new Set();
    for(const phrase of cat.phrases){
      assert.equal(phrase.length,3);
      assert.ok(phrase.every(v=>typeof v==='string' && v.trim().length>0));
      const [ko,rr]=phrase;
      assert.equal(ko.trim().split(/\s+/).length,rr.trim().split(/\s+/).length,ko);
      assert.ok(!keys.has(ko),'Duplicate in category: '+ko);
      keys.add(ko);
    }
  }
});

test('Sino-Korean number conversion handles money-sized values',()=>{
  const {api}=setup();
  assert.equal(api.sinoNumber(0).ko,'영');
  assert.equal(api.sinoNumber(10).ko,'십');
  assert.equal(api.sinoNumber(100).ko,'백');
  assert.equal(api.sinoNumber(10000).ko,'만');
  assert.equal(api.sinoNumber(12000).ko,'만 이천');
  assert.equal(api.sinoNumber(2045).ko,'이천사십오');
  assert.equal(api.sinoNumber(99999999).ko,'구천구백구십구만 구천구백구십구');
});

test('Native Korean uses shortened forms before counters',()=>{
  const {api}=setup();
  assert.equal(api.nativeNumber(1,'명').ko,'한 명');
  assert.equal(api.nativeNumber(2,'개').ko,'두 개');
  assert.equal(api.nativeNumber(3,'시').ko,'세 시');
  assert.equal(api.nativeNumber(4,'잔').ko,'네 잔');
  assert.equal(api.nativeNumber(20,'살').ko,'스무 살');
  assert.equal(api.nativeNumber(21,'명').ko,'스물한 명');
  assert.equal(api.nativeNumber(31,'').ko,'서른하나');
});

test('Travel page renders categories, supports search and saves favorites',()=>{
  const {api,document,storage}=setup();
  const nav=document.getElementById('categoryNav').children;
  assert.deepEqual(nav.slice(0,3).map(b=>b.textContent),['全部','收藏','緊急']);
  assert.equal(nav[3].children.length,11);
  assert.equal(typeof document.getElementById('numbersBtn').events.click,'function');
  assert.equal(document.getElementById('phrasesView').children.length,11);
  const section=document.getElementById('phrasesView').children[0];
  const firstCard=section.children[1].children[0];
  const favorite=firstCard.children[0].children[1];
  favorite.events.click();
  assert.equal(api.state.favorites.size,1);
  assert.ok(storage.has('hangul-haru-travel-favorites-v1'));
  api.state.category='favorites';api.render();
  assert.equal(document.getElementById('phrasesView').children.length,1);
  api.state.category='all';
  api.state.query='機場';
  api.render();
  assert.match(document.getElementById('resultsSummary').textContent,/找到 1 句/);
  api.state.category='numbers';api.render();
  assert.equal(document.getElementById('numberGrid').children.length,17);
  const reading=document.getElementById('numberResult').children[1];
  assert.equal(reading.children.map(word=>word.children.map(pair=>pair.children[0].textContent).join('')).join(' '),'만 이천');
});


test('Every phrase aligns each Korean syllable with the exact existing romanization',()=>{
  const {window}=setup();
  for(const category of window.TRAVEL_CATEGORIES){
    for(const [ko,roman] of category.phrases){
      const koWords=ko.split(/\s+/),romanWords=roman.split(/\s+/);
      assert.equal(koWords.length,romanWords.length,ko);
      koWords.forEach((token,i)=>{
        const clean=token.replace(/[.!?,~。！？]+$/g,'');
        const rr=romanWords[i].replace(/[.!?,~。！？]+$/g,'');
        const aligned=window.TRAVEL_SYLLABLES.align(clean,rr);
        assert.equal(aligned.length,Array.from(clean).length,clean);
        assert.ok(aligned.every(pair=>pair.rr.length>0 && pair.ko.length>0),clean);
        assert.equal(aligned.map(pair=>pair.ko).join(''),clean);
        assert.equal(aligned.map(pair=>pair.rr).join(''),rr,clean);
      });
    }
  }
});

test('Common phonetic changes keep their own syllable readings',()=>{
  const {window}=setup();
  const cases=[
    ['안녕하세요','annyeonghaseyo','an nyeong ha se yo'],
    ['감사합니다','gamsahamnida','gam sa ham ni da'],
    ['이거','igeo','i geo'],
    ['주세요','juseyo','ju se yo'],
    ['화장실이','hwajangsiri','hwa jang si ri'],
    ['있어요','isseoyo','i sseo yo']
  ];
  for(const [ko,rr,expected] of cases){
    assert.equal(window.TRAVEL_SYLLABLES.align(ko,rr).map(p=>p.rr).join(' '),expected,ko);
  }
});

test('Korean syllable + reading columns render without changing word playback',()=>{
  const {document}=setup();
  const firstCard=document.getElementById('phrasesView').children[0].children[1].children[0];
  const wordButton=firstCard.children[1].children[0];
  const units=wordButton.children[0].children;
  assert.equal(units.length,5);
  assert.equal(units[0].children[0].textContent,'안');
  assert.equal(units[0].children[1].textContent,'an');
  assert.equal(units[1].children[0].textContent,'녕');
  assert.equal(units[1].children[1].textContent,'nyeong');
  assert.ok(typeof wordButton.events.click==='function','Word-level speech still works');
  assert.ok(typeof firstCard.children[2].children[0].events.click==='function','Sentence-level speech still works');
});

test('Search, emergency shortcut, reader and in-session number values',()=>{
  const {api,document}=setup();
  const el=id=>document.getElementById(id);
  const click=id=>el(id).events.click();
  el('phraseSearch').events.input({target:{value:'An Nyeong ha se yo'}});
  const card=el('phrasesView').children[0].children[1].children[0];
  el('reader').showModal=()=>{el('reader').open=true};
  card.children[2].children[2].events.click();
  assert.equal(el('readerKo').textContent,'안녕하세요.');
  assert.equal(el('readerZh').textContent,'您好／你好');
  el('reader').close=()=>{el('reader').open=false};
  click('closeReader');
  assert.equal(el('reader').open,false);
  click('numbersBtn');
  el('numberInput').value='98,765';
  click('nativeMode');
  assert.equal(el('numberInput').value,'3');
  el('numberInput').value='20';
  click('sinoMode');
  assert.equal(el('numberInput').value,'98,765');
  click('nativeMode');
  assert.equal(el('numberInput').value,'20');
  click('numbersBtn');
  assert.equal(el('phraseSearch').value,'An Nyeong ha se yo');
  el('categoryNav').children[2].events.click();
  assert.equal(api.state.category,'emergency');
  assert.equal(el('phraseSearch').value,'');
  assert.equal(el('phrasesView').children.length,1);
  const picker=el('categoryNav').children[3];
  picker.value='food';
  picker.events.change();
  assert.equal(api.state.category,'food');
});

'use strict';

// Unicode Hangul syllables: (initial * 21 + medial) * 28 + final + U+AC00.
// Romanization is beginner-friendly guidance; connected speech can change pronunciation.
const VOWELS = [
  ['ㅏ','a','「啊」a，張口發音'],['ㅑ','ya','ya，在 a 前加 y'],
  ['ㅓ','eo','eo，嘴巴較放鬆，不等於英文 o'],['ㅕ','yeo','yeo，在 eo 前加 y'],
  ['ㅗ','o','o，嘴唇稍微圓起'],['ㅛ','yo','yo，在 o 前加 y'],
  ['ㅜ','u','u，圓唇的「嗚」'],['ㅠ','yu','yu，在 u 前加 y'],
  ['ㅡ','eu','eu，嘴唇平展，不能直接念成 u'],['ㅣ','i','i，接近「衣」'],
  ['ㅐ','ae','ae，現代韓語常接近 ㅔ'],['ㅒ','yae','yae，現代韓語常接近 ㅖ'],
  ['ㅔ','e','e，現代韓語常接近 ㅐ'],['ㅖ','ye','ye，接近「耶」'],
  ['ㅘ','wa','ㅗ + ㅏ → wa'],['ㅙ','wae','ㅗ + ㅐ → wae'],
  ['ㅚ','oe','oe，現代口語常接近 we'],['ㅝ','wo','ㅜ + ㅓ → wo'],
  ['ㅞ','we','ㅜ + ㅔ → we'],['ㅟ','wi','wi，接近「威」'],
  ['ㅢ','ui','ui，實際發音依詞的位置可能改變']
].map(([ko,rr,note],rank)=>({
  ko,rr,note,
  index:{'ㅏ':0,'ㅐ':1,'ㅑ':2,'ㅒ':3,'ㅓ':4,'ㅔ':5,'ㅕ':6,'ㅖ':7,'ㅗ':8,'ㅘ':9,'ㅙ':10,'ㅚ':11,'ㅛ':12,'ㅜ':13,'ㅝ':14,'ㅞ':15,'ㅟ':16,'ㅠ':17,'ㅡ':18,'ㅢ':19,'ㅣ':20}[ko],
  type:'vowel',advanced:rank>=10
}));
const CONSONANTS = [
  ['ㄱ','g/k','기역 · 詞首常接近輕的 k；兩母音間接近 g',0,'가'],
  ['ㄴ','n','니은 · 接近英文 n',2,'나'],
  ['ㄷ','d/t','디귿 · 詞首常接近輕的 t',3,'다'],
  ['ㄹ','r/l','리을 · 音節開頭近閃音 r，收尾近 l',5,'라'],
  ['ㅁ','m','미음 · 接近英文 m',6,'마'],
  ['ㅂ','b/p','비읍 · 詞首常接近輕的 p',7,'바'],
  ['ㅅ','s','시옷 · 一般接近 s；在 i 前會更像 sh',9,'사'],
  ['ㅇ','靜音 / ng','이응 · 音節開頭不發音，收尾時發 ng',11,'아'],
  ['ㅈ','j','지읒 · 不送氣的 j 類發音',12,'자'],
  ['ㅊ','ch','치읓 · 送氣的 ch',14,'차'],
  ['ㅋ','k','키읔 · 明顯送氣的 k',15,'카'],
  ['ㅌ','t','티읕 · 明顯送氣的 t',16,'타'],
  ['ㅍ','p','피읖 · 明顯送氣的 p',17,'파'],
  ['ㅎ','h','히읗 · 類似英文 h',18,'하'],
  ['ㄲ','kk','쌍기역 · 緊音，發音緊實，不等於多加氣',1,'까'],
  ['ㄸ','tt','쌍디귿 · 緊音，不送氣',4,'따'],
  ['ㅃ','pp','쌍비읍 · 緊音，不送氣',8,'빠'],
  ['ㅆ','ss','쌍시옷 · 緊音 s',10,'싸'],
  ['ㅉ','jj','쌍지읒 · 緊音 j',13,'짜']
].map(([ko,rr,note,index,say],rank)=>({ko,rr,note,index,say,type:'consonant',advanced:rank>=14}));

// Category choices are intentionally distinct, with all Hangul written in native Korean script.
const WORDS = [
  ['안녕','annyeong','你好／再見（非正式）','greeting'],
  ['안녕하세요','annyeonghaseyo','您好／你好（禮貌）','greeting'],
  ['감사합니다','gamsahamnida','謝謝（正式）','greeting'],
  ['고마워','gomawo','謝謝（熟人）','greeting'],
  ['죄송합니다','joesonghamnida','對不起（正式）','greeting'],
  ['미안해요','mianhaeyo','對不起（禮貌）','greeting'],
  ['네','ne','是／好的','greeting'],
  ['아니요','aniyo','不是／不用','greeting'],
  ['또 봐','tto bwa','再見／下次見（熟人）','greeting'],
  ['반가워요','bangawoyo','很高興認識你','greeting'],
  ['잘 자요','jal jayo','晚安／好好睡','greeting'],
  ['괜찮아요','gwaenchanayo','沒關係／我沒事','greeting'],
  ['밥','bap','飯','food'],
  ['물','mul','水','food'],
  ['커피','keopi','咖啡','food'],
  ['차','cha','茶','food'],
  ['우유','uyu','牛奶','food'],
  ['김치','gimchi','泡菜','food'],
  ['라면','ramyeon','泡麵','food'],
  ['떡','tteok','韓式年糕','food'],
  ['빵','ppang','麵包','food'],
  ['사과','sagwa','蘋果','food'],
  ['딸기','ttalgi','草莓','food'],
  ['바나나','banana','香蕉','food'],
  ['과일','gwail','水果','food'],
  ['고기','gogi','肉','food'],
  ['불고기','bulgogi','韓式烤肉','food'],
  ['비빔밥','bibimbap','拌飯','food'],
  ['식당','sikdang','餐廳','food'],
  ['맛있어요','masisseoyo','很好吃','food'],
  ['맵다','maepda','辣（原形）','food'],
  ['배고파요','baegopayo','肚子餓','food'],
  ['소금','sogeum','鹽','food'],
  ['과자','gwaja','零食／餅乾','food'],
  ['지하철','jihacheol','地鐵','travel'],
  ['버스','beoseu','公車','travel'],
  ['택시','taeksi','計程車','travel'],
  ['기차','gicha','火車','travel'],
  ['공항','gonghang','機場','travel'],
  ['호텔','hotel','飯店','travel'],
  ['여권','yeogwon','護照','travel'],
  ['여행','yeohaeng','旅行','travel'],
  ['한국','hanguk','韓國','travel'],
  ['서울','seoul','首爾','travel'],
  ['부산','busan','釜山','travel'],
  ['화장실','hwajangsil','廁所','travel'],
  ['어디','eodi','哪裡','travel'],
  ['여기','yeogi','這裡','travel'],
  ['저기','jeogi','那裡','travel'],
  ['길','gil','路','travel'],
  ['지도','jido','地圖','travel'],
  ['출구','chulgu','出口','travel'],
  ['입구','ipgu','入口','travel'],
  ['표','pyo','票','travel'],
  ['역','yeok','車站','travel'],
  ['얼마예요','eolmayeyo','多少錢？','travel'],
  ['사진','sajin','照片','travel'],
  ['예약','yeyak','預約','travel'],
  ['비행기','bihaenggi','飛機','travel'],
  ['집','jip','家','daily'],
  ['사람','saram','人','daily'],
  ['친구','chingu','朋友','daily'],
  ['가족','gajok','家人／家庭','daily'],
  ['엄마','eomma','媽媽','daily'],
  ['아빠','appa','爸爸','daily'],
  ['아이','ai','小孩','daily'],
  ['아기','agi','嬰兒','daily'],
  ['이름','ireum','名字','daily'],
  ['학교','hakgyo','學校','daily'],
  ['선생님','seonsaengnim','老師','daily'],
  ['학생','haksaeng','學生','daily'],
  ['회사','hoesa','公司','daily'],
  ['의자','uija','椅子','daily'],
  ['책','chaek','書','daily'],
  ['펜','pen','筆','daily'],
  ['꽃','kkot','花','daily'],
  ['바다','bada','大海','daily'],
  ['하늘','haneul','天空','daily'],
  ['날씨','nalssi','天氣','daily'],
  ['오늘','oneul','今天','daily'],
  ['내일','naeil','明天','daily'],
  ['어제','eoje','昨天','daily'],
  ['지금','jigeum','現在','daily'],
  ['사랑','sarang','愛','daily'],
  ['행복','haengbok','幸福','daily'],
  ['시간','sigan','時間','daily'],
  ['여자','yeoja','女性','daily'],
  ['남자','namja','男性','daily'],
  ['이야기','iyagi','故事','daily'],
  ['얘기','yaegi','談話／故事','daily'],
  ['음악','eumak','音樂','daily'],
  ['영화','yeonghwa','電影','daily'],
  ['전화','jeonhwa','電話','daily'],
  ['컴퓨터','keompyuteo','電腦','daily'],
  ['빨리','ppalli','快點','daily'],
  ['쌀','ssal','米','daily'],
  ['왜','wae','為什麼','daily'],
  ['웨이터','weiteo','服務生（外來語）','daily'],
  ['원','won','韓元（貨幣單位）','daily'],
  ['귀','gwi','耳朵','daily'],
  ['운동','undong','運動','daily'],
  ['열쇠','yeolsoe','鑰匙','daily'],
  ['짜다','jjada','鹹（原形）','daily'],
  ['예','ye','是（正式回答）','greeting']
].map(([ko,rr,zh,cat])=>({ko,rr,zh,cat}));

const $ = id => document.getElementById(id);
const soundLabels={onset:'初聲',vowel:'母音',final:'收尾',syllable:'音節'};
const TODAY = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const STORAGE='hangul-haru-v1';
const defaults={letterFilter:'all',advancedVowels:false,tenseConsonants:false,withBatchim:false,blind:true,random:true,autoplay:false};
function readStorage(){try{const s=JSON.parse(localStorage.getItem(STORAGE)||'{}');return s&&typeof s==='object'?s:{}}catch{return {}}}
const saved=readStorage();
const state={mode:'letters',settings:{...defaults,...(saved.settings||{})},seen:saved.seen&&typeof saved.seen==='object'?saved.seen:{},today:saved.today===TODAY()?saved.today:TODAY(),todayCount:saved.today===TODAY()?(Number(saved.todayCount)||0):0,current:null,revealed:false,started:false,deck:[],index:0};
// Include previously revealed focused words in the overall vocabulary total.
for(const id of Object.keys(state.seen)){
  if(id.startsWith('focus:')&&state.seen[id])state.seen['words:'+id.split(':').pop()]=true;
}
delete state.settings.wordTheme;
const filters={type:null,target:null,theme:'all',readNext:false};
const sessions=new Map();
function persist(){try{localStorage.setItem(STORAGE,JSON.stringify({settings:state.settings,seen:state.seen,today:state.today,todayCount:state.todayCount}))}catch{/* private mode or storage unavailable */}}
function letterPool(){return [
  ...(state.settings.letterFilter!=='consonant'?VOWELS.filter(v=>state.settings.advancedVowels||!v.advanced):[]),
  ...(state.settings.letterFilter!=='vowel'?CONSONANTS.filter(c=>state.settings.tenseConsonants||!c.advanced):[])
]}
function parts(ch){const code=ch.codePointAt(0);if(code<0xAC00||code>0xD7A3)return null;const n=code-0xAC00;return {l:Math.floor(n/588),v:Math.floor(n%588/28),t:n%28}}
const FINAL_MAP={1:['ㄱ','k'],4:['ㄴ','n'],7:['ㄷ','t'],8:['ㄹ','l'],16:['ㅁ','m'],17:['ㅂ','p'],21:['ㅇ','ng']};
function makeSyllablePool(){
  const initials=CONSONANTS.filter(c=>state.settings.tenseConsonants||!c.advanced);
  const vowels=VOWELS.filter(v=>state.settings.advancedVowels||!v.advanced);
  const initialsAllowed=new Set(initials.map(c=>c.index));
  const vowelsAllowed=new Set(vowels.map(v=>v.index));
  const pool=new Map();
  for(const word of WORDS){
    for(const ch of word.ko){const p=parts(ch);if(!p||!initialsAllowed.has(p.l)||!vowelsAllowed.has(p.v)||(!state.settings.withBatchim&&p.t)||p.t&&!FINAL_MAP[p.t])continue;
      if(!pool.has(ch))pool.set(ch,{ko:ch,l:p.l,v:p.v,t:p.t,word,mode:'syllables'});
    }
  }
  return [...pool.values()];
}
function pool(){
  if(state.mode==='letters')return letterPool();
  if(state.mode==='syllables')return makeSyllablePool();
  if(filters.target)return filters.target.words.slice();
  return SOUND_WORDS.filter(w=>filters.theme==='all'||w.cat===filters.theme);
}
function key(q){
  return state.mode==='words'&&filters.target
    ? 'focus:'+filters.type+':'+filters.target.ko+':'+q.ko
    : state.mode+':'+q.ko;
}
function shuffle(array){for(let i=array.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[array[i],array[j]]=[array[j],array[i]]}return array}
function isRandom(){return state.mode==='words'?state.settings.wordRandom!==false:state.settings.random}
function resetDeck(){
  const all=pool();
  state.deck=isRandom()?shuffle(all):all;
  state.index=0;
}
function takeQuestion(exact){
  if(state.index>=state.deck.length)resetDeck();
  const deck=state.deck;
  if(!deck.length)return null;
  const i=state.index++;
  let pick=exact?deck.findIndex(q=>q.ko===exact):-1;
  // Swap instead of returning the next card twice across a round boundary.
  if(pick<0)pick=(deck[i].ko===state.current?.ko && i+1<deck.length)?i+1:i;
  [deck[i],deck[pick]]=[deck[pick],deck[i]];
  return deck[i];
}
function startQuestion(exact){
  window.speechSynthesis?.cancel();
  state.current=takeQuestion(exact);
  state.started=!!state.current;
  state.revealed=state.started&&!state.settings.blind;
  state.counted=false;
  if(state.revealed)recordAnswer();
  render();
  if((state.mode==='words'&&filters.readNext)||(state.revealed&&state.settings.autoplay))playAudio();
}
function nextQuestion(){if(state.started)startQuestion()}
function recordAnswer(){
  if(state.counted)return;
  if(state.today!==TODAY()){state.today=TODAY();state.todayCount=0}
  state.todayCount++;
  state.seen[key(state.current)]=true;
  if(state.mode==='words')state.seen['words:'+state.current.ko]=true;
  state.counted=true;
  persist();
}
function reveal(){
  if(!state.current||state.revealed)return;
  state.revealed=true;
  recordAnswer();
  render();
  if(state.settings.autoplay)playAudio();
}
function action(){
  if(!state.started)startQuestion();
  else if(state.mode==='words'||state.revealed)nextQuestion();
  else reveal();
}
// Save the position, answer and shuffled deck together so a trip to the
// word tab doesn't consume an extra card or count the same reveal twice.
function changeMode(mode,exact,selection=null){
  if(!['letters','syllables','words'].includes(mode))return;
  if(state.mode!==mode&&state.started){
    const {current,deck,index,revealed,counted}=state;
    if(state.mode!=='words'||(!filters.target&&filters.theme==='all'))
      sessions.set(state.mode,{current,deck,index,revealed,counted});
  }
  const shouldBegin=mode==='words'||state.started||Boolean(exact);
  state.mode=mode;
  filters.target=selection?.target||null;
  filters.type=selection?.type||null;
  filters.theme=selection?.theme||'all';
  setSettings();
  if(!exact&&!selection&&sessions.has(mode)){
    window.speechSynthesis?.cancel();
    Object.assign(state,sessions.get(mode));
    if(!state.settings.blind){
      state.revealed=true;
      recordAnswer();
    }
    sessions.delete(mode);
    render();
    return;
  }
  sessions.delete(mode);
  resetDeck();
  if(shouldBegin)startQuestion(exact);
  else {state.current=null;state.revealed=false;render()}
}
function changeSettings(event){
  const id=event.target.id;
  const value=id==='letterFilter'?$(id).value:$(id).checked;
  if(id==='random'&&state.mode==='words')state.settings.wordRandom=value;
  else state.settings[id]=value;
  persist();
  if(id==='autoplay')return;
  if(id==='blind'){
    if(state.started){
      state.revealed=!value;
      if(state.revealed)recordAnswer();
    }
    for(const session of sessions.values())session.revealed=false;
    render();
    return;
  }
  if(['advancedVowels','tenseConsonants'].includes(id)||id==='random'&&state.mode!=='words'){
    sessions.delete('letters');
    sessions.delete('syllables');
  }
  resetDeck();
  if(state.started)startQuestion();
  else render();
}
function findWordForLetter(letter){const match=(w)=>[...w.ko].some(ch=>{const p=parts(ch);return p&&(letter.type==='vowel'?p.v===letter.index:p.l===letter.index)});const candidates=SOUND_WORDS.filter(match);return candidates.sort((a,b)=>a.ko.replace(/\s/g,'').length-b.ko.replace(/\s/g,'').length)[0]||WORDS[0]}
const SIMPLE_ONSET=['g','kk','n','d','tt','r','m','b','pp','s','ss','','j','jj','ch','k','t','p','h'];
function syllableRoman(q){const v=VOWELS.find(x=>x.index===q.v);return SIMPLE_ONSET[q.l]+(v?.rr||'')+(FINAL_MAP[q.t]?.[1]||'')}
// The original lessons keep their established order. All words are available
// in the mixed deck and in both the theme and sound indexes.
const SOUND_WORDS = WORDS.concat([
  ['가방','gabang','包包','travel'], ['가게','gage','店家','travel'], ['가수','gasu','歌手','daily'],
  ['가을','gaeul','秋天','daily'], ['가위','gawi','剪刀','daily'], ['휴가','hyuga','休假','travel'],
  ['가격','gagyeok','價格','travel'], ['나무','namu','樹','daily'], ['나라','nara','國家','travel'],
  ['나비','nabi','蝴蝶','daily'], ['누나','nuna','姊姊（男性稱呼）','daily'],
  ['다리','dari','腿／橋','travel'], ['구두','gudu','皮鞋','daily'], ['도로','doro','道路','travel'],
  ['라디오','radio','收音機','daily'], ['오리','ori','鴨子','daily'], ['머리','meori','頭／頭髮','daily'],
  ['모자','moja','帽子','daily'], ['마음','maeum','心意','daily'], ['고구마','goguma','地瓜','food'],
  ['바지','baji','褲子','daily'], ['사자','saja','獅子','daily'], ['우산','usan','雨傘','daily'],
  ['수박','subak','西瓜','food'], ['우체국','ucheguk','郵局','travel'], ['치마','chima','裙子','daily'],
  ['카페','kape','咖啡廳','food'], ['카드','kadeu','卡片','travel'], ['코','ko','鼻子','daily'],
  ['쿠키','kuki','餅乾','food'], ['토끼','tokki','兔子','daily'], ['토마토','tomato','番茄','daily'],
  ['포도','podo','葡萄','food'], ['피자','pija','披薩','food'], ['피아노','piano','鋼琴','daily'],
  ['하루','haru','一天','daily'], ['한글','hangeul','韓文字母','daily'], ['한강','hangang','漢江','travel'],
  ['까치','kkachi','喜鵲','daily'], ['꼬리','kkori','尾巴','daily'], ['어깨','eokkae','肩膀','daily'],
  ['꿈','kkum','夢','daily'], ['띠','tti','帶子／生肖','daily'], ['따뜻하다','ttatteuthada','溫暖','daily'],
  ['뿌리','ppuri','根','daily'], ['오빠','oppa','哥哥（女性稱呼）','daily'], ['빨대','ppaldae','吸管','food'],
  ['쓰다','sseuda','寫／使用','daily'], ['씨앗','ssiat','種子','daily'], ['쌍둥이','ssangdungi','雙胞胎','daily'],
  ['찌개','jjigae','韓式鍋物','food'], ['짜장면','jjajangmyeon','炸醬麵','food'], ['쪽지','jjokji','紙條','daily'],
  ['진짜','jinjja','真的','daily'], ['야구','yagu','棒球','daily'], ['야채','yachae','蔬菜','food'],
  ['약','yak','藥','daily'], ['유리','yuri','玻璃','daily'], ['유자','yuja','柚子','food'],
  ['얘','yae','這孩子','daily'], ['걔','gyae','那孩子','daily'], ['쟤','jyae','那邊那個人','daily'],
  ['얘들아','yaedeura','各位／孩子們（招呼）','greeting'], ['예술','yesul','藝術','daily'], ['시계','sigye','鐘錶','daily'],
  ['돼지','dwaeji','豬','daily'], ['왜요','waeyo','為什麼呢？','greeting'], ['쇄골','swaegol','鎖骨','daily'],
  ['외국','oeguk','外國','travel'], ['회의','hoeui','會議','daily'], ['공원','gongwon','公園','travel'],
  ['웨딩','weding','婚禮','daily'], ['웹툰','weptun','網路漫畫','daily'], ['스웨터','seuweteo','毛衣','daily'],
  ['웨이브','weibeu','波浪','daily'], ['위','wi','上面','daily'], ['뒤','dwi','後面','daily'],
  ['위치','wichi','位置','travel'], ['키위','kiwi','奇異果','food'], ['의사','uisa','醫生','daily'],
  ['의미','uimi','意思','daily'], ['의견','uigyeon','意見','daily'], ['의류','uiryu','服裝','daily'],
  ['닫다','datda','關上','daily'], ['걷다','geotda','走路','daily'], ['듣다','deutda','聽','daily'],
  ['믿다','mitda','相信','daily'], ['받다','batda','收到','daily'], ['숟가락','sutgarak','湯匙','food'],
  ['한국어','hangugeo','韓語','daily'], ['김밥','gimbap','紫菜飯捲','food'], ['김','gim','海苔','food'],
  ['김치찌개','gimchijjigae','泡菜鍋','food'], ['물고기','mulgogi','魚','daily'], ['선물','seonmul','禮物','daily'],
  ['신문','sinmun','報紙','daily'], ['문','mun','門','daily'], ['주문','jumun','點餐／訂購','food'],
  // A second example for each syllable available in the spelling lesson.
  ['네모','nemo','四方形','daily'], ['세수','sesu','洗臉','daily'], ['감자','gamja','馬鈴薯','food'], ['죄송해요','joesonghaeyo','很抱歉','greeting'],
  ['또','tto','又／再','daily'], ['봐요','bwayo','看（禮貌）','daily'], ['반찬','banchan','小菜','food'],
  ['잘하다','jalhada','擅長','daily'], ['괜찮아','gwaenchana','沒關係（熟人）','greeting'],
  ['커튼','keoteun','窗簾','daily'], ['떡볶이','tteokbokki','辣炒年糕','food'], ['식빵','sikppang','吐司','food'],
  ['딸기우유','ttalgiuyu','草莓牛奶','food'], ['불','bul','火','daily'], ['비빔면','bibimmyeon','韓式拌麵','food'],
  ['당근','danggeun','胡蘿蔔','food'], ['맵기','maepgi','辣度','food'], ['배추','baechu','大白菜','food'],
  ['파김치','pagimchi','蔥泡菜','food'], ['소고기','sogogi','牛肉','food'], ['지하철역','jihacheolyeok','地鐵站','travel'],
  ['고속버스','gosokbeoseu','高速巴士','travel'], ['택배','taekbae','包裹配送','travel'], ['항구','hanggu','港口','travel'],
  ['호수','hosu','湖泊','travel'], ['모텔','motel','汽車旅館','travel'], ['승차권','seungchagwon','車票','travel'],
  ['서울역','seoulyeok','首爾站','travel'], ['부산역','busanyeok','釜山站','travel'], ['교실','gyosil','教室','daily'],
  ['저녁','jeonyeok','晚上／晚餐','daily'], ['길거리','gilgeori','街頭','travel'], ['출발','chulbal','出發','travel'],
  ['입장','ipjang','入場','travel'], ['표지판','pyojipan','指示牌','travel'], ['얼굴','eolgul','臉','daily'],
  ['집게','jipge','夾子','daily'], ['바람','baram','風','daily'], ['친절','chinjeol','親切','daily'],
  ['가족여행','gajokyeohaeng','家庭旅行','travel'], ['엄지','eomji','拇指','daily'], ['여름','yeoreum','夏天','daily'],
  ['손님','sonnim','客人','daily'], ['책상','chaeksang','書桌','daily'], ['볼펜','bolpen','原子筆','daily'],
  ['날짜','naljja','日期','daily'], ['내년','naenyeon','明年','daily'], ['문제','munje','問題','daily'],
  ['노랑','norang','黃色','daily'], ['복숭아','boksunga','水蜜桃','food'], ['공간','gonggan','空間','daily'],
  ['남편','nampyeon','丈夫','daily'], ['악기','akgi','樂器','daily'], ['영어','yeongeo','英文','daily'],
  ['전기','jeongi','電力','daily'], ['컴퓨터실','keompyuteosil','電腦教室','daily'], ['쌀밥','ssalbap','白飯','food'],
  ['귀걸이','gwigeori','耳環','daily'], ['운동장','undongjang','運動場','daily'], ['열차','yeolcha','列車','travel'],
  ['자물쇠','jamulsoe','鎖','daily']
].map(([ko,rr,zh,cat])=>({ko,rr,zh,cat})));

// Index orthographic matches. A repeated syllable contributes one card per word.
const sounds={
  onset:CONSONANTS.map(c=>({...c,rr:c.ko==='ㅇ'?'無聲':c.rr})),
  vowel:VOWELS,
  final:Object.entries(FINAL_MAP).map(([index,[ko,rr]])=>({index:Number(index),ko,rr})),
  syllable:[...new Set(SOUND_WORDS.flatMap(w=>[...w.ko].filter(parts)))].sort()
    .map(ko=>({ko,rr:ko==='찮'?'chan':syllableRoman(parts(ko))}))
};
function matchesSound(ch,type,target){
  if(type==='syllable')return ch===target.ko;
  const part=parts(ch);
  return !!part && part[{onset:'l',vowel:'v',final:'t'}[type]]===target.index;
}
for(const [type,entries] of Object.entries(sounds)){
  sounds[type]=entries.map(entry=>({
    ...entry,words:SOUND_WORDS.filter(w=>[...w.ko].some(ch=>matchesSound(ch,type,entry)))
  })).filter(entry=>entry.words.length>=2);
}
function selectSound(type,ko){
  const target=sounds[type].find(x=>x.ko===ko);
  if(!target)return;
  changeMode('words',null,{type,target});
}
function showSounds(type){
  document.querySelectorAll('#soundTypes button').forEach(btn=>{
    btn.setAttribute('aria-pressed',String(btn.dataset.type===type));
  });
  const grid=$('soundGrid');
  grid.replaceChildren(...sounds[type].map(entry=>{
    const button=document.createElement('button');
    button.type='button';
    button.setAttribute('aria-pressed',String(filters.target===entry));
    button.setAttribute('aria-label',entry.ko+' · '+entry.rr+'，'+entry.words.length+' 個單字');
    const symbol=document.createElement('span');
    symbol.lang='ko';
    symbol.textContent=entry.ko;
    const reading=document.createElement('small');
    reading.textContent=entry.rr;
    button.append(symbol,reading);
    button.addEventListener('click',()=>{
      $('soundDialog').close();
      if(filters.target!==entry)selectSound(type,entry.ko);
      $('soundCard').focus({preventScroll:true});
    });
    return button;
  }));
  grid.scrollTop=0;
}
function soundForCard(){
  if(state.mode==='letters')return state.current.type==='vowel'?'vowel':'onset';
  return 'syllable';
}
// Use the stored whole-word reading, including sound changes. Keep word
// breaks wider than the spaces between neighboring syllables.
function wordSyllables(word){
  const readings=word.rr.split(' ');
  return word.ko.split(' ').flatMap((ko,i)=>{
    const pairs=window.TRAVEL_SYLLABLES.align(ko,readings[i]);
    return i?[{ko:' ',rr:' '},...pairs]:pairs;
  });
}
function renderReading(koRow,rrRow,word,highlight){
  const letters=[],readings=[];
  for(const {ko,rr} of wordSyllables(word)){
    const letter=document.createElement(highlight?.(ko)?'mark':'span');
    letter.textContent=ko;
    const reading=document.createElement('span');
    reading.textContent=rr;
    if(ko===' ')letter.className='word-break';
    letters.push(letter);
    if(readings.length)readings.push(' ');
    readings.push(reading);
  }
  koRow.replaceChildren(...letters);
  rrRow.replaceChildren(...readings);
}
function relatedWord(){
  const group=filters.target?.words||SOUND_WORDS.filter(w=>w.cat===state.current.cat);
  return group[(group.indexOf(state.current)+1)%group.length];
}
function renderSound(){
  const {type,target,theme}=filters;
  const word=state.current;
  $('wordTheme').hidden=!!target;
  $('wordTheme').value=theme;
  $('clearSound').hidden=!target;
  $('chooseSound').textContent=target?soundLabels[type]+' '+target.ko+' · '+target.rr+' ⌄':'選音練習 ⌄';
  $('chooseSound').classList.toggle('selected',!!target);
  renderReading($('soundWord'),$('soundRoman'),word,target?ch=>matchesSound(ch,type,target):null);
  $('soundCard').setAttribute('aria-expanded',String(state.revealed));
  $('soundHint').hidden=state.revealed;
  $('soundAnswer').hidden=!state.revealed;
  $('soundRoman').hidden=!state.revealed;
  $('soundZh').textContent=word.zh;
  $('related').hidden=!state.revealed;
  $('related').open=false;
  if(state.revealed){
    const other=relatedWord();
    renderReading($('relatedKo'),$('relatedRoman'),other);
    $('relatedZh').textContent=other.zh;
  }
}
function toggleSoundAnswer(){
  if(!state.revealed)reveal();
  else {state.revealed=false;renderSound()}
}

function currentPresentation(){const q=state.current; if(!q)return null;
  if(state.mode==='words')return {speech:q.ko};
  if(state.mode==='letters'){
    const word=findWordForLetter(q);
    return {ko:q.ko,roman:q.rr,pronunciation:q.note,word,composition:null,note:q.type==='vowel'?'母音需要和子音排成一個音節：例如 ㅇ + '+q.ko+'。當 ㅇ 放在開頭時不發音。':'子音不能單獨組成正常音節，練習時可以搭配母音 ㅏ。',speech:q.type==='vowel'?String.fromCharCode(0xAC00+(11*21+q.index)*28):q.say||q.ko};
  }
  if(state.mode==='syllables'){
    const c=CONSONANTS.find(x=>x.index===q.l);const v=VOWELS.find(x=>x.index===q.v);const f=FINAL_MAP[q.t];
    const combination=(c?.ko||'')+' + '+(v?.ko||'')+(f?' + '+f[0]:'')+' = '+q.ko;
    return {ko:q.ko,roman:syllableRoman(q),pronunciation:f?'收尾子音 '+f[0]+'（받침）':'子音 ＋ 母音',word:q.word,composition:combination,note:'這是單一音節的入門參考讀法；放進完整單字後，可能發生連音或音變。',speech:q.ko};
  }
}
function render(){
  const words=state.mode==='words',letters=state.mode==='letters';
  document.querySelectorAll('.tab').forEach(b=>{
    const active=b.dataset.mode===state.mode;
    b.classList.toggle('active',active);
    b.setAttribute('aria-pressed',String(active));
  });
  $('letterSettings').hidden=words;
  $('letterRange').hidden=!letters;
  $('finalSetting').hidden=state.mode!=='syllables';
  for(const id of ['wordFilters','soundCard','soundAudio','readNextLabel'])$(id).hidden=!words;
  $('chartOpen').hidden=words;
  $('related').hidden=true;
  $('question').hidden=words||state.revealed;
  $('answer').hidden=words||!state.revealed;
  const main=words?'下一個':!state.started?'開始練習':state.revealed?'下一題':'揭曉答案';
  $('mainBtn').innerHTML=main+' <span aria-hidden="true">→</span>';
  const total=state.deck.length;
  $('cardCount').textContent=state.started?state.index+' / '+total:'共 '+total+' 個'+(letters?'字母':'音節');
  $('skipBtn').hidden=words||!state.started||state.revealed;
  $('shortcuts').hidden=!state.started;
  $('shortcuts').innerHTML=words
    ? '<kbd>Space</kbd> 顯示或隱藏答案 · <kbd>→</kbd> 下一個'
    : '<kbd>Space</kbd> 揭曉／下一題 · <kbd>→</kbd> 略過';
  $('preview').hidden=state.started;
  $('glyph').hidden=!state.started;
  if(!state.started){
    $('questionPrompt').textContent=letters?'先試著念出字母，再揭曉答案':'試著把子音和母音拼成一個音節';
    const tiles=letters?['ㄱ','ㅎ','ㅏ']:['ㄱ','가','ㅏ'];
    $('preview').replaceChildren(...tiles.map(ch=>{
      const span=document.createElement('span');
      span.textContent=ch;
      return span;
    }));
  }else if(words)renderSound();
  else if(!state.revealed){
    $('glyph').textContent=state.current.ko;
    $('questionPrompt').textContent=letters?'這個字母怎麼念？':'試著念出這個音節';
  }else{
    const p=currentPresentation();
    $('focusThis').textContent='練「'+p.ko+'」的單字 ›';
    $('focusThis').hidden=false;
    $('answerGlyph').textContent=p.ko;
    $('roman').textContent=p.roman;
    $('pronunciation').textContent=p.pronunciation;
    $('composition').hidden=!p.composition;
    $('compositionText').textContent=p.composition||'';
    renderReading($('vocabKo'),$('vocabRoman'),p.word);
    $('vocabZh').textContent=p.word.zh;
    $('vocabAudioBtn').setAttribute('aria-label','播放「'+p.word.ko+'」的韓文發音');
  }
  const seen=state.deck.filter(x=>state.seen[key(x)]).length;
  $('todayCount').textContent=state.today===TODAY()?state.todayCount:'0';
  $('seenCount').textContent=seen;
  $('totalCount').textContent='/'+total;
  const progress=total?Math.round(seen/total*100):0;
  $('progressBar').style.width=progress+'%';
  $('progressTrack').setAttribute('aria-valuenow',String(progress));
}
function openLetterFromChart(letter){
  const next={...state.settings};
  // The chart is a full reference, independent of the active practice filter.
  // Selecting an excluded letter opts that letter family into practice.
  if(letter.type==='vowel'){
    if(next.letterFilter==='consonant')next.letterFilter='all';
    if(letter.advanced)next.advancedVowels=true;
  }else{
    if(next.letterFilter==='vowel')next.letterFilter='all';
    if(letter.advanced)next.tenseConsonants=true;
  }
  state.settings=next;
  setSettings();
  persist();
  $('chartDialog').close();
  sessions.delete('syllables');
  changeMode('letters',letter.ko);
  $('card').scrollIntoView({behavior:'smooth',block:'nearest'});
}
function updateChart(){
  const body=$('chartBody');
  body.replaceChildren();
  const currentPractice=new Set(letterPool().map(letter=>letter.ko));
  const groups=[
    {title:'基本母音',letters:VOWELS.filter(x=>!x.advanced),advanced:false},
    {title:'延伸母音',letters:VOWELS.filter(x=>x.advanced),advanced:true},
    {title:'基本子音',letters:CONSONANTS.filter(x=>!x.advanced),advanced:false},
    {title:'緊音子音',letters:CONSONANTS.filter(x=>x.advanced),advanced:true}
  ];
  const summary=document.createElement('p');
  summary.className='chart-summary';
  summary.textContent='完整 40 個字母 · 目前練習 '+currentPractice.size+' 個';
  body.append(summary);
  for(const group of groups){
    const section=document.createElement('section');
    section.className='chart-section';
    const head=document.createElement('div');
    head.className='chart-section-heading';
    const title=document.createElement('h3');
    title.textContent=group.title+' · '+group.letters.length;
    head.append(title);
    if(group.advanced){
      const tag=document.createElement('span');
      tag.className='chart-advanced-label';
      tag.textContent='延伸學習';
      head.append(tag);
    }
    section.append(head);
    const grid=document.createElement('div');
    grid.className='chart-grid';
    for(const x of group.letters){
      const btn=document.createElement('button');
      btn.type='button';
      const glyph=document.createElement('span');
      glyph.textContent=x.ko;
      const roman=document.createElement('small');
      roman.textContent=x.rr;
      btn.append(glyph,roman);
      const inPractice=currentPractice.has(x.ko);
      btn.title=(inPractice?'練習 ':'加入練習並查看 ')+x.ko;
      btn.setAttribute('aria-label',btn.title);
      btn.classList.toggle('seen',!!state.seen['letters:'+x.ko]);
      btn.classList.toggle('current',state.mode==='letters'&&state.current?.ko===x.ko);
      btn.classList.toggle('not-in-practice',!inPractice);
      btn.addEventListener('click',()=>openLetterFromChart(x));
      grid.append(btn);
    }
    section.append(grid);
    body.append(section);
  }
}
function speakKorean(text){
  if(!text||!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window))return;
  try{
    speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(text);
    utterance.lang='ko-KR';
    utterance.rate=.75;
    const voice=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith('ko'));
    if(voice)utterance.voice=voice;
    speechSynthesis.speak(utterance);
  }catch(e){console.warn('Speech synthesis unavailable:',e)}
}
function playAudio(){const p=currentPresentation();if(p)speakKorean(p.speech)}
function playWordAudio(){if(!state.revealed)return;const p=currentPresentation();if(p?.word?.ko)speakKorean(p.word.ko)}
function setSettings(){
  for(const id of Object.keys(defaults)){
    if(id==='letterFilter')$(id).value=state.settings[id];
    else $(id).checked=id==='random'?isRandom():!!state.settings[id];
  }
}
function closeSettings(){$('settings').hidden=true;$('settingBtn').setAttribute('aria-expanded','false')}
function showSettings(){const target=$('settings').hidden;$('settings').hidden=!target;$('settingBtn').setAttribute('aria-expanded',String(target))}
function showHelp(){if(typeof $('helpDialog').showModal==='function')$('helpDialog').showModal();else $('helpDialog').setAttribute('open','')}
function closeHelp(){$('helpDialog').close?.();$('helpDialog').removeAttribute('open')}
function initialize(){
  function openFromHash(){
    const hash=window.location.hash;
    if(hash==='#focus')selectSound('onset','ㄱ');
    else changeMode(hash==='#words'?'words':hash==='#syllables'?'syllables':'letters');
  }
  openFromHash();
  window.addEventListener('hashchange',openFromHash);
  $('wordTheme').addEventListener('change',e=>changeMode('words',null,{theme:e.target.value}));
  $('chooseSound').addEventListener('click',()=>{
    showSounds(filters.type||'onset');
    $('soundDialog').showModal();
  });
  document.querySelectorAll('#soundTypes button').forEach(btn=>btn.addEventListener('click',()=>showSounds(btn.dataset.type)));
  $('soundClose').addEventListener('click',()=>$('soundDialog').close());
  $('soundDialog').addEventListener('click',e=>{if(e.target===$('soundDialog'))$('soundDialog').close()});
  $('clearSound').addEventListener('click',()=>{changeMode('words');$('wordTheme').focus()});
  $('focusThis').addEventListener('click',()=>{
    selectSound(soundForCard(),state.current.ko);
    $('soundCard').focus({preventScroll:true});
    document.querySelector('.topbar')?.scrollIntoView({block:'nearest'});
  });
  $('relatedAudio').addEventListener('click',()=>speakKorean(relatedWord().ko));
  $('soundCard').addEventListener('click',toggleSoundAnswer);
  $('readNext').addEventListener('change',e=>{
    filters.readNext=e.target.checked;
    if(filters.readNext)playAudio();
    else window.speechSynthesis?.cancel();
  });
  $('soundAudio').addEventListener('click',playAudio);
  $('mainBtn').addEventListener('click',action);
  $('skipBtn').addEventListener('click',nextQuestion);
  $('audioBtn').addEventListener('click',playAudio);
  $('vocabAudioBtn').addEventListener('click',playWordAudio);
  document.querySelectorAll('.tab').forEach(btn=>btn.addEventListener('click',()=>{if(state.mode!==btn.dataset.mode)changeMode(btn.dataset.mode)}));
  for(const id of Object.keys(defaults))$(id).addEventListener('change',changeSettings);
  $('settingBtn').addEventListener('click',showSettings);
  $('closeSettings').addEventListener('click',closeSettings);
  document.addEventListener('pointerdown',ev=>{if(!$('settingWrap').contains(ev.target))closeSettings()});
  $('chartOpen').addEventListener('click',()=>{closeSettings();updateChart();$('chartDialog').showModal()});
  $('chartClose').addEventListener('click',()=>$('chartDialog').close());
  $('chartDialog').addEventListener('click',ev=>{if(ev.target===$('chartDialog'))$('chartDialog').close()});
  $('helpBtn').addEventListener('click',showHelp);
  $('closeHelp').addEventListener('click',closeHelp);
  $('helpStart').addEventListener('click',closeHelp);
  $('helpDialog').addEventListener('click',ev=>{if(ev.target===$('helpDialog'))closeHelp()});
  const unavailable=!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window);
  $('relatedAudio').disabled=unavailable;
  $('soundAudio').disabled=unavailable;
  $('readNext').disabled=unavailable;
  $('audioBtn').disabled=unavailable;
  $('vocabAudioBtn').disabled=unavailable;
  document.addEventListener('keydown',ev=>{
    if(ev.key==='Escape'){closeSettings();return}
    if(ev.altKey||ev.ctrlKey||ev.metaKey||ev.repeat||$('helpDialog').open||$('chartDialog').open||$('soundDialog').open||!$('settings').hidden)return;
    if(ev.target.closest?.('input,select,textarea,[contenteditable="true"]'))return;
    if(ev.key==='ArrowRight'&&state.started){ev.preventDefault();nextQuestion();return}
    if(state.mode==='words'){
      if(ev.code==='Space'&&!ev.target.closest?.('button,a,summary')){ev.preventDefault();toggleSoundAnswer();return}
    }
    if(ev.target.closest?.('a,summary,button'))return;
    if(ev.code==='Space'||ev.key==='Enter'){ev.preventDefault();action()}
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initialize);else initialize();
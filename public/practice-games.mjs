// Practice games: pure data builders, spaced review scheduling and garden rewards.
// Everything here is DOM-free so it can be unit tested with `node --test`.
import { tokenizePhrase, wordMeanings, characterMeanings } from './word-study.mjs?v=20261127-lesson12';
import { transcriptPinyin } from './transcript-pinyin.mjs';
import { buildWorkbookHomework } from './workbook-homework.mjs?v=20261127-lesson12';

const HAN = /\p{Script=Han}/u;
const hanChars = text => Array.from(String(text || '')).filter(char => HAN.test(char));
// Grammar particles make poor "what does this mean?" cards for young children.
const SKIP_CHARS = new Set(['了', '的', '吗', '么', '儿', '呢', '啊']);

export const GAME_LIST = [
  { id: 'review', icon: '🔁', title: '今日复习', english: 'Daily Review', group: 'remember', recommended: true,
    blurb: 'A short mix of words that are due today. Missed words come back sooner; known words wait longer.' },
  { id: 'match', icon: '🃏', title: '翻牌配对', english: 'Memory Match', group: 'remember',
    blurb: 'Flip two cards to pair each Chinese word with its meaning.' },
  { id: 'flash', icon: '⚡', title: '快闪', english: 'Speed Round', group: 'remember',
    blurb: 'A character flashes up. Pick its meaning before the timer runs out.' },
  { id: 'radical', icon: '🧺', title: '部首分类', english: 'Radical Sorting', group: 'characters', recommended: true,
    blurb: 'Put each character into the basket of its radical: 艹, 木, 禾, 口…' },
  { id: 'lookalike', icon: '🔍', title: '找不同', english: 'Spot the Difference', group: 'characters', recommended: true,
    blurb: 'Choose the right character from look-alikes such as 瓜 / 爪 and 禾 / 木.' },
  { id: 'write', icon: '✍️', title: '默写', english: 'Write from Memory', group: 'characters',
    blurb: 'Write each character with no outline. Every stroke is checked.' },
  { id: 'dictation', icon: '👂', title: '听写', english: 'Dictation', group: 'listening', recommended: true,
    blurb: 'Hear a word, then write it stroke by stroke, just like the weekly 听写 test.' },
  { id: 'echo', icon: '🎙', title: '跟读', english: 'Echo Reading', group: 'listening',
    blurb: 'Listen, record yourself, then compare your voice with the model.' },
  { id: 'tone', icon: '🎵', title: '声调分类', english: 'Tone Sorting', group: 'listening',
    blurb: 'Hear a word and choose the tone of the highlighted character.' },
  { id: 'reading', icon: '📖', title: '阅读理解', english: 'Read & Answer', group: 'reading',
    blurb: 'Read the passage, then answer who / what / where questions.' },
  { id: 'sequence', icon: '🔢', title: '排顺序', english: 'Story Order', group: 'reading',
    blurb: 'Put the story pictures and sentences in the right order.' },
  { id: 'sentence', icon: '🧩', title: '造句', english: 'Make a Sentence', group: 'reading',
    blurb: 'Pick who + 要 + what to build your own sentences. Every sensible sentence counts.' },
];

export const GAME_GROUPS = [
  { id: 'remember', title: 'Remember words', chinese: '记住词语' },
  { id: 'characters', title: 'Understand characters', chinese: '认识汉字' },
  { id: 'listening', title: 'Listen & speak', chinese: '听和说' },
  { id: 'reading', title: 'Read & understand', chinese: '读和想' },
];

// ---------- Random helpers ----------
export function seededRandom(seed = 1) {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle(items, rng = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
// Shuffle, but never leave the list in its original order (so ordering games are never pre-solved).
function shuffleUnsolved(items, rng) {
  if (items.length < 2) return [...items];
  for (let attempt = 0; attempt < 8; attempt++) {
    const result = shuffle(items, rng);
    if (result.some((item, index) => item !== items[index])) return result;
  }
  return [...items.slice(1), items[0]];
}

// ---------- Dates ----------
export function todayKey(date = new Date()) {
  const pad = value => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
export function addDays(key, days) {
  const [year, month, day] = key.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return date.toISOString().slice(0, 10);
}

// ---------- Vocabulary ----------
function syllablesFor(text, pinyin) {
  const chars = hanChars(text);
  const parts = String(pinyin || '').split(/\s+/).filter(Boolean);
  return parts.length === chars.length ? parts : chars.map(char => transcriptPinyin(char));
}

export function lessonVocabulary(lesson) {
  const words = new Map();
  const characters = new Map();
  const addWord = (text, pinyin, meaning) => {
    if (!text || words.has(text) || hanChars(text).length < 2) return;
    const finalMeaning = meaning || wordMeanings[text];
    if (!finalMeaning) return;
    words.set(text, { key: `w:${text}`, kind: 'word', text, pinyin: pinyin || transcriptPinyin(text), meaning: finalMeaning, lesson: lesson.number });
  };
  const addChar = (text, pinyin, meaning) => {
    if (!text || characters.has(text) || SKIP_CHARS.has(text)) return;
    const finalMeaning = meaning || characterMeanings[text];
    if (!finalMeaning) return;
    characters.set(text, { key: `c:${text}`, kind: 'char', text, pinyin: pinyin || transcriptPinyin(text), meaning: finalMeaning, lesson: lesson.number });
  };
  const studyChars = lesson.study?.characters || [];
  for (const item of studyChars) addChar(item.char, item.pinyin, item.meaning);
  for (const phrase of lesson.phrases || []) {
    for (const token of tokenizePhrase(phrase.chinese, phrase.pinyin)) {
      if (!token.isChinese) continue;
      const chars = hanChars(token.text);
      if (chars.length > 1) addWord(token.text, token.pinyin, token.meaning);
      if (!studyChars.length) {
        const syllables = syllablesFor(token.text, token.pinyin);
        chars.forEach((char, index) => addChar(char, chars.length === 1 ? token.pinyin : syllables[index]));
      }
    }
  }
  for (const group of lesson.study?.readAloud || []) for (const word of group.words || []) addWord(word);
  return { characters: [...characters.values()], words: [...words.values()] };
}

export function lessonPool(lesson) {
  const { characters, words } = lessonVocabulary(lesson);
  return [...characters, ...words];
}

// All vocabulary from lesson 1 up to `upTo`, newest lesson first, without duplicates.
export function cumulativePool(book, upTo) {
  const seen = new Set();
  const pool = [];
  const lessons = book.lessons.filter(item => item.number <= upTo).sort((a, b) => b.number - a.number);
  for (const lesson of lessons) for (const item of lessonPool(lesson)) {
    if (seen.has(item.text)) continue;
    seen.add(item.text);
    pool.push(item);
  }
  return pool;
}

// Vocabulary up to a lesson plus any extra character/word that was missed in a game (e.g. radical-basket characters).
export function reviewPool(book, upTo, store = {}) {
  const pool = cumulativePool(book, upTo);
  const known = new Set(pool.map(item => item.key));
  for (const key of Object.keys(store)) {
    if (known.has(key)) continue;
    const text = key.slice(2);
    const meaning = key.startsWith('c:') ? characterMeanings[text] : wordMeanings[text];
    if (!meaning || !HAN.test(text)) continue;
    pool.push({ key, kind: key.startsWith('c:') ? 'char' : 'word', text, pinyin: transcriptPinyin(text), meaning, lesson: 0 });
  }
  return pool;
}

function pickDistractors(item, pool, count, rng, field) {
  const used = new Set([item[field]]);
  const ranked = shuffle(pool.filter(other => other.key !== item.key), rng)
    .sort((a, b) => Number(b.kind === item.kind) - Number(a.kind === item.kind));
  const picks = [];
  for (const other of ranked) {
    if (picks.length >= count) break;
    if (!other[field] || used.has(other[field])) continue;
    used.add(other[field]);
    picks.push(other[field]);
  }
  return picks;
}

// ---------- Spaced review (Leitner boxes) ----------
// Box n waits BOX_INTERVALS[n] days before it is due again.
export const BOX_INTERVALS = [0, 0, 1, 3, 7, 14];

export function normalizeReviewStore(raw) {
  const store = {};
  if (!raw || typeof raw !== 'object') return store;
  for (const [key, value] of Object.entries(raw)) {
    if (!/^[cw]:/.test(key) || !value || typeof value !== 'object') continue;
    const box = Math.max(1, Math.min(5, Number.parseInt(value.box, 10) || 1));
    const due = /^\d{4}-\d{2}-\d{2}$/.test(value.due) ? value.due : '1970-01-01';
    store[key] = { box, due, seen: Math.max(0, Number.parseInt(value.seen, 10) || 0), lapses: Math.max(0, Number.parseInt(value.lapses, 10) || 0) };
  }
  return store;
}

export function gradeReview(store, key, correct, today) {
  const previous = store[key] || { box: 0, due: today, seen: 0, lapses: 0 };
  const box = correct ? Math.min(5, Math.max(1, previous.box + 1)) : 1;
  return {
    ...store,
    [key]: { box, due: addDays(today, correct ? BOX_INTERVALS[box] : 0), seen: previous.seen + 1, lapses: previous.lapses + (correct ? 0 : 1) },
  };
}

export function reviewQueue(pool, store, today, { limit = 10, newLimit = 4, focusLesson = null } = {}) {
  const due = pool.filter(item => store[item.key] && store[item.key].due <= today)
    .sort((a, b) => store[a.key].box - store[b.key].box || store[b.key].lapses - store[a.key].lapses);
  const fresh = pool.filter(item => !store[item.key])
    .sort((a, b) => Number(b.lesson === focusLesson) - Number(a.lesson === focusLesson) || b.lesson - a.lesson);
  const picks = due.slice(0, limit);
  picks.push(...fresh.slice(0, Math.max(0, Math.min(newLimit, limit - picks.length))));
  return { items: picks, dueCount: due.length, newCount: Math.min(newLimit, fresh.length) };
}

export function buildReviewSession(pool, store, today, { limit = 10, newLimit = 4, focusLesson = null, rng = Math.random } = {}) {
  let { items } = reviewQueue(pool, store, today, { limit, newLimit, focusLesson });
  let bonus = false;
  if (items.length < 5) {
    // Nothing (or little) is due: offer extra practice with the words seen longest ago.
    bonus = items.length === 0;
    const extra = pool.filter(item => !items.includes(item))
      .sort((a, b) => (store[a.key]?.due || '').localeCompare(store[b.key]?.due || ''));
    items = [...items, ...extra.slice(0, 5 - items.length)];
  }
  const questions = shuffle(items, rng).map((item, index) => {
    const box = store[item.key]?.box || 0;
    const kind = box <= 1 ? 'meaning' : ['listen', 'reverse', 'meaning'][(box + index) % 3];
    if (kind === 'meaning') {
      return { key: item.key, item, kind, answer: item.meaning, options: shuffle([item.meaning, ...pickDistractors(item, pool, 3, rng, 'meaning')], rng) };
    }
    return { key: item.key, item, kind, answer: item.text, options: shuffle([item.text, ...pickDistractors(item, pool, 3, rng, 'text')], rng) };
  });
  return { questions, bonus };
}

// ---------- Garden rewards ----------
export const PLANT_STAGES = ['🟫', '🌱', '🌿', '🌷', '🌻'];
export function normalizeGarden(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const days = {};
  for (const [key, value] of Object.entries(source.days || {})) {
    const count = Number.parseInt(value, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(key) && count > 0) days[key] = Math.min(count, 999);
  }
  const badges = {};
  for (const game of GAME_LIST) {
    const count = Number.parseInt(source.badges?.[game.id], 10);
    if (count > 0) badges[game.id] = Math.min(count, 9999);
  }
  return { days, badges, total: Object.values(badges).reduce((sum, value) => sum + value, 0) };
}
export function recordGameFinished(garden, gameId, today) {
  const next = normalizeGarden(garden);
  next.days[today] = (next.days[today] || 0) + 1;
  next.badges[gameId] = (next.badges[gameId] || 0) + 1;
  next.total += 1;
  return next;
}
export function gardenStreak(garden, today) {
  let day = garden.days[today] ? today : addDays(today, -1);
  let streak = 0;
  while (garden.days[day]) { streak++; day = addDays(day, -1); }
  return streak;
}
export const plantFor = count => PLANT_STAGES[Math.max(0, Math.min(PLANT_STAGES.length - 1, count))];
export function gardenWeek(garden, today) {
  const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return Array.from({ length: 7 }, (_, index) => {
    const date = addDays(today, index - 6);
    const count = garden.days[date] || 0;
    const [y, m, d] = date.split('-').map(Number);
    return { date, count, plant: plantFor(count), label: names[new Date(Date.UTC(y, m - 1, d)).getUTCDay()], isToday: date === today };
  });
}

// ---------- Memory match & speed round ----------
export function buildMatchGame(lesson, rng = Math.random, pairs = 6) {
  const pool = lessonPool(lesson);
  const seenMeaning = new Set();
  const chosen = shuffle(pool, rng).filter(item => !seenMeaning.has(item.meaning) && seenMeaning.add(item.meaning)).slice(0, pairs);
  const cards = chosen.flatMap(item => [
    { id: `${item.key}:h`, pair: item.key, face: 'hanzi', text: item.text, pinyin: item.pinyin },
    { id: `${item.key}:m`, pair: item.key, face: 'meaning', text: item.meaning, hanzi: item.text },
  ]);
  return { pairs: chosen, cards: shuffle(cards, rng) };
}

export function buildFlashRound(lesson, rng = Math.random, count = 10, book = null) {
  const pool = lessonPool(lesson);
  const distractorPool = book ? cumulativePool(book, 12) : pool;
  const order = [];
  while (order.length < count && pool.length) order.push(...shuffle(pool, rng));
  return order.slice(0, count).map(item => ({
    item, answer: item.meaning,
    options: shuffle([item.meaning, ...pickDistractors(item, distractorPool, 2, rng, 'meaning')], rng),
  }));
}

// ---------- Radical sorting ----------
// Radicals as listed in modern children's dictionaries; ambiguous characters (和, 季…) are left out.
export const RADICAL_GROUPS = {
  艹: { name: '草字头', english: 'grass top', chars: ['芽', '苗', '花', '草', '茶', '菜'] },
  木: { name: '木字旁', english: 'tree / wood', chars: ['树', '果', '校', '本', '林', '机'] },
  禾: { name: '禾木旁', english: 'grain', chars: ['种', '秋', '科'] },
  口: { name: '口字旁', english: 'mouth', chars: ['吧', '吗', '哪', '叫', '吃', '唱', '喂', '吹', '听', '呢'] },
  氵: { name: '三点水', english: 'water', chars: ['汉', '河', '流', '洗', '澡', '游', '江', '湖', '泳', '没', '泥', '海', '洋', '活'] },
  讠: { name: '言字旁', english: 'speech', chars: ['说', '语', '讲', '请', '谢', '谁', '话', '读', '认'] },
  亻: { name: '单人旁', english: 'person', chars: ['你', '他', '们', '作', '什', '伸', '做', '件', '住', '休'] },
  扌: { name: '提手旁', english: 'hand', chars: ['拾', '打', '找', '把', '拍'] },
  女: { name: '女字旁', english: 'woman', chars: ['好', '妈', '奶', '她', '姐', '妹'] },
  日: { name: '日字旁', english: 'sun', chars: ['明', '星', '是', '春', '早', '晚', '时'] },
  月: { name: '月字旁', english: 'moon / body', chars: ['朋', '脑', '期', '腰', '服'] },
  辶: { name: '走之底', english: 'walking', chars: ['这', '远', '还', '进', '近', '送'] },
  宀: { name: '宝盖头', english: 'roof', chars: ['它', '字', '家'] },
  囗: { name: '国字框', english: 'enclosing box', chars: ['国', '园', '四', '回'] },
  夕: { name: '夕字旁', english: 'evening', chars: ['名', '多', '外'] },
  方: { name: '方字旁', english: 'square; direction', chars: ['旅', '放'] },
  忄: { name: '竖心旁', english: 'heart; feelings', chars: ['快', '怕', '忙'] },
  灬: { name: '四点底', english: 'fire dots', chars: ['点', '热', '照'] },
};
const radicalOf = char => Object.keys(RADICAL_GROUPS).find(radical => RADICAL_GROUPS[radical].chars.includes(char));

export function buildRadicalSort(lesson, rng = Math.random, { buckets: bucketCount = 4, perBucket = 3 } = {}) {
  const lessonChars = [...new Set([...lessonVocabulary(lesson).characters.map(item => item.text), ...hanChars(lesson.text)])];
  const counts = new Map();
  for (const char of lessonChars) {
    const radical = radicalOf(char);
    if (radical) counts.set(radical, (counts.get(radical) || 0) + 1);
  }
  const preferred = (lesson.study?.radicals || []).map(item => item.radical).filter(radical => RADICAL_GROUPS[radical]);
  const ranked = [...new Set([...preferred, ...[...counts.entries()].sort((a, b) => b[1] - a[1]).map(([radical]) => radical), '氵', '口', '讠', '亻'])];
  const radicals = ranked.slice(0, bucketCount);
  const tiles = radicals.flatMap(radical => {
    const group = RADICAL_GROUPS[radical];
    const fromLesson = group.chars.filter(char => lessonChars.includes(char));
    const others = shuffle(group.chars.filter(char => !fromLesson.includes(char)), rng);
    return [...fromLesson, ...others].slice(0, perBucket).map(char => ({
      char, radical, pinyin: transcriptPinyin(char), meaning: characterMeanings[char] || '', fromLesson: fromLesson.includes(char),
    }));
  });
  return {
    buckets: radicals.map(radical => ({ radical, name: RADICAL_GROUPS[radical].name, english: RADICAL_GROUPS[radical].english })),
    tiles: shuffle(tiles, rng),
  };
}

// ---------- Spot the difference ----------
export const LOOKALIKE_SETS = [
  { lessons: [10], answer: '瓜', options: ['瓜', '爪'], before: '西', after: '', english: 'watermelon', tip: '瓜 (guā, melon) has a small hook and dot inside, like a seed. 爪 (zhuǎ, claw) has no dot.' },
  { lessons: [10], answer: '禾', options: ['禾', '木'], before: '', after: '苗', english: 'seedling', tip: '禾 (hé) has a short slanted stroke 丿 on top, like a drooping ear of grain. 木 (mù, tree) does not.' },
  { lessons: [10], answer: '吧', options: ['吧', '巴', '把'], before: '走', after: '', english: 'let’s go', tip: '吧 has 口 (mouth) because it is a word you say. 巴 has no mouth, and 把 has a hand 扌.' },
  { lessons: [10], answer: '发', options: ['发', '友'], before: '', after: '芽', english: 'to sprout', tip: '发 (fā) has a dot 丶 at the top right. 友 (yǒu, friend) has no dot.' },
  { lessons: [10], answer: '芽', options: ['芽', '牙'], before: '发', after: '', english: 'to sprout', tip: 'A sprout is a plant, so 芽 has the grass top 艹 over 牙 (yá, tooth).' },
  { lessons: [10], answer: '苗', options: ['苗', '田'], before: '禾', after: '', english: 'seedling', tip: '苗 = 艹 + 田: grass growing out of a field. 田 alone means field.' },
  { lessons: [10], answer: '树', options: ['树', '对', '村'], before: '果', after: '', english: 'fruit tree', tip: '树 = 木 + 又 + 寸. 对 has no 木, and 村 (village) has no 又 in the middle.' },
  { lessons: [10], answer: '种', options: ['种', '中', '秋'], before: '', after: '子', english: 'seed', tip: '种 = 禾 + 中: grain 禾 on the left. Without 禾 it is just 中 (middle); 秋 has 火 on the right.' },
  { lessons: [10], answer: '要', options: ['要', '西'], before: '我', after: '种瓜。', english: 'I want to plant melons.', tip: '要 = 覀 + 女. 西 (xī, west) has no 女 underneath.' },
  { lessons: [1, 2], answer: '字', options: ['字', '子'], before: '汉', after: '', english: 'Chinese character', tip: '字 has a roof 宀 over 子.' },
  { lessons: [1, 4], answer: '在', options: ['在', '再'], before: '我', after: '中文学校学习。', english: 'I study at Chinese school.', tip: '在 (zài, at) has 土 inside. 再 (zài, again) sounds the same but means “again”.' },
  { lessons: [2], answer: '本', options: ['本', '木'], before: '', after: '子', english: 'notebook', tip: '本 has an extra short line across the bottom of 木.' },
  { lessons: [3], answer: '朋', options: ['朋', '明'], before: '', after: '友', english: 'friend', tip: '朋 is two 月 side by side. 明 (bright) is 日 + 月.' },
  { lessons: [3], answer: '天', options: ['天', '夫'], before: '今', after: '', english: 'today', tip: 'In 夫 the middle line pokes up through the top. In 天 it does not.' },
  { lessons: [4], answer: '谢', options: ['谢', '射'], before: '', after: '谢', english: 'thank you', tip: '谢 has 讠 (speech) because you say thank you.' },
  { lessons: [5], answer: '买', options: ['买', '卖'], before: '', after: '东西', english: 'to go shopping', tip: '买 (mǎi, buy) has no 十 on top. 卖 (mài, sell) has 十 on top.' },
  { lessons: [7], answer: '手', options: ['手', '毛'], before: '双', after: '', english: 'both hands', tip: 'The bottom of 手 hooks to the left. The bottom of 毛 (hair) curves to the right.' },
  { lessons: [8, 9], answer: '白', options: ['白', '百'], before: '明', after: '', english: 'to understand', tip: '百 (hundred) has an extra line on top of 白.' },
  { lessons: [9], answer: '河', options: ['河', '何'], before: '', after: '水', english: 'river water', tip: '河 has water 氵. 何 has a person 亻.' },
  { lessons: [11], answer: '江', options: ['江', '红', '汪'], before: '长', after: '', english: 'Yangtze River', tip: '江 = 氵 + 工. 红 (red) has silk 纟 instead of water.' },
  { lessons: [11], answer: '古', options: ['古', '告'], before: '', after: '老', english: 'ancient', tip: '古 (gǔ) = 十 + 口. 告 (gào, to tell) has an extra 丿 and line on top.' },
  { lessons: [11], answer: '国', options: ['国', '园'], before: '中', after: '', english: 'China', tip: '国 has 玉 inside the box. 园 (yuán, park) has 元 inside.' },
  { lessons: [11], answer: '条', options: ['条', '冬'], before: '一', after: '河', english: 'one river', tip: '条 has 朩 under 夂. 冬 (dōng, winter) has two little dots ⺀ instead.' },
  { lessons: [11], answer: '名', options: ['名', '多'], before: '', after: '字', english: 'name', tip: '名 = 夕 + 口. 多 (duō, many) is two 夕 stacked up.' },
  { lessons: [11], answer: '它', options: ['它', '他'], before: '', after: '们', english: 'they (rivers, animals, things)', tip: 'Both say tā! 它 (it) has the roof 宀 and is for animals and things. 他 (he) has the person radical 亻.' },
  { lessons: [11], answer: '最', options: ['最', '取'], before: '', after: '长', english: 'longest', tip: '最 has 曰 sitting on top of 取.' },
  { lessons: [11], answer: '母', options: ['母', '每'], before: '', after: '亲', english: 'mother', tip: '母 (mǔ) has two dots inside. 每 (měi, every) has 𠂉 on top.' },
  { lessons: [11], answer: '亲', options: ['亲', '新'], before: '母', after: '', english: 'mother', tip: '亲 = 立 + 朩. 新 (xīn, new) adds 斤 on the right.' },
  { lessons: [11], answer: '从', options: ['从', '双'], before: '', after: '西流到东', english: 'flow from west to east', tip: '从 is two people 人 side by side. 双 (shuāng, pair) is two hands 又.' },
  { lessons: [11], answer: '着', options: ['着', '看'], before: '写', after: '字', english: 'writing characters', tip: '着 has the sheep top ⺶ over 目. 看 (kàn, look) has a hand over 目.' },
  { lessons: [11], answer: '华', options: ['华', '化'], before: '中', after: '', english: 'China (the Chinese nation)', tip: '华 = 化 + 十 underneath.' },
  { lessons: [11], answer: '长', options: ['长', '张'], before: '', after: '江', english: 'Yangtze River', tip: '长 (cháng, long) stands alone. 张 (zhāng) adds a bow 弓 on the left.' },
  { lessons: [12], answer: '泳', options: ['泳', '冰', '永'], before: '游', after: '', english: 'to swim', tip: '泳 has three water drops 氵. 冰 (bīng, ice) has only two, and 永 has none.' },
  { lessons: [12], answer: '旅', options: ['旅', '放', '族'], before: '', after: '游', english: 'to travel', tip: '旅 and 放 both start with 方, but the right sides are different. 族 has an arrow 矢 at the bottom right.' },
  { lessons: [12], answer: '物', options: ['物', '务'], before: '动', after: '', english: 'animal', tip: 'Both say wù! 物 (thing) has the cow radical 牛. 务 (task) is 夂 + 力, as in 家务.' },
  { lessons: [12], answer: '务', options: ['务', '条', '各'], before: '家', after: '活儿', english: 'housework', tip: '务 = 夂 + 力 (strength). 条 has 朩 underneath, and 各 has 口.' },
  { lessons: [12], answer: '以', options: ['以', '从'], before: '放假', after: '后', english: 'after school breaks up', tip: '以 starts with a hooked stroke 𠄌 and a dot. 从 is two people 人 side by side.' },
  { lessons: [12], answer: '公', options: ['公', '工'], before: '', after: '园', english: 'park', tip: 'Both say gōng! 公 (public) is 八 over 厶. 工 (work) is used in 工作.' },
  { lessons: [12], answer: '快', options: ['快', '块', '决'], before: '', after: '乐', english: 'happy', tip: '快 has the heart radical 忄 because it is a feeling. 块 has earth 土, and 决 has ice 冫.' },
  { lessons: [12], answer: '乐', options: ['乐', '东', '车'], before: '快', after: '', english: 'happy', tip: '乐 has 5 strokes and starts with a slanted 丿. 东 (east) starts with a flat 一.' },
  { lessons: [12], answer: '活', options: ['活', '话', '舌'], before: '生', after: '', english: 'life', tip: '活 has water 氵. 话 (speech) has 讠, and 舌 alone means tongue.' },
  { lessons: [12], answer: '海', options: ['海', '每', '梅'], before: '', after: '洋', english: 'ocean', tip: 'The sea is water, so 海 = 氵 + 每. 梅 (plum) has a tree 木.' },
  { lessons: [12], answer: '洋', options: ['洋', '羊', '样'], before: '海', after: '', english: 'ocean', tip: '洋 = 氵 + 羊. 羊 alone is a sheep, and 样 has a tree 木.' },
  { lessons: [12], answer: '帮', options: ['帮', '邦'], before: '', after: '妈妈', english: 'to help Mum', tip: '帮 has a cloth 巾 underneath 邦.' },
  { lessons: [12], answer: '点', options: ['点', '占', '店'], before: '一', after: '儿', english: 'a little', tip: '点 = 占 + four dots 灬 underneath. 店 (shop) has a roof 广.' },
  { lessons: [12], answer: '假', options: ['假', '做'], before: '放', after: '', english: 'to have a holiday', tip: 'Both start with a person 亻. 假 has 叚 on the right; 做 has 古 and 攵.' },
  { lessons: [12], answer: '园', options: ['园', '圆'], before: '动物', after: '', english: 'zoo', tip: '园 (garden, park) has 元 inside. 圆 (round) has 员 inside.' },
];

export function buildLookalikeRound(lesson, rng = Math.random, count = 8) {
  const own = LOOKALIKE_SETS.filter(set => set.lessons.includes(lesson.number));
  const earlier = shuffle(LOOKALIKE_SETS.filter(set => !own.includes(set) && Math.min(...set.lessons) < lesson.number), rng);
  const sets = [...own];
  const spell = buildWorkbookHomework(lesson).cards.find(card => card.type === 'spell');
  if (spell && !sets.some(set => set.before + set.answer + set.after === spell.answer)) {
    sets.push({ lessons: [lesson.number], answer: spell.answer, options: spell.options, before: '', after: '', english: spell.clue || wordMeanings[spell.answer] || '', tip: `Workbook check: only “${spell.answer}” is the real word. Look carefully at every part.`, whole: true });
  }
  const limit = Math.max(count, sets.length);
  sets.push(...earlier);
  return sets.slice(0, limit).map(set => {
    const sentence = set.before + set.answer + set.after;
    return { ...set, sentence, pinyin: transcriptPinyin(sentence), options: shuffle(set.options, rng) };
  });
}

// ---------- Write from memory & dictation ----------
export function buildWriteRound(lesson, rng = Math.random, count = 8) {
  const { characters } = lessonVocabulary(lesson);
  const list = lesson.study?.characters?.length ? characters : shuffle(characters, rng);
  return list.slice(0, count);
}

const DICTATION_WORDS = {
  10: ['种子', '发芽', '禾苗', '果树', '西瓜', '种花', '走吧', '树苗'],
  11: ['长江', '黄河', '中国', '古老', '名字', '母亲', '它们', '中华'],
  12: ['放假', '以后', '旅游', '动物', '海洋', '公园', '游泳', '快乐'],
};
export function buildDictationRound(lesson, rng = Math.random, count = 6) {
  const words = lessonVocabulary(lesson).words;
  const curated = (DICTATION_WORDS[lesson.number] || []).map(text => words.find(item => item.text === text)
    || { key: `w:${text}`, kind: 'word', text, pinyin: transcriptPinyin(text), meaning: wordMeanings[text] || '', lesson: lesson.number });
  const extra = shuffle(words.filter(item => hanChars(item.text).length <= 3 && !curated.some(c => c.text === item.text)), rng);
  const list = [...curated, ...extra].slice(0, count);
  if (list.length < count) {
    // Short lessons: practise the lesson's single characters as well.
    list.push(...lessonVocabulary(lesson).characters.filter(item => !list.includes(item)).slice(0, count - list.length));
  }
  return list.map(item => ({ ...item, chars: hanChars(item.text) }));
}

// ---------- Echo reading ----------
export function buildEchoLines(lesson) {
  const lines = (lesson.phrases || []).map(phrase => ({ chinese: phrase.chinese, pinyin: phrase.pinyin, english: phrase.english }));
  for (const line of lesson.study?.reading?.lines || []) lines.push({ chinese: line.chinese, pinyin: line.pinyin, english: line.english });
  return lines;
}

// ---------- Tone sorting ----------
const TONE_MARKS = { 1: 'āēīōūǖ', 2: 'áéíóúǘ', 3: 'ǎěǐǒǔǚ', 4: 'àèìòùǜ' };
export function toneOf(syllable) {
  const text = String(syllable || '').normalize('NFC').toLowerCase();
  for (const [tone, marks] of Object.entries(TONE_MARKS)) if (Array.from(text).some(char => marks.includes(char))) return Number(tone);
  return 5;
}
export const TONE_INFO = [
  null,
  { tone: 1, mark: 'ā', name: '第一声', english: 'high and flat', example: '妈', examplePinyin: 'mā' },
  { tone: 2, mark: 'á', name: '第二声', english: 'rising', example: '麻', examplePinyin: 'má' },
  { tone: 3, mark: 'ǎ', name: '第三声', english: 'dip down then up', example: '马', examplePinyin: 'mǎ' },
  { tone: 4, mark: 'à', name: '第四声', english: 'falling', example: '骂', examplePinyin: 'mà' },
];

export function buildToneRound(lesson, rng = Math.random, count = 10) {
  const sources = [];
  for (const phrase of lesson.phrases || []) {
    for (const token of tokenizePhrase(phrase.chinese, phrase.pinyin)) if (token.isChinese) sources.push({ text: token.text, pinyin: token.pinyin });
  }
  for (const word of lessonVocabulary(lesson).words) sources.push({ text: word.text, pinyin: word.pinyin });
  const seen = new Set();
  const items = [];
  for (const source of sources) {
    const chars = hanChars(source.text);
    const syllables = String(source.pinyin).split(/\s+/).filter(Boolean);
    if (syllables.length !== chars.length) continue;
    const tones = syllables.map(toneOf);
    chars.forEach((char, index) => {
      const tone = tones[index];
      // Skip neutral tones, 一/不 tone changes and 3rd-tone pairs the voice will pronounce differently.
      if (tone === 5 || char === '一' || char === '不' || (tone === 3 && tones[index + 1] === 3)) return;
      const id = `${char}:${tone}`;
      if (seen.has(id)) return;
      seen.add(id);
      items.push({ char, word: source.text, index, pinyin: syllables[index], wordPinyin: syllables.join(' '), tone });
    });
  }
  return shuffle(items, rng).slice(0, count);
}

// ---------- Reading comprehension ----------
const READING = {
  10: [
    {
      title: '春雨', english: 'Spring Rain', useLessonText: true,
      questions: [
        { q: '下雨的声音是什么？', en: 'What sound does the rain make?', answer: '滴答，滴答', options: ['滴答，滴答', '汪汪，汪汪', '喵喵，喵喵'] },
        { q: '种子要做什么？', en: 'What does the seed want to do?', answer: '发芽', options: ['发芽', '开花', '种瓜'] },
        { q: '禾苗要怎么样？', en: 'What does the seedling want?', answer: '长大', options: ['长大', '发芽', '开花'] },
        { q: '谁要开花？', en: 'Who wants to bloom?', answer: '果树', options: ['果树', '禾苗', '种子'] },
        { q: '小朋友要种什么？', en: 'What does the child want to plant?', answer: '瓜', options: ['瓜', '树', '草'] },
      ],
    },
    {
      title: '种子', english: 'Seeds', useReading: true,
      questions: [
        { q: '小种子睡在哪里？', en: 'Where does the little seed sleep?', answer: '泥巴里', options: ['泥巴里', '树上', '水里'] },
        { q: '小种子钻出泥巴看什么？', en: 'What does the seed look at when it pokes out?', answer: '看天、看地', options: ['看天、看地', '看书', '看月亮'] },
        { q: '小种子怕不怕风吹雨打？', en: 'Is the little seed afraid of wind and rain?', answer: '不怕', options: ['不怕', '很怕'] },
        { q: '小种子长成了什么？', en: 'What does the seed grow into?', answer: '小树苗', options: ['小树苗', '小鸟', '小鱼'] },
        { q: '最后，它开花又结什么？', en: 'At the end, it blooms and bears what?', answer: '瓜', options: ['瓜', '鱼', '书'] },
      ],
    },
  ],
  11: [
    {
      title: '江河', english: 'Rivers', useLessonText: true,
      questions: [
        { q: '中国最长的江叫什么？', en: 'What is China’s longest river called?', answer: '长江', options: ['长江', '黄河', '小河'] },
        { q: '黄河是中国的什么河？', en: 'The Yellow River is China’s what river?', answer: '母亲河', options: ['母亲河', '最长的河', '小河'] },
        { q: '长江和黄河从哪里流到哪里？', en: 'Which way do the Yangtze and Yellow River flow?', answer: '从西流到东', options: ['从西流到东', '从东流到西', '从南流到北'] },
        { q: '它们哺育着什么？', en: 'What do they nourish?', answer: '中华大地', options: ['中华大地', '小鸟', '大海'] },
        { q: '我们爱什么？', en: 'What do we love?', answer: '长江和黄河', options: ['长江和黄河', '月亮和星星', '小鱼和小鸟'] },
      ],
    },
    {
      title: '对话', english: 'Mingming and Fangfang talk about rivers', useDialogue: true,
      questions: [
        { q: '长江从南流到北吗？', en: 'Does the Yangtze flow from south to north?', answer: '不是，从西流到东', options: ['不是，从西流到东', '是，从南流到北', '是，从东流到西'] },
        { q: '黄河也是从西流到东的吗？', en: 'Does the Yellow River also flow from west to east?', answer: '对', options: ['对', '不对'] },
        { q: '谁说黄河是母亲河？', en: 'Who said the Yellow River is the mother river?', answer: '老师', options: ['老师', '方方', '妈妈'] },
      ],
    },
    {
      title: '泉水和大海', english: 'Spring Water and the Sea', useReading: true,
      questions: [
        { q: '泉水要流进哪里？', en: 'Where does the spring water want to flow?', answer: '小溪里', options: ['小溪里', '大海里', '江河里'] },
        { q: '小溪要流进哪里？', en: 'Where does the little stream want to flow?', answer: '江河里', options: ['江河里', '泉水里', '小溪里'] },
        { q: '江河要流进哪里？', en: 'Where do the rivers want to flow?', answer: '大海里', options: ['大海里', '小溪里', '学校里'] },
        { q: '水是怎么走的？', en: 'What path does the water take?', answer: '泉水→小溪→江河→大海', options: ['泉水→小溪→江河→大海', '大海→江河→小溪→泉水', '小溪→泉水→大海→江河'] },
      ],
    },
  ],
  12: [
    {
      title: '放假了', english: 'School Holidays', useLessonText: true,
      questions: [
        { q: '明明想去哪儿旅游？', en: 'Where does Mingming want to travel?', answer: '中国', options: ['中国', '动物园', '海洋公园'] },
        { q: '谁想去动物园？', en: 'Who wants to go to the zoo?', answer: '方方', options: ['方方', '亮亮', '云云'] },
        { q: '亮亮想去海洋公园做什么？', en: 'What does Liangliang want to do at the ocean park?', answer: '游泳', options: ['游泳', '旅游', '做家务活儿'] },
        { q: '云云想帮谁做家务活儿？', en: 'Who does Yunyun want to help with housework?', answer: '妈妈', options: ['妈妈', '老师', '方方'] },
        { q: '老师祝大家什么？', en: 'What does the teacher wish everyone?', answer: '假期快乐', options: ['假期快乐', '生日快乐', '新年快乐'] },
      ],
    },
    {
      title: '对话', english: 'Fangfang, Mingming and Liangliang make holiday plans', useDialogue: true,
      questions: [
        { q: '明明要跟谁去中国旅游？', en: 'Who is Mingming going to China with?', answer: '爸爸、妈妈', options: ['爸爸、妈妈', '方方', '老师'] },
        { q: '方方想去哪儿？', en: 'Where does Fangfang want to go?', answer: '动物园', options: ['动物园', '中国', '学校'] },
        { q: '亮亮今天要去做什么？', en: 'What is Liangliang going to do today?', answer: '学游泳', options: ['学游泳', '去动物园', '去旅游'] },
        { q: '他们什么时候再见？', en: 'When will they see each other again?', answer: '开学的时候', options: ['开学的时候', '今天', '新年'] },
      ],
    },
    {
      title: '我们绝不开门', english: 'We Will Never Open the Door (a little play)', useReading: true,
      questions: [
        { q: '谁在门外？', en: 'Who is outside the door?', answer: '狼', options: ['狼', '妈妈', '老师'] },
        { q: '小兔开门了吗？', en: 'Did the little rabbit open the door?', answer: '没有', options: ['没有', '开了'] },
        { q: '小兔和小羊在等谁回来？', en: 'Who are the rabbit and the lamb waiting for?', answer: '妈妈', options: ['妈妈', '狼', '爸爸'] },
        { q: '最后，狼怎么了？', en: 'What happened to the wolf at the end?', answer: '失望地走开了', options: ['失望地走开了', '进来了', '开门了'] },
      ],
    },
  ],
};

// English translations for textbook sentences in Lessons 1–9 and 12 so Show English works on every lesson.
const LESSON_LINE_ENGLISH = {
  '我在中文学校学习。': 'I study at Chinese school.',
  '老师教我们说汉语，写汉字，读儿歌，画画儿。': 'The teacher teaches us to speak Chinese, write characters, read rhymes, and draw pictures.',
  '我喜欢学中文。': 'I like learning Chinese.',
  '这是你的书吗？': 'Is this your book?',
  '这不是我的书。这是云云的书。': 'This is not my book. This is Yunyun’s book.',
  '那是她的笔和本子吗？': 'Are those her pen and notebook?',
  '是她的。': 'Yes, they are hers.',
  '你在家里讲中文吗？': 'Do you speak Chinese at home?',
  '我在家里讲中文。爸爸、妈妈喜欢和我讲中文。': 'I speak Chinese at home. Mum and Dad like speaking Chinese with me.',
  '今天星期五，放学了，爸爸在车上告诉我：“下午有一个小朋友来我们家。”': 'Today is Friday. After school, Dad told me in the car: “A little friend is coming to our home this afternoon.”',
  '我问：“他是谁？”': 'I asked: “Who is it?”',
  '爸爸说：“是云云。”': 'Dad said: “It is Yunyun.”',
  '云云是我的好朋友，我听了，真开心。': 'Yunyun is my good friend. I was really happy to hear that.',
  '小朋友，讲礼貌，礼貌用语记心里。': 'Little children, be polite, and keep polite words in your heart.',
  '“你好！”': '“Hello!”',
  '“请坐。”': '“Please sit down.”',
  '“谢谢！”': '“Thank you!”',
  '“对不起。”': '“I’m sorry.”',
  '“没关系。”': '“No problem.”',
  '“再见！”': '“Goodbye!”',
  '做个有礼貌的好孩子。': 'Be a polite, good child.',
  '今年我六岁了，昨天是我的生日，我们一家去买东西。': 'I am six years old this year. Yesterday was my birthday, and our whole family went shopping.',
  '妈妈给我买了蛋糕、面包、牛奶和水果。': 'Mum bought me cake, bread, milk, and fruit.',
  '爸爸给我买了笔、本子和我喜欢的玩具。': 'Dad bought me pens, notebooks, and toys I like.',
  '哥哥和姐姐给我买了一张生日卡。': 'My older brother and sister bought me a birthday card.',
  '我们一起唱生日歌，这一天，我真高兴。': 'We sang the birthday song together. I was really happy that day.',
  '我是一个小学生，可是你别说我小。': 'I am a primary school student, so don’t call me little.',
  '我会收拾小房间，还会洗衣和洗澡。': 'I can tidy my little room, and I can also wash clothes and take a bath.',
  '小猫饿了我会喂，我会做的事真不少。': 'When the little cat is hungry I can feed it; there are quite a lot of things I can do.',
  '人有两件宝，双手和大脑。': 'People have two treasures: two hands and a brain.',
  '双手会做工，大脑会思考。': 'Hands can do work, and the brain can think.',
  '用手不用脑，工作做不好。': 'Using hands without the brain, work is not done well.',
  '用脑不用手，万事做不到。': 'Using the brain without hands, nothing gets done.',
  '用手又用脑，事事做得好。': 'Using both hands and brain, everything is done well.',
  '一天，方方问爸爸：“我走，月亮也走。': 'One day, Fangfang asked Dad: “When I walk, the moon walks too.',
  '月亮为什么跟人走？”': 'Why does the moon follow people?”',
  '一天，方方问爸爸：“我走，月亮也走。月亮为什么跟人走？”': 'One day, Fangfang asked Dad: “When I walk, the moon walks too. Why does the moon follow people?”',
  '爸爸说：“月亮很高很远，人在哪儿都能看得见，你才会觉得月亮跟人走。”': 'Dad said: “The moon is very high and far away, so people can see it from anywhere, which makes it seem to follow you.”',
  '方方高兴地说：“我有点儿明白了。”': 'Fangfang said happily: “I understand a little now.”',
  '夏天时，冬天在哪里？': 'In summer, where is winter?',
  '冬天时，夏天在哪里？': 'In winter, where is summer?',
  '天亮时，黑夜在哪里？': 'When day breaks, where is the dark night?',
  '天黑时，光明在哪里？': 'When night falls, where is the light?',
  '为什么河水会流动？': 'Why does river water flow?',
  '为什么湖水又不流？': 'And why does lake water not flow?',
  '为什么鸟儿不在水中飞？': 'Why don’t birds fly in the water?',
  '为什么鱼儿不在天上游？': 'Why don’t fish swim in the sky?',
  '要放假了。放假以后，你们想去哪儿？': 'The holiday is coming. Where would you like to go after school breaks up?',
  '我想跟爸爸、妈妈去中国旅游。': 'I want to travel to China with Mum and Dad.',
  '我想去动物园。': 'I want to go to the zoo.',
  '我想去海洋公园游泳。': 'I want to go swimming at the ocean park.',
  '我哪儿都不去，想帮妈妈做点儿家务活儿。': 'I’m not going anywhere; I want to help Mum with some housework.',
  '祝你们假期快乐。': 'Wishing you all a happy holiday.',
};

// Detects script-style speaker turns like `方方：…冬冬：…` (ignores narrative quotes like `爸爸说：“…`).
export function parseDialogueText(text) {
  const source = String(text || '').trim();
  const re = /(?:^|(?<=[。！？\n]))([\u4e00-\u9fff]{1,4})：(?!“)/gu;
  const matches = [...source.matchAll(re)];
  if (matches.length < 2) return null;
  return matches.map((match, index) => {
    const start = match.index + match[0].length;
    const end = index + 1 < matches.length ? matches[index + 1].index : source.length;
    return { speaker: match[1], chinese: source.slice(start, end).trim() };
  }).filter(item => item.chinese);
}

function buildTextLines(lesson) {
  const byChinese = new Map((lesson.phrases || []).map(p => [p.chinese, p]));
  const dialogue = parseDialogueText(lesson.text);
  if (dialogue) {
    return dialogue.map(turn => {
      const matched = byChinese.get(turn.chinese);
      return {
        speaker: turn.speaker,
        chinese: turn.chinese,
        pinyin: matched?.pinyin || transcriptPinyin(turn.chinese),
        english: LESSON_LINE_ENGLISH[turn.chinese] || matched?.english || '',
      };
    });
  }
  return splitSentences(lesson.text).map(sentence => {
    const matched = byChinese.get(sentence);
    return {
      chinese: sentence,
      pinyin: matched?.pinyin || transcriptPinyin(sentence),
      english: LESSON_LINE_ENGLISH[sentence] || matched?.english || '',
    };
  });
}

export function buildReadingRound(lesson, rng = Math.random) {
  const curated = READING[lesson.number];
  if (curated) {
    return curated.map(passage => {
      let lines;
      if (passage.useReading) {
        lines = (lesson.study?.reading?.lines || []).map(line => ({ ...(line.speaker ? { speaker: line.speaker } : {}), chinese: line.chinese, pinyin: line.pinyin, english: line.english }));
      } else if (passage.useDialogue) {
        lines = (lesson.study?.dialogue || []).map(line => ({ speaker: line.speaker, chinese: line.chinese, pinyin: line.pinyin, english: line.english }));
      } else {
        // For curated lessons (10 & 11), the first 5 phrases cover the full text line-by-line with exact pinyin and English.
        const corePhrases = (lesson.phrases || []).slice(0, 5);
        lines = parseDialogueText(lesson.text) ? buildTextLines(lesson) : corePhrases.length >= 4
          ? corePhrases.map(line => ({ chinese: line.chinese, pinyin: line.pinyin, english: line.english }))
          : buildTextLines(lesson);
      }
      const text = passage.useReading ? lines.map(line => line.chinese).join('')
        : passage.useDialogue ? lines.map(line => `${line.speaker}：${line.chinese}`).join('\n') : lesson.text;
      return {
        title: passage.title, english: passage.english, text, lines,
        isDialogue: lines.some(line => Boolean(line.speaker)),
        questions: passage.questions.map(question => ({ ...question, options: shuffle(question.options, rng) })),
      };
    });
  }
  const phrases = lesson.phrases || [];
  const lines = buildTextLines(lesson);
  return [{
    title: lesson.title, english: lesson.englishTitle, text: lesson.text, lines,
    isDialogue: lines.some(line => Boolean(line.speaker)),
    questions: phrases.map(phrase => ({
      q: phrase.chinese, en: 'Which English meaning matches?', answer: phrase.english, english: true,
      options: shuffle([phrase.english, ...shuffle(phrases.filter(other => other !== phrase).map(other => other.english), rng).slice(0, 2)], rng),
    })),
  }];
}

// ---------- Story order ----------
export function splitSentences(text) {
  const matches = String(text || '').match(/[^。！？]+[。！？][”」]?/gu) || [];
  const seen = new Set();
  return matches.map(item => item.trim()).filter(item => item && !seen.has(item) && seen.add(item));
}

const STORY_PICTURES = {
  12: {
    title: '我们绝不开门', english: 'We will never open the door',
    items: [
      { emoji: '🐺', chinese: '狼在门外说：“把门开开！”', english: 'The wolf says outside the door: “Open the door!”' },
      { emoji: '🐰', chinese: '小兔说：“不开，不开，我不开。”', english: 'The little rabbit says: “I will not open.”' },
      { emoji: '🚪', chinese: '狼拍着门说：“妈妈回来了！”', english: 'The wolf knocks and says: “Mum is back!”' },
      { emoji: '🙅', chinese: '小兔、小羊说：“我们绝不开！”', english: 'The rabbit and the lamb say: “We will never open!”' },
      { emoji: '😞', chinese: '狼失望地走开了。', english: 'The wolf walks away, disappointed.' },
    ],
  },
  11: {
    title: '泉水去哪里？', english: 'Where does the spring water go?',
    items: [
      { emoji: '⛰️', chinese: '泉水在山上。', english: 'The spring water is up in the mountains.' },
      { emoji: '💧', chinese: '泉水流进小溪里。', english: 'The spring water flows into the little stream.' },
      { emoji: '🏞️', chinese: '小溪流进江河里。', english: 'The stream flows into the rivers.' },
      { emoji: '🌊', chinese: '江河流进大海里。', english: 'The rivers flow into the big sea.' },
    ],
  },
  10: {
    title: '小种子长大了', english: 'The little seed grows up',
    items: [
      { emoji: '🌰', chinese: '小种子睡在泥巴里。', english: 'A little seed sleeps in the mud.' },
      { emoji: '🌧️', chinese: '春雨下了，滴答，滴答。', english: 'The spring rain falls: drip, drop.' },
      { emoji: '🌱', chinese: '种子发芽了。', english: 'The seed sprouts.' },
      { emoji: '🌿', chinese: '它长成小树苗。', english: 'It grows into a little sapling.' },
      { emoji: '🍈', chinese: '开花又结瓜。', english: 'It blooms and bears melons.' },
    ],
  },
};

export function buildSequenceRounds(lesson, rng = Math.random) {
  const rounds = [];
  const picture = STORY_PICTURES[lesson.number];
  if (picture) rounds.push({ title: picture.title, english: picture.english, items: picture.items.map((item, index) => ({ id: index, ...item })) });
  let sentences = splitSentences(lesson.text);
  if (sentences.length < 3) sentences = (lesson.phrases || []).map(phrase => phrase.chinese);
  rounds.push({ title: lesson.title, english: `Put “${lesson.englishTitle}” in order`, items: sentences.slice(0, 5).map((chinese, index) => ({ id: index, chinese })) });
  return rounds.map(round => ({ ...round, order: shuffleUnsolved(round.items.map(item => item.id), rng) }));
}

// ---------- Make a sentence ----------
const SENTENCE_KITS = {
  12: {
    title: '放假以后，你想做什么？', english: 'What do they want to do in the holidays?', labels: ['Who? 谁', 'Verb', 'Do what? 做什么'],
    who: [
      { text: '我', en: 'I', person: 'first' }, { text: '明明', en: 'Mingming', person: 'third' }, { text: '方方', en: 'Fangfang', person: 'third' },
      { text: '亮亮', en: 'Liangliang', person: 'third' }, { text: '云云', en: 'Yunyun', person: 'third' },
    ],
    verb: [{ text: '想', en: { first: 'want to', third: 'wants to' } }],
    what: [
      { text: '去中国旅游', en: 'travel to China' }, { text: '去动物园', en: 'go to the zoo' }, { text: '去游泳', en: 'go swimming' },
      { text: '帮妈妈做家务活儿', en: 'help Mum with the housework' }, { text: '去学中文', en: 'go and learn Chinese' }, { text: '去学画画儿', en: 'go and learn to draw' },
    ],
    allowed: null,
  },
  11: {
    title: '从哪里到哪里？', english: 'Who goes from where to where?', labels: ['Who? 谁', 'From where? 从哪里', 'To where? 到哪里'],
    who: [
      { text: '长江', en: 'The Yangtze', person: 'third' }, { text: '黄河', en: 'The Yellow River', person: 'third' },
      { text: '小鸟', en: 'The little bird', person: 'third' }, { text: '火车', en: 'The train', person: 'third' },
      { text: '我', en: 'I', person: 'first' }, { text: '方方', en: 'Fangfang', person: 'third' },
    ],
    verb: [
      { text: '从西', en: 'the west' }, { text: '从南', en: 'the south' }, { text: '从北', en: 'the north' },
      { text: '从左', en: 'the left' }, { text: '从家里', en: 'home' },
    ],
    what: [
      { text: '流到东', en: 'flow to the east', verb: { first: 'flow', third: 'flows' }, to: 'the east' },
      { text: '飞到北', en: 'fly to the north', verb: { first: 'fly', third: 'flies' }, to: 'the north' },
      { text: '飞到南', en: 'fly to the south', verb: { first: 'fly', third: 'flies' }, to: 'the south' },
      { text: '开到南', en: 'go to the south', verb: { first: 'go', third: 'goes' }, to: 'the south' },
      { text: '开到北', en: 'go to the north', verb: { first: 'go', third: 'goes' }, to: 'the north' },
      { text: '写到右', en: 'write to the right', verb: { first: 'write', third: 'writes' }, to: 'the right' },
      { text: '走到学校', en: 'walk to school', verb: { first: 'walk', third: 'walks' }, to: 'school' },
    ],
    valid: [
      ['长江', '从西', '流到东'], ['黄河', '从西', '流到东'], ['小鸟', '从南', '飞到北'], ['小鸟', '从北', '飞到南'],
      ['火车', '从北', '开到南'], ['火车', '从南', '开到北'], ['我', '从左', '写到右'], ['方方', '从左', '写到右'],
      ['我', '从家里', '走到学校'], ['方方', '从家里', '走到学校'],
    ],
  },
  10: {
    title: '谁要做什么？', english: 'Who wants to do what?',
    who: [
      { text: '我', en: 'I', person: 'first' }, { text: '小朋友', en: 'The child', person: 'third' },
      { text: '种子', en: 'The seed', person: 'third' }, { text: '禾苗', en: 'The seedling', person: 'third' },
      { text: '果树', en: 'The fruit tree', person: 'third' },
    ],
    verb: [{ text: '要', en: { first: 'want to', third: 'wants to' } }],
    what: [
      { text: '种瓜', en: 'plant melons' }, { text: '种花', en: 'plant flowers' }, { text: '种树', en: 'plant trees' },
      { text: '发芽', en: 'sprout' }, { text: '长大', en: 'grow up' }, { text: '开花', en: 'bloom' },
    ],
    allowed: {
      我: ['种瓜', '种花', '种树', '长大'], 小朋友: ['种瓜', '种花', '种树', '长大'],
      种子: ['发芽', '长大'], 禾苗: ['长大'], 果树: ['开花', '长大'],
    },
  },
};
const GENERIC_KIT = {
  title: '我会造句', english: 'Build your own sentences',
  who: [
    { text: '我', en: 'I', person: 'first' }, { text: '我们', en: 'We', person: 'first' },
    { text: '妈妈', en: 'Mum', person: 'third' }, { text: '小朋友', en: 'The child', person: 'third' },
  ],
  verb: [
    { text: '要', en: { first: 'want to', third: 'wants to' } }, { text: '想', en: { first: 'would like to', third: 'would like to' } },
    { text: '会', en: { first: 'can', third: 'can' } }, { text: '喜欢', en: { first: 'like to', third: 'likes to' } },
  ],
  what: [
    { text: '学中文', en: 'learn Chinese' }, { text: '写汉字', en: 'write Chinese characters' }, { text: '唱歌', en: 'sing' },
    { text: '画画儿', en: 'draw pictures' }, { text: '去公园', en: 'go to the park' }, { text: '看书', en: 'read books' },
  ],
  allowed: null,
};
export const sentenceKit = lesson => SENTENCE_KITS[lesson.number] || GENERIC_KIT;

export function checkSentence(kit, whoText, verbText, whatText) {
  const who = kit.who.find(item => item.text === whoText);
  const verb = kit.verb.find(item => item.text === verbText);
  const what = kit.what.find(item => item.text === whatText);
  if (!who || !verb || !what) return { ok: false, complete: false };
  const chinese = `${who.text}${verb.text}${what.text}。`;
  if (kit.valid) {
    // “从……到……” kits: who + from-where + verb-to-where, checked as whole triples.
    const english = `${who.en} ${what.verb[who.person]} from ${verb.en} to ${what.to}.`;
    const ok = kit.valid.some(([a, b, c]) => a === who.text && b === verb.text && c === what.text);
    return { ok, complete: true, chinese, english, silly: ok ? '' : `Hmm, “${chinese}” doesn’t really happen! 😄 Think about how ${who.en === 'I' ? 'you' : who.en.replace(/^The /, 'the ')} really moves.` };
  }
  const english = `${who.en} ${verb.en[who.person]} ${what.en}.`;
  const ok = !kit.allowed || (kit.allowed[who.text] || []).includes(what.text);
  const silly = ok ? '' : `${who.en} can’t ${what.en}! 😄 Try another “what”.`;
  return { ok, complete: true, chinese, english, silly };
}

// Which games have content for a lesson (all of them for Book 2, but kept explicit for safety).
export function availableGames(lesson) {
  return GAME_LIST.filter(game => {
    if (game.id === 'review') return true;
    if (['match', 'flash'].includes(game.id)) return lessonPool(lesson).length >= 3;
    if (game.id === 'tone') return buildToneRound(lesson, () => 0.5).length >= 3;
    return true;
  }).map(game => game.id);
}

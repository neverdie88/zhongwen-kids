import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import {
  GAME_LIST, lessonVocabulary, cumulativePool, normalizeReviewStore, gradeReview, reviewQueue, buildReviewSession,
  normalizeGarden, recordGameFinished, gardenStreak, gardenWeek, addDays, buildMatchGame, buildFlashRound, buildRadicalSort,
  RADICAL_GROUPS, buildLookalikeRound, buildWriteRound, buildDictationRound, buildEchoLines, buildToneRound, toneOf,
  buildReadingRound, buildSequenceRounds, splitSentences, sentenceKit, checkSentence, availableGames, seededRandom, reviewPool, parseDialogueText,
} from '../public/practice-games.mjs';

const book = JSON.parse(readFileSync(new URL('../data/book2.json', import.meta.url), 'utf8'));
const lesson10 = book.lessons.find(item => item.number === 10);
const today = '2026-10-17';

test('twelve game types are listed with unique ids', () => {
  assert.equal(GAME_LIST.length, 12);
  assert.equal(new Set(GAME_LIST.map(game => game.id)).size, 12);
  assert.deepEqual(GAME_LIST.filter(game => game.recommended).map(game => game.id).sort(), ['dictation', 'lookalike', 'radical', 'review']);
});

test('Lesson 10 vocabulary has all eight new characters and key words', () => {
  const { characters, words } = lessonVocabulary(lesson10);
  assert.deepEqual(characters.map(item => item.text), ['种', '吧', '要', '发', '芽', '苗', '树', '瓜']);
  for (const word of ['种子', '发芽', '禾苗', '果树', '西瓜']) assert.ok(words.some(item => item.text === word), word);
  assert.ok([...characters, ...words].every(item => item.meaning && item.pinyin && /^[cw]:/.test(item.key)));
});

test('spaced review moves words up a box when right and resets when wrong', () => {
  let store = gradeReview({}, 'c:种', true, today);
  assert.deepEqual(store['c:种'], { box: 1, due: today, seen: 1, lapses: 0 });
  store = gradeReview(store, 'c:种', true, today);
  assert.equal(store['c:种'].box, 2);
  assert.equal(store['c:种'].due, addDays(today, 1));
  store = gradeReview(store, 'c:种', true, today);
  assert.equal(store['c:种'].due, addDays(today, 3));
  store = gradeReview(store, 'c:种', false, today);
  assert.equal(store['c:种'].box, 1);
  assert.equal(store['c:种'].due, today);
  assert.equal(store['c:种'].lapses, 1);
  assert.deepEqual(normalizeReviewStore({ bad: 1, 'c:吧': { box: 9, due: 'x' } }), { 'c:吧': { box: 5, due: '1970-01-01', seen: 0, lapses: 0 } });
});

test('review queue puts due words first, then new words from the focus lesson', () => {
  const pool = cumulativePool(book, 10);
  const store = { 'c:我': { box: 1, due: '2026-10-01', seen: 2, lapses: 1 }, 'c:在': { box: 3, due: '2026-12-01', seen: 3, lapses: 0 } };
  const { items, dueCount, newCount } = reviewQueue(pool, store, today, { focusLesson: 10 });
  assert.equal(dueCount, 1);
  assert.equal(items[0].text, '我');
  assert.ok(!items.some(item => item.text === '在'));
  assert.equal(newCount, 4);
  assert.ok(items.slice(1).every(item => item.lesson === 10));
  const { questions } = buildReviewSession(pool, store, today, { focusLesson: 10, rng: seededRandom(4) });
  for (const question of questions) {
    assert.ok(question.options.includes(question.answer));
    assert.equal(new Set(question.options).size, question.options.length);
  }
});

test('characters missed in games join the review pool even if they are not lesson vocabulary', () => {
  const store = gradeReview({}, 'c:果', false, today);
  const pool = reviewPool(book, 10, store);
  const extra = pool.find(item => item.key === 'c:果');
  assert.equal(extra?.meaning, 'fruit');
  assert.equal(extra.lesson, 0);
  assert.equal(reviewQueue(pool, store, today).dueCount, 1);
});

test('garden counts games and keeps a daily streak', () => {
  let garden = normalizeGarden({});
  garden = recordGameFinished(garden, 'match', addDays(today, -2));
  garden = recordGameFinished(garden, 'review', addDays(today, -1));
  assert.equal(gardenStreak(garden, today), 2, 'streak survives until the end of today');
  garden = recordGameFinished(garden, 'review', today);
  assert.equal(gardenStreak(garden, today), 3);
  assert.equal(garden.total, 3);
  assert.equal(garden.badges.review, 2);
  const week = gardenWeek(garden, today);
  assert.equal(week.length, 7);
  assert.equal(week[6].isToday, true);
  assert.equal(week[6].plant, '🌱');
});

test('memory match and speed round use matching meanings', () => {
  const rng = seededRandom(7);
  const { cards, pairs } = buildMatchGame(lesson10, rng);
  assert.equal(pairs.length, 6);
  assert.equal(cards.length, 12);
  assert.equal(new Set(pairs.map(item => item.meaning)).size, 6);
  const flash = buildFlashRound(lesson10, rng, 10, book);
  assert.equal(flash.length, 10);
  assert.ok(flash.every(question => question.options.length === 3 && question.options.includes(question.answer)));
});

test('radical sorting for Lesson 10 uses the textbook radicals', () => {
  const round = buildRadicalSort(lesson10, seededRandom(2));
  assert.deepEqual(round.buckets.map(bucket => bucket.radical), ['艹', '禾', '木', '口']);
  for (const tile of round.tiles) assert.ok(RADICAL_GROUPS[tile.radical].chars.includes(tile.char));
  for (const char of ['种', '吧', '芽', '苗', '树']) assert.ok(round.tiles.some(tile => tile.char === char), char);
});

test('spot the difference covers Lesson 10 look-alikes', () => {
  const round = buildLookalikeRound(lesson10, seededRandom(1));
  assert.ok(round.length >= 8);
  assert.ok(round.some(item => item.answer === '瓜' && item.options.includes('爪')));
  assert.ok(round.every(item => item.options.includes(item.answer) && item.tip));
});

test('writing and dictation only use characters with local stroke data', () => {
  for (const lesson of book.lessons) {
    const chars = [...buildWriteRound(lesson).map(item => item.text), ...buildDictationRound(lesson).flatMap(item => item.chars)];
    assert.ok(chars.length, `lesson ${lesson.number}`);
    for (const char of chars) assert.ok(existsSync(new URL(`../public/strokes/${char}.json`, import.meta.url)), `${char} stroke data`);
  }
  assert.deepEqual(buildDictationRound(lesson10).map(item => item.text), ['种子', '发芽', '禾苗', '果树', '西瓜', '种花']);
});

test('tone sorting skips neutral tones and tone-change cases', () => {
  assert.equal(toneOf('zhǒng'), 3);
  assert.equal(toneOf('zhòng'), 4);
  assert.equal(toneOf('ba'), 5);
  for (const lesson of book.lessons) {
    const items = buildToneRound(lesson, seededRandom(lesson.number));
    assert.ok(items.length >= 5, `lesson ${lesson.number}`);
    for (const item of items) {
      assert.ok(item.tone >= 1 && item.tone <= 4);
      assert.notEqual(item.char, '不');
      assert.notEqual(item.char, '一');
    }
  }
  const zhong = buildToneRound(lesson10, () => 0.5, 100).find(item => item.word === '种瓜' && item.char === '种');
  assert.equal(zhong?.tone, 4, '种 is zhòng in 种瓜');
});

test('reading, story order and sentences work for every lesson', () => {
  for (const lesson of book.lessons) {
    const passages = buildReadingRound(lesson, seededRandom(3));
    assert.ok(passages.length && passages.every(passage => passage.text && passage.questions.every(q => q.options.includes(q.answer))));
    const rounds = buildSequenceRounds(lesson, seededRandom(3));
    for (const round of rounds) {
      assert.ok(round.items.length >= 3, `lesson ${lesson.number} sequence`);
      assert.notDeepEqual(round.order, round.items.map(item => item.id), 'never starts solved');
    }
    assert.equal(availableGames(lesson).length, 12, `lesson ${lesson.number} games`);
    assert.ok(buildEchoLines(lesson).length >= 4);
  }
  assert.equal(buildReadingRound(lesson10).length, 2);
  assert.equal(buildSequenceRounds(lesson10)[0].items[0].emoji, '🌰');
  assert.deepEqual(splitSentences('种子说：“下吧，我要发芽。”禾苗说：“下吧。”'), ['种子说：“下吧，我要发芽。”', '禾苗说：“下吧。”']);
});

test('make-a-sentence accepts sensible sentences and rejects silly ones', () => {
  const kit = sentenceKit(lesson10);
  assert.deepEqual(checkSentence(kit, '种子', '要', '发芽'), { ok: true, complete: true, chinese: '种子要发芽。', english: 'The seed wants to sprout.', silly: '' });
  assert.equal(checkSentence(kit, '我', '要', '种瓜').english, 'I want to plant melons.');
  const silly = checkSentence(kit, '果树', '要', '种瓜');
  assert.equal(silly.ok, false);
  assert.match(silly.silly, /can’t plant melons/);
  const generic = sentenceKit(book.lessons[0]);
  assert.equal(checkSentence(generic, '妈妈', '喜欢', '唱歌').english, 'Mum likes to sing.');
});

test('Lesson 11 games use 《江河》 content: radicals, look-alikes, dictation, reading and 从……到…… sentences', () => {
  const lesson11 = book.lessons.find(item => item.number === 11);
  const radical = buildRadicalSort(lesson11, seededRandom(2));
  assert.deepEqual(radical.buckets.map(bucket => bucket.radical), ['夕', '氵', '囗', '宀']);
  for (const char of ['名', '江', '国', '它']) assert.ok(radical.tiles.some(tile => tile.char === char), char);
  const lookalike = buildLookalikeRound(lesson11, seededRandom(1));
  assert.ok(lookalike.length >= 13);
  assert.ok(lookalike.some(item => item.answer === '它' && item.options.includes('他')));
  assert.deepEqual(buildDictationRound(lesson11).map(item => item.text), ['长江', '黄河', '中国', '古老', '名字', '母亲']);
  const reading = buildReadingRound(lesson11, seededRandom(3));
  assert.deepEqual(reading.map(passage => passage.title), ['江河', '对话', '泉水和大海']);
  assert.ok(reading[1].text.startsWith('明明：'));
  assert.equal(buildSequenceRounds(lesson11)[0].items[0].emoji, '⛰️');
  const kit = sentenceKit(lesson11);
  assert.equal(checkSentence(kit, '小鸟', '从南', '飞到北').english, 'The little bird flies from the south to the north.');
  assert.equal(checkSentence(kit, '我', '从家里', '走到学校').english, 'I walk from home to school.');
  assert.equal(checkSentence(kit, '长江', '从左', '写到右').ok, false);
  assert.ok(kit.valid.length >= 5);
});

test('reading passages provide aligned pinyin and English per line, plus speaker diarization for dialogues', () => {
  for (const lesson of book.lessons) {
    const passages = buildReadingRound(lesson, seededRandom(lesson.number));
    for (const passage of passages) {
      assert.ok(Array.isArray(passage.lines) && passage.lines.length >= 2, `lesson ${lesson.number} ${passage.title} has lines`);
      for (const line of passage.lines) {
        assert.ok(line.chinese, `lesson ${lesson.number} missing chinese`);
        assert.ok(line.pinyin, `lesson ${lesson.number} missing pinyin for ${line.chinese}`);
        assert.ok(line.english, `lesson ${lesson.number} missing english for ${line.chinese}`);
      }
    }
  }
  const lesson2 = buildReadingRound(book.lessons[1])[0];
  assert.equal(lesson2.isDialogue, true);
  assert.deepEqual(lesson2.lines.map(l => l.speaker), ['方方', '冬冬', '方方', '冬冬', '方方', '冬冬']);
  const lesson12 = buildReadingRound(book.lessons[11])[0];
  assert.equal(lesson12.isDialogue, true);
  assert.deepEqual(lesson12.lines.map(l => l.speaker), ['老师', '明明', '方方', '亮亮', '云云', '老师']);
  const lesson11Dialogue = buildReadingRound(book.lessons[10])[1];
  assert.equal(lesson11Dialogue.isDialogue, true);
  assert.equal(lesson11Dialogue.lines[0].speaker, '明明');
  assert.equal(lesson11Dialogue.lines[1].speaker, '方方');
  assert.equal(parseDialogueText(book.lessons[2].text), null, 'narrative quotes are not speaker-diarized');
});

test('Lesson 12 games use 《放假了》 content: radicals, look-alikes, dictation, reading with speakers and 想 sentences', () => {
  const lesson12 = book.lessons.find(item => item.number === 12);
  const radical = buildRadicalSort(lesson12, seededRandom(2));
  assert.deepEqual(radical.buckets.map(bucket => bucket.radical), ['方', '忄', '氵', '灬']);
  for (const char of ['旅', '快', '海', '点']) assert.ok(radical.tiles.some(tile => tile.char === char), char);
  const lookalike = buildLookalikeRound(lesson12, seededRandom(1));
  assert.ok(lookalike.length >= 14);
  assert.ok(lookalike.some(item => item.answer === '泳' && item.options.includes('冰')));
  assert.deepEqual(buildDictationRound(lesson12).map(item => item.text), ['放假', '以后', '旅游', '动物', '海洋', '公园']);
  const reading = buildReadingRound(lesson12, seededRandom(3));
  assert.deepEqual(reading.map(passage => passage.title), ['放假了', '对话', '我们绝不开门']);
  assert.ok(reading.every(passage => passage.isDialogue));
  assert.equal(reading[0].lines[4].pinyin, lesson12.phrases[4].pinyin);
  assert.equal(reading[2].lines[0].speaker, '狼');
  assert.equal(buildSequenceRounds(lesson12)[0].items[0].emoji, '🐺');
  const kit = sentenceKit(lesson12);
  assert.equal(checkSentence(kit, '云云', '想', '帮妈妈做家务活儿').english, 'Yunyun wants to help Mum with the housework.');
  assert.equal(checkSentence(kit, '我', '想', '去游泳').chinese, '我想去游泳。');
});

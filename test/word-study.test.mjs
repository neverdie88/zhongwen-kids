import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { tokenizePhrase } from '../public/word-study.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const book = JSON.parse(fs.readFileSync(path.join(root, 'data/book2.json'), 'utf8'));

test('every speaking card has aligned pinyin, a meaning, and local writing strokes', () => {
  for (const lesson of book.lessons) {
    for (const phrase of lesson.phrases) {
      const tokens = tokenizePhrase(phrase.chinese, phrase.pinyin);
      assert.equal(tokens.map(token => token.text).join(''), phrase.chinese);
      for (const token of tokens.filter(token => token.isChinese)) {
        assert.ok(token.pinyin, `${phrase.chinese}: missing pinyin for ${token.text}`);
        assert.ok(token.meaning, `${phrase.chinese}: missing meaning for ${token.text}`);
        for (const char of token.text) {
          assert.ok(fs.existsSync(path.join(root, 'public/strokes', `${char}.json`)), `missing strokes for ${char}`);
        }
      }
    }
  }
});

test('the first phrase shows useful word boundaries and matching pinyin', () => {
  const phrase = book.lessons[0].phrases[0];
  const words = tokenizePhrase(phrase.chinese, phrase.pinyin).filter(token => token.isChinese);
  assert.deepEqual(words.map(token => token.text), ['我', '在', '中文', '学校', '学习']);
  assert.deepEqual(words.map(token => token.pinyin), ['wǒ', 'zài', 'zhōng wén', 'xué xiào', 'xué xí']);
});

test('erhua words keep their combined pinyin syllable', () => {
  const phrases = book.lessons.flatMap(lesson => lesson.phrases);
  const littlePhrase = phrases.find(phrase => phrase.chinese.includes('点儿'));
  const wherePhrase = phrases.find(phrase => phrase.chinese.includes('哪儿'));
  const little = tokenizePhrase(littlePhrase.chinese, littlePhrase.pinyin);
  const where = tokenizePhrase(wherePhrase.chinese, wherePhrase.pinyin);
  assert.equal(little.find(token => token.text === '点儿')?.pinyin, 'diǎnr');
  assert.equal(where.find(token => token.text === '哪儿')?.pinyin, 'nǎr');
});

test('Lesson 10 study companion characters, sentences, patterns, and dialogue have meanings and local strokes', () => {
  const lesson10 = book.lessons.find(item => item.number === 10);
  assert.equal(lesson10.phrases.length, 6);
  assert.equal(lesson10.study.characters.length, 8);
  for (const item of lesson10.study.characters) {
    const strokeFile = path.join(root, 'public/strokes', `${item.char}.json`);
    assert.ok(fs.existsSync(strokeFile), `missing stroke file for ${item.char}`);
    const strokeData = JSON.parse(fs.readFileSync(strokeFile, 'utf8'));
    assert.equal(strokeData.strokes.length, item.strokes, `stroke count for ${item.char}`);
  }
  for (const item of [...lesson10.study.sentences, ...lesson10.study.patterns, ...lesson10.study.dialogue]) {
    const tokens = tokenizePhrase(item.chinese, item.pinyin);
    for (const token of tokens.filter(t => t.isChinese)) {
      assert.ok(token.pinyin, `${item.chinese}: missing pinyin for ${token.text}`);
      assert.ok(token.meaning, `${item.chinese}: missing meaning for ${token.text}`);
      for (const char of token.text) {
        assert.ok(fs.existsSync(path.join(root, 'public/strokes', `${char}.json`)), `missing strokes for ${char}`);
      }
    }
  }
});

test('Lesson 11 study companion covers all 14 new characters with correct stroke counts and meanings', () => {
  const lesson11 = book.lessons.find(item => item.number === 11);
  assert.equal(lesson11.phrases.length, 6);
  assert.deepEqual(lesson11.study.characters.map(item => item.char), ['江', '古', '国', '条', '它', '名', '叫', '长', '最', '母', '亲', '从', '着', '华']);
  for (const item of lesson11.study.characters) {
    const strokeData = JSON.parse(fs.readFileSync(path.join(root, 'public/strokes', `${item.char}.json`), 'utf8'));
    assert.equal(strokeData.strokes.length, item.strokes, `stroke count for ${item.char}`);
  }
  const lines = [...lesson11.study.sentences, ...lesson11.study.patterns, ...lesson11.study.dialogue, ...lesson11.study.questions, ...lesson11.study.reading.lines];
  for (const item of lines) {
    for (const token of tokenizePhrase(item.chinese, item.pinyin).filter(t => t.isChinese)) {
      assert.ok(token.pinyin, `${item.chinese}: missing pinyin for ${token.text}`);
      assert.ok(token.meaning, `${item.chinese}: missing meaning for ${token.text}`);
      for (const char of token.text) assert.ok(fs.existsSync(path.join(root, 'public/strokes', `${char}.json`)), `missing strokes for ${char}`);
    }
  }
});

test('Lesson 12 study companion covers all 14 new characters, erhua words and the play', () => {
  const lesson12 = book.lessons.find(item => item.number === 12);
  assert.equal(lesson12.phrases.length, 6);
  assert.deepEqual(lesson12.study.characters.map(item => item.char), ['假', '以', '旅', '物', '海', '洋', '公', '泳', '帮', '点', '务', '活', '快', '乐']);
  for (const item of lesson12.study.characters) {
    const strokeData = JSON.parse(fs.readFileSync(path.join(root, 'public/strokes', `${item.char}.json`), 'utf8'));
    assert.equal(strokeData.strokes.length, item.strokes, `stroke count for ${item.char}`);
  }
  const lines = [...lesson12.study.sentences, ...lesson12.study.patterns, ...lesson12.study.dialogue, ...lesson12.study.questions, ...lesson12.study.reading.lines];
  for (const item of lines) {
    for (const token of tokenizePhrase(item.chinese, item.pinyin).filter(t => t.isChinese)) {
      assert.ok(token.pinyin, `${item.chinese}: missing pinyin for ${token.text}`);
      assert.ok(token.meaning, `${item.chinese}: missing meaning for ${token.text}`);
      for (const char of token.text) assert.ok(fs.existsSync(path.join(root, 'public/strokes', `${char}.json`)), `missing strokes for ${char}`);
    }
  }
  // Three erhua words in one sentence each share the syllable before 儿.
  const chores = tokenizePhrase(lesson12.phrases[4].chinese, lesson12.phrases[4].pinyin).filter(t => t.isChinese);
  assert.equal(chores.find(t => t.text === '哪儿').pinyin, 'nǎr');
  assert.equal(chores.find(t => t.text === '点儿').pinyin, 'diǎnr');
  assert.equal(chores.find(t => t.text === '家务活儿').pinyin, 'jiā wù huór');
  assert.deepEqual([...new Set(lesson12.study.reading.lines.map(item => item.speaker))], ['狼', '小兔', '小羊', '旁白', '小兔、小羊']);
});

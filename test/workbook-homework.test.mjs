import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildWorkbookHomework } from '../public/workbook-homework.mjs';

const book = JSON.parse(readFileSync(new URL('../data/book2.json', import.meta.url), 'utf8'));
const expected = new Set(['write', 'strokes', 'parts', 'spell', 'cloze', 'order', 'read']);
const printedLastPages = [13, 15, 27, 30, 42, 47, 55, 61, 69, 76, 85, 90];

test('each lesson has a seven-card homework set from the matching A or B workbook', () => {
  for (const lesson of book.lessons) {
    const homework = buildWorkbookHomework(lesson);
    assert.equal(homework.booklet, lesson.number % 2 ? 'A' : 'B');
    assert.equal(homework.lastPage, printedLastPages[lesson.number - 1]);
    assert.equal(homework.cards.length, 7);
    assert.deepEqual(new Set(homework.cards.map(card => card.type)), expected);
    assert.deepEqual(homework.cards.map(card => card.page), [...homework.cards.map(card => card.page)].sort((a, b) => a - b));
    for (const card of homework.cards) {
      assert.equal(card.booklet, homework.booklet);
      assert.ok(card.page >= homework.firstPage && card.page <= homework.lastPage, `lesson ${lesson.number} p.${card.page}`);
      assert.ok(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].includes(card.day));
    }
    const write = homework.cards.find(card => card.type === 'write');
    const strokes = homework.cards.find(card => card.type === 'strokes');
    const strokeData = JSON.parse(readFileSync(new URL(`../public/strokes/${lesson.character}.json`, import.meta.url), 'utf8'));
    assert.equal(write.character, lesson.character);
    assert.equal(strokes.count, strokeData.strokes.length);
    assert.deepEqual([...strokes.options].sort((a, b) => a - b), [strokes.count - 1, strokes.count, strokes.count + 1]);

    for (const type of ['parts', 'spell', 'cloze']) {
      const card = homework.cards.find(item => item.type === type);
      assert.equal(card.options.length, 3);
      assert.equal(new Set(card.options).size, 3);
      assert.ok(card.options.includes(card.answer));
    }
    const order = homework.cards.find(card => card.type === 'order');
    assert.deepEqual([...order.bankOrder].sort((a, b) => a - b), order.answer.map((_, i) => i));
    assert.notDeepEqual(order.bankOrder, order.answer.map((_, i) => i));
    assert.ok(order.answer.length >= 5 && order.english);
    const read = homework.cards.find(card => card.type === 'read');
    assert.ok(lesson.phrases.includes(read.phrase));
    assert.equal(read.page, homework.lastPage);
  }
});

test('Lesson 10 includes full Monday-to-Friday Workbook B daily homework sets (pages 62–76)', () => {
  const lesson10 = book.lessons.find(item => item.number === 10);
  const homework = buildWorkbookHomework(lesson10);
  assert.ok(Array.isArray(homework.days));
  assert.equal(homework.days.length, 5);
  assert.deepEqual(homework.days.map(day => day.day), ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);
  assert.deepEqual(homework.days.map(day => day.chineseDay), ['星期一', '星期二', '星期三', '星期四', '星期五']);
  for (const day of homework.days) {
    assert.ok(day.cards.length >= 8, `${day.day} has at least 8 cards`);
    assert.ok(day.guide.length >= 6, `${day.day} has page-by-page guide entries`);
    for (const card of day.cards) {
      assert.equal(card.booklet, 'B');
      assert.equal(card.day, day.day);
      assert.ok(card.page >= 62 && card.page <= 76, `${day.day} card p.${card.page}`);
      if (card.type === 'write') {
        for (const ch of card.characters || [card.character]) {
          assert.ok(readFileSync(new URL(`../public/strokes/${ch}.json`, import.meta.url), 'utf8'));
        }
      }
      if (card.type === 'strokes') {
        const strokeData = JSON.parse(readFileSync(new URL(`../public/strokes/${card.character}.json`, import.meta.url), 'utf8'));
        assert.equal(card.count, strokeData.strokes.length);
        assert.ok(card.options.includes(card.count));
      }
      if (['parts', 'spell', 'cloze'].includes(card.type)) {
        assert.equal(card.options.length, 3);
        assert.ok(card.options.includes(card.answer));
      }
      if (card.type === 'order') {
        assert.deepEqual([...card.bankOrder].sort((a, b) => a - b), card.answer.map((_, i) => i));
      }
      if (card.type === 'read') {
        assert.ok(lesson10.phrases.includes(card.phrase));
      }
    }
  }
});

test('Lesson 11 includes full Monday-to-Friday Workbook A daily homework sets (pages 70–85)', () => {
  const lesson11 = book.lessons.find(item => item.number === 11);
  const homework = buildWorkbookHomework(lesson11);
  assert.equal(homework.booklet, 'A');
  assert.equal(homework.days.length, 5);
  assert.deepEqual(homework.days.map(day => day.pages), ['70–72', '73–75', '76–79', '80–82', '83–85']);
  const allChars = new Set();
  for (const day of homework.days) {
    assert.ok(day.cards.length >= 10, `${day.day} has at least 10 cards`);
    assert.ok(day.guide.length >= 6, `${day.day} has page-by-page guide entries`);
    assert.equal(new Set(day.cards.map(card => card.id)).size, day.cards.length);
    for (const card of day.cards) {
      assert.equal(card.booklet, 'A');
      assert.equal(card.day, day.day);
      assert.ok(card.page >= 70 && card.page <= 85, `${day.day} card p.${card.page}`);
      if (card.type === 'write') {
        for (const ch of card.characters) {
          allChars.add(ch);
          assert.ok(readFileSync(new URL(`../public/strokes/${ch}.json`, import.meta.url), 'utf8'));
        }
      }
      if (card.type === 'strokes') {
        const strokeData = JSON.parse(readFileSync(new URL(`../public/strokes/${card.character}.json`, import.meta.url), 'utf8'));
        assert.equal(card.count, strokeData.strokes.length, `${card.character} stroke count`);
        assert.ok(card.options.includes(card.count));
      }
      if (['parts', 'spell', 'cloze'].includes(card.type)) {
        assert.equal(new Set(card.options).size, card.options.length);
        assert.ok(card.options.includes(card.answer), `${card.id} answer in options`);
      }
      if (card.type === 'order') {
        assert.equal(new Set(card.answer).size, card.answer.length, `${card.id} has no duplicate word chips`);
        assert.notDeepEqual(card.bankOrder, card.answer.map((_, i) => i));
      }
      if (card.type === 'read') assert.ok(lesson11.phrases.includes(card.phrase));
    }
  }
  assert.deepEqual([...allChars].sort(), [...lesson11.study.characters.map(item => item.char)].sort(), 'every new character is written at least once');
});

test('Lesson 12 includes full Monday-to-Friday Workbook B daily homework sets (pages 77–90)', () => {
  const lesson12 = book.lessons.find(item => item.number === 12);
  const homework = buildWorkbookHomework(lesson12);
  assert.equal(homework.booklet, 'B');
  assert.deepEqual(homework.days.map(day => day.pages), ['77–79', '79–81', '82–84', '85–87', '88–90']);
  const written = new Set();
  for (const day of homework.days) {
    assert.ok(day.cards.length >= 10, `${day.day} has at least 10 cards`);
    assert.ok(day.guide.length >= 6, `${day.day} has page-by-page guide entries`);
    for (const card of day.cards) {
      assert.equal(card.booklet, 'B');
      assert.equal(card.day, day.day);
      assert.ok(card.page >= 77 && card.page <= 90, `${day.day} card p.${card.page}`);
      if (card.type === 'write') {
        for (const ch of card.characters) {
          written.add(ch);
          assert.ok(readFileSync(new URL(`../public/strokes/${ch}.json`, import.meta.url), 'utf8'));
        }
      }
      if (card.type === 'strokes') {
        const strokeData = JSON.parse(readFileSync(new URL(`../public/strokes/${card.character}.json`, import.meta.url), 'utf8'));
        assert.equal(card.count, strokeData.strokes.length, `${card.character} stroke count`);
      }
      if (['parts', 'spell', 'cloze'].includes(card.type)) {
        assert.equal(new Set(card.options).size, card.options.length);
        assert.ok(card.options.includes(card.answer), `${card.id} answer in options`);
      }
      if (card.type === 'order') {
        assert.equal(new Set(card.answer).size, card.answer.length, `${card.id} has no duplicate word chips`);
        assert.notDeepEqual(card.bankOrder, card.answer.map((_, i) => i));
      }
      if (card.type === 'read') assert.ok(lesson12.phrases.includes(card.phrase));
    }
  }
  for (const item of lesson12.study.characters) assert.ok(written.has(item.char), `${item.char} is written at least once`);
});

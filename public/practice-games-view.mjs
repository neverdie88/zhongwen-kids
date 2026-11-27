// Practice Games hub: rendering and interaction for the 12 game types.
// app.js owns routing; this module owns its own state, timers, HanziWriter quizzes and recordings.
import {
  GAME_LIST, GAME_GROUPS, TONE_INFO, todayKey, reviewPool, normalizeReviewStore, gradeReview, reviewQueue,
  buildReviewSession, normalizeGarden, recordGameFinished, gardenStreak, gardenWeek, buildMatchGame, buildFlashRound,
  buildRadicalSort, buildLookalikeRound, buildWriteRound, buildDictationRound, buildEchoLines, buildToneRound,
  buildReadingRound, buildSequenceRounds, sentenceKit, checkSentence, BOX_INTERVALS,
} from './practice-games.mjs?v=20261127-updates';
import { transcriptPinyin } from './transcript-pinyin.mjs';
import { tokenizePhrase, wordMeanings, characterMeanings } from './word-study.mjs?v=20261127-updates';

const SRS_KEY = 'little-lantern-srs-v1';
const GARDEN_KEY = 'little-lantern-garden-v1';
const FLASH_MS = 7000;
const SENTENCE_GOAL = 5;

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const gameInfo = id => GAME_LIST.find(game => game.id === id);
const readJson = key => { try { return JSON.parse(localStorage.getItem(key) || '{}'); } catch { return {}; } };
const writeJson = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
const strokeLoader = (char, onLoad, onError) => {
  fetch(new URL(`strokes/${encodeURIComponent(char)}.json`, import.meta.url)).then(response => {
    if (!response.ok) throw new Error('Stroke order unavailable');
    return response.json();
  }).then(onLoad).catch(onError);
};

export function createPracticeGames({ getBook, getDefaultLesson, speak, chime, toast, requestRender }) {
  const ui = { lesson: null, session: null };
  let srs = normalizeReviewStore(readJson(SRS_KEY));
  let garden = normalizeGarden(readJson(GARDEN_KEY));
  let writer = null;
  let questionTimer = null;
  let flipTimer = null;
  let advanceTimer = null;
  let recording = null;

  const book = () => getBook();
  const lessonData = () => book().lessons.find(item => item.number === ui.lesson) || book().lessons[0];
  const today = () => todayKey();
  const saveSrs = () => { if (!writeJson(SRS_KEY, srs)) toast('Review progress could not be saved on this device.'); };
  const recordMistake = key => { if (/^[cw]:/.test(key || '')) { srs = gradeReview(srs, key, false, today()); saveSrs(); } };
  const wordButton = (text, pinyin, meaning, label = '🎬 Stroke order') => `<button type="button" class="btn btn-light btn-small" data-action="word-detail" data-word="${esc(text)}" data-pinyin="${esc(pinyin)}" data-meaning="${esc(meaning || 'Chinese word')}">${label}</button>`;
  const hearButton = (text, label = '🔊 Hear', rate = '') => `<button type="button" class="btn btn-light btn-small" data-action="game-hear" data-text="${esc(text)}" ${rate ? `data-rate="${rate}"` : ''}>${label}</button>`;
  const mark = (right, wrong) => right || wrong ? `<span class="choice-mark" aria-label="${right ? 'Correct' : 'Wrong'}">${right ? '✓' : '✕'}</span>` : '';

  function clearTimers() {
    clearTimeout(questionTimer); clearTimeout(flipTimer); clearTimeout(advanceTimer);
    questionTimer = flipTimer = advanceTimer = null;
  }
  function releaseWriter() {
    try { writer?.cancelQuiz?.(); } catch { /* The drawing may already be gone. */ }
    writer = null;
  }
  function releaseRecording() {
    if (!recording) return;
    try { if (recording.recorder?.state === 'recording') recording.recorder.stop(); } catch { /* Already stopped. */ }
    recording.stream?.getTracks().forEach(track => track.stop());
    clearTimeout(recording.timer);
    recording.audio?.pause?.();
    if (recording.url) URL.revokeObjectURL(recording.url);
    recording = null;
  }
  function stop() { clearTimers(); releaseWriter(); releaseRecording(); }

  // ---------- Session lifecycle ----------
  function newQuestionState(session) {
    Object.assign(session, { choice: null, wrong: new Set(), missed: false, revealed: false });
  }
  function startGame(id) {
    stop();
    const lesson = lessonData();
    const base = { game: id, lesson: lesson.number, index: 0, score: 0, total: 0, finished: false, rewarded: false, speakOnSetup: '' };
    let session;
    if (id === 'review') {
      const { questions, bonus } = buildReviewSession(reviewPool(book(), lesson.number, srs), srs, today(), { focusLesson: lesson.number });
      session = { ...base, questions, bonus, total: questions.length };
    } else if (id === 'match') {
      const { cards, pairs } = buildMatchGame(lesson);
      session = { ...base, cards, pairs, flipped: [], matched: new Set(), moves: 0, total: pairs.length };
    } else if (id === 'flash') {
      const questions = buildFlashRound(lesson, Math.random, 10, book());
      session = { ...base, questions, total: questions.length, startedAt: 0, timedOut: false };
    } else if (id === 'radical') {
      const round = buildRadicalSort(lesson);
      session = { ...base, ...round, placed: {}, selected: null, wrongTries: 0, hint: '', total: round.tiles.length };
    } else if (id === 'lookalike') {
      const questions = buildLookalikeRound(lesson);
      session = { ...base, questions, total: questions.length };
    } else if (id === 'write') {
      const items = buildWriteRound(lesson);
      session = { ...base, items, total: items.length, mistakes: 0, helped: false, done: false, unavailable: false };
    } else if (id === 'dictation') {
      const items = buildDictationRound(lesson);
      session = { ...base, items, total: items.length, charIndex: 0, mistakes: 0, helped: false, hint: false, done: false, unavailable: false };
    } else if (id === 'echo') {
      const lines = buildEchoLines(lesson);
      session = { ...base, lines, total: lines.length, recStatus: 'idle', rating: 0 };
    } else if (id === 'tone') {
      const items = buildToneRound(lesson);
      session = { ...base, items, total: items.length };
    } else if (id === 'reading') {
      const passages = buildReadingRound(lesson);
      const questions = passages.flatMap((passage, passageIndex) => passage.questions.map(question => ({ ...question, passageIndex })));
      session = { ...base, passages, questions, total: questions.length, showPinyin: false, showEnglish: false };
    } else if (id === 'sequence') {
      const rounds = buildSequenceRounds(lesson);
      session = { ...base, rounds, total: rounds.length, picked: [], checked: false, wrongSlots: new Set(), triedOnce: false };
    } else if (id === 'sentence') {
      const kit = sentenceKit(lesson);
      session = { ...base, kit, pick: { who: null, verb: kit.verb.length === 1 ? kit.verb[0].text : null, what: null }, made: [], feedback: null, total: SENTENCE_GOAL };
    } else return;
    newQuestionState(session);
    ui.session = session;
    queueAutoSpeak();
    requestRender();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function queueAutoSpeak() {
    const session = ui.session;
    if (!session) return;
    if (session.game === 'review') {
      const question = session.questions[session.index];
      if (question?.kind === 'listen') session.speakOnSetup = question.item.text;
    }
    if (session.game === 'dictation' && session.items[session.index]) session.speakOnSetup = session.items[session.index].text;
    if (session.game === 'tone' && session.items[session.index]) session.speakOnSetup = session.items[session.index].word;
    if (session.game === 'echo' && session.lines[session.index]) session.speakOnSetup = session.lines[session.index].chinese;
    if (session.game === 'flash') session.startedAt = 0;
  }
  function advance() {
    const session = ui.session;
    if (!session) return;
    clearTimers(); releaseWriter(); releaseRecording();
    session.index++;
    newQuestionState(session);
    Object.assign(session, { mistakes: 0, helped: false, hint: false, done: false, unavailable: false, charIndex: 0, timedOut: false, recStatus: 'idle', rating: 0, picked: [], checked: false, wrongSlots: new Set(), triedOnce: false });
    if (session.index >= session.total) finish();
    else queueAutoSpeak();
    requestRender();
  }
  function finish() {
    const session = ui.session;
    session.finished = true;
    if (!session.rewarded) {
      session.rewarded = true;
      garden = recordGameFinished(garden, session.game, today());
      writeJson(GARDEN_KEY, garden);
      chime();
    }
  }
  const starsFor = session => {
    const ratio = session.total ? session.score / session.total : 1;
    return ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1;
  };

  // ---------- Hub ----------
  function renderGarden() {
    const week = gardenWeek(garden, today());
    const streak = gardenStreak(garden, today());
    const todayCount = garden.days[today()] || 0;
    return `<section class="games-garden panel" aria-label="My Chinese garden">
      <div class="games-garden-head"><div><span class="eyebrow">我的中文花园 · My garden</span><h2>${streak ? `🔥 ${streak}-day streak` : 'Plant your first flower today'}</h2>
        <p>Every finished game waters today’s plant: 🌱 → 🌿 → 🌷 → 🌻. ${todayCount ? `You played ${todayCount} game${todayCount === 1 ? '' : 's'} today.` : 'Play one game to start growing.'}</p></div>
        <div class="games-garden-total"><strong>${garden.total}</strong><span>games finished</span></div></div>
      <div class="games-week" role="list">${week.map(day => `<div class="games-day ${day.isToday ? 'today' : ''}" role="listitem" aria-label="${day.label}: ${day.count} games"><span class="games-plant" aria-hidden="true">${day.plant}</span><small>${day.isToday ? 'Today' : day.label}</small></div>`).join('')}</div>
      <div class="games-stickers" aria-label="Game stickers">${GAME_LIST.map(game => `<span class="games-sticker ${garden.badges[game.id] ? 'earned' : ''}" title="${esc(game.english)}${garden.badges[game.id] ? ` · played ${garden.badges[game.id]}×` : ' · not played yet'}"><span aria-hidden="true">${game.icon}</span>${garden.badges[game.id] ? `<b>${garden.badges[game.id]}</b>` : ''}</span>`).join('')}</div>
    </section>`;
  }
  function renderHub() {
    const lesson = lessonData();
    const queue = reviewQueue(reviewPool(book(), lesson.number, srs), srs, today(), { focusLesson: lesson.number });
    const reviewCount = queue.dueCount + queue.newCount;
    const tile = game => `<button type="button" class="games-tile ${game.recommended ? 'recommended' : ''}" data-action="game-start" data-game="${game.id}">
      ${game.recommended ? '<span class="games-tag">★ Top pick</span>' : ''}<span class="games-tile-icon" aria-hidden="true">${game.icon}</span>
      <strong class="hanzi">${esc(game.title)}</strong><span class="games-tile-en">${esc(game.english)}</span><small>${esc(game.blurb)}</small>
      ${garden.badges[game.id] ? `<span class="games-played">✓ played ${garden.badges[game.id]}×</span>` : ''}</button>`;
    return `<div class="section-intro games-intro"><span class="eyebrow">Book 2 · Practice games</span><h1 class="page-title">Practice games 🎲</h1>
      <p class="lead">Short games that build memory, character sense, listening and reading. Pick a lesson, then choose a game. Five minutes a day works better than one long session.</p></div>
      <section class="games-setup panel"><label class="homework-field">Lesson<select id="games-lesson">${book().lessons.map(item => `<option value="${item.number}" ${item.number === lesson.number ? 'selected' : ''}>${item.number}. ${esc(item.title)} · ${esc(item.englishTitle)}</option>`).join('')}</select></label>
        <div class="games-review-hero"><div><span class="games-tile-icon" aria-hidden="true">🔁</span><div><strong><span class="hanzi">今日复习</span> · Daily Review</strong>
          <p>${reviewCount ? `${queue.dueCount} word${queue.dueCount === 1 ? '' : 's'} due${queue.newCount ? ` + ${queue.newCount} new from Lesson ${lesson.number}` : ''}. Words missed in any game come back here.` : 'All caught up! Play for bonus practice.'}</p></div></div>
          <button type="button" class="btn btn-primary" data-action="game-start" data-game="review">${reviewCount ? `Start review (${Math.min(10, reviewCount)})` : 'Bonus practice'} →</button></div></section>
      ${renderGarden()}
      ${GAME_GROUPS.map(group => `<section class="games-group"><h2><span class="hanzi">${esc(group.chinese)}</span> · ${esc(group.title)}</h2><div class="games-grid">${GAME_LIST.filter(game => game.group === group.id).map(tile).join('')}</div></section>`).join('')}`;
  }

  // ---------- Game screens ----------
  function frame(body, { counter = true } = {}) {
    const session = ui.session;
    const info = gameInfo(session.game);
    const lesson = lessonData();
    const percent = session.total ? Math.round(100 * Math.min(session.index, session.total) / session.total) : 0;
    return `<div class="section-intro games-intro"><button class="review-back" data-action="game-back">← All games</button>
      <span class="eyebrow">Lesson ${lesson.number} · <span class="hanzi">${esc(lesson.title)}</span></span>
      <h1 class="page-title"><span aria-hidden="true">${info.icon}</span> <span class="hanzi">${esc(info.title)}</span> · ${esc(info.english)}</h1></div>
      ${counter ? `<div class="homework-top games-top"><span>${Math.min(session.index, session.total)} of ${session.total} done</span><span>⭐ ${session.score}</span></div>
      <div class="homework-meter games-meter" role="progressbar" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100" aria-label="Game progress"><span style="width:${percent}%"></span></div>` : ''}
      <section class="games-card panel" aria-live="polite">${body}</section>`;
  }
  function renderFinish() {
    const session = ui.session;
    const info = gameInfo(session.game);
    const stars = starsFor(session);
    const streak = gardenStreak(garden, today());
    const extra = session.game === 'sentence' ? `<div class="games-made">${session.made.map(item => `<button type="button" class="games-made-item hanzi" data-action="game-hear" data-text="${esc(item.chinese)}">🔊 ${esc(item.chinese)}<small>${esc(item.english)}</small></button>`).join('')}</div>` : '';
    return frame(`<div class="games-finish"><div class="result-stars" aria-label="${stars} of 3 stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
      <h2>${stars === 3 ? 'Amazing!' : stars === 2 ? 'Great work!' : 'Good practice!'} <span class="hanzi">${stars === 3 ? '太棒了！' : stars === 2 ? '真不错！' : '加油！'}</span></h2>
      <p>${session.game === 'echo' || session.game === 'sentence' ? `You finished ${esc(info.english)}.` : `You got ${session.score} of ${session.total} right on the first try.`}${['review', 'echo', 'sentence', 'match'].includes(session.game) ? '' : ' Anything you missed has been added to 今日复习.'}</p>
      ${extra}
      <div class="games-reward"><span aria-hidden="true">🌱</span><div><strong>A new plant grew in your garden!</strong><span>${streak ? `🔥 ${streak}-day streak · ` : ''}${garden.days[today()] || 0} game${(garden.days[today()] || 0) === 1 ? '' : 's'} today</span></div></div>
      <div class="card-actions"><button class="btn btn-light" data-action="game-replay">Play again</button><button class="btn btn-primary" data-action="game-back">More games →</button></div></div>`, { counter: false });
  }
  const optionButtons = (options, session, { hanzi = false, answer } = {}) => `<div class="workbook-options games-options">${options.map((option, index) => {
    const right = session.choice === option;
    const wrong = session.wrong.has(option);
    const locked = session.choice !== null || session.revealed;
    const reveal = session.revealed && option === answer;
    return `<button type="button" class="option ${hanzi ? 'hanzi option-hanzi' : 'games-option-text'} ${right || reveal ? 'correct' : wrong ? 'wrong' : ''}" data-action="game-option" data-index="${index}" ${locked || wrong ? 'disabled' : ''}>${esc(option)}${mark(right || reveal, wrong)}</button>`;
  }).join('')}</div>`;
  const nextButton = (label = 'Next →') => `<div class="card-actions"><button class="btn btn-mint" data-action="game-next">${label}</button></div>`;
  const tryFeedback = session => session.wrong.size && session.choice === null && !session.revealed ? '<div class="feedback try" role="status">✕ Not that one. Try again!</div>' : '';

  function renderReview() {
    const session = ui.session;
    const question = session.questions[session.index];
    const { item } = question;
    const answered = session.choice !== null;
    const prompt = question.kind === 'meaning'
      ? `<p class="games-prompt">What does this mean?</p><div class="games-big hanzi">${esc(item.text)}</div><div class="games-pinyin">${esc(item.pinyin)}</div>${hearButton(item.text)}`
      : question.kind === 'listen'
        ? `<p class="games-prompt">Listen. Which one did you hear?</p><button type="button" class="games-listen-btn" data-action="game-hear" data-text="${esc(item.text)}" aria-label="Play the word again">🔊</button>${hearButton(item.text, '🐢 Slower', '0.55')}`
        : `<p class="games-prompt">Which Chinese word means…</p><div class="games-clue">${esc(item.meaning)}</div>`;
    const state = srs[question.key];
    const nextDays = state ? BOX_INTERVALS[state.box] : 0;
    return frame(`${session.bonus && session.index === 0 ? '<div class="feedback good">All caught up! These are bonus practice words.</div>' : ''}
      <span class="exercise-tag">Card ${session.index + 1} of ${session.total} · ${item.lesson ? `from Lesson ${item.lesson}` : 'missed in a game'}</span>${prompt}
      ${optionButtons(question.options, session, { hanzi: question.kind !== 'meaning', answer: question.answer })}${tryFeedback(session)}
      ${answered ? `<div class="workbook-answer"><div class="workbook-answer-pinyin">${esc(item.pinyin)}</div><div class="workbook-answer-chinese hanzi">${esc(item.text)}</div><p>${esc(item.meaning)}</p>
        <p class="games-srs-note">${session.missed ? '🔁 We will practise this again today.' : `✓ Next review in ${nextDays} day${nextDays === 1 ? '' : 's'}.`}</p>
        <div class="card-actions">${hearButton(item.text)}${wordButton(item.text, item.pinyin, item.meaning)}</div></div>${nextButton()}` : ''}`);
  }

  function renderMatch() {
    const session = ui.session;
    return frame(`<p class="games-prompt">Flip two cards. Match each Chinese word with its meaning.</p>
      <div class="games-match-grid">${session.cards.map(card => {
        const open = session.flipped.includes(card.id) || session.matched.has(card.id);
        return `<button type="button" class="games-match-card ${open ? 'open' : ''} ${session.matched.has(card.id) ? 'matched' : ''} ${card.face}" data-action="game-card" data-id="${esc(card.id)}" ${session.matched.has(card.id) ? 'disabled' : ''} aria-label="${open ? esc(card.text) : 'Hidden card'}">
          ${open ? (card.face === 'hanzi' ? `<span class="hanzi">${esc(card.text)}</span><small>${esc(card.pinyin)}</small>` : `<span class="games-match-meaning">${esc(card.text)}</span>`) : '<span aria-hidden="true">🏮</span>'}</button>`;
      }).join('')}</div><p class="hint">Moves: ${session.moves} · Pairs found: ${session.matched.size / 2} of ${session.pairs.length}</p>`);
  }

  function renderFlash() {
    const session = ui.session;
    const question = session.questions[session.index];
    const answered = session.choice !== null || session.revealed;
    return frame(`<p class="games-prompt">Quick! What does it mean?</p>
      <div class="games-timer"><span id="games-timer-bar" class="${answered ? 'stopped' : ''}"></span></div>
      <div class="games-big hanzi">${esc(question.item.text)}</div>
      ${optionButtons(question.options, session, { answer: question.answer })}
      ${session.timedOut ? '<div class="feedback try" role="status">⏰ Time’s up! Here is the answer.</div>' : session.revealed ? '<div class="feedback try" role="status">✕ Not quite. Here is the answer.</div>' : session.choice !== null ? '<div class="feedback good" role="status">✓ Fast and correct!</div>' : ''}
      ${answered ? `<div class="workbook-answer"><div class="workbook-answer-pinyin">${esc(question.item.pinyin)}</div><div class="workbook-answer-chinese hanzi">${esc(question.item.text)}</div><p>${esc(question.item.meaning)}</p></div>${session.choice === null ? nextButton() : ''}` : ''}`);
  }

  function renderRadical() {
    const session = ui.session;
    const remaining = session.tiles.filter(tile => !session.placed[tile.char]);
    return frame(`<p class="games-prompt">Tap a character, then tap the basket with its radical (部首).</p>
      <div class="games-radical-bank" aria-label="Characters to sort">${remaining.map(tile => `<button type="button" class="games-radical-tile hanzi ${session.selected === tile.char ? 'selected' : ''}" data-action="game-tile" data-char="${esc(tile.char)}" aria-pressed="${session.selected === tile.char}">${esc(tile.char)}<small>${esc(tile.pinyin)}</small></button>`).join('') || '<span class="hint">All sorted! 🎉</span>'}</div>
      ${session.hint ? `<div class="feedback ${session.hint.startsWith('✓') ? 'good' : 'try'}" role="status">${esc(session.hint)}</div>` : ''}
      <div class="games-buckets">${session.buckets.map(bucket => `<button type="button" class="games-bucket" data-action="game-bucket" data-radical="${esc(bucket.radical)}">
        <span class="games-bucket-radical hanzi">${esc(bucket.radical)}</span><span class="games-bucket-name"><span class="hanzi">${esc(bucket.name)}</span> · ${esc(bucket.english)}</span>
        <span class="games-bucket-items hanzi">${session.tiles.filter(tile => session.placed[tile.char] === bucket.radical).map(tile => `<span>${esc(tile.char)}</span>`).join('')}</span></button>`).join('')}</div>
      ${remaining.length ? '' : nextButton('Finish ★')}`);
  }

  function renderLookalike() {
    const session = ui.session;
    const question = session.questions[session.index];
    const answered = session.choice !== null;
    const blank = `<span class="workbook-blank">${answered ? esc(question.answer) : '?'}</span>`;
    const sentence = question.whole ? blank : `${esc(question.before)}${blank}${esc(question.after)}`;
    return frame(`<p class="games-prompt">Which character is correct? Look closely!</p>
      <div class="workbook-sentence hanzi">${sentence}</div><p class="games-clue-small">${esc(question.english)}</p>
      <div class="card-actions">${hearButton(question.sentence)}</div>
      ${optionButtons(question.options, session, { hanzi: true })}${tryFeedback(session)}
      ${answered ? `<div class="workbook-answer"><div class="workbook-answer-pinyin">${esc(question.pinyin)}</div><div class="workbook-answer-chinese hanzi">${esc(question.sentence)}</div><p>🔍 ${esc(question.tip)}</p>
        <div class="card-actions">${question.whole ? '' : wordButton(question.answer, transcriptPinyin(question.answer), '')}</div></div>${nextButton()}` : ''}`);
  }

  function renderWrite() {
    const session = ui.session;
    const item = session.items[session.index];
    return frame(`<p class="games-prompt">Write this character from memory. No outline: every stroke is checked.</p>
      <div class="games-write-clue"><div><div class="games-pinyin">${esc(item.pinyin)}</div><strong>${esc(item.meaning)}</strong></div>${hearButton(item.text)}</div>
      <div class="games-writer-wrap"><div id="games-writer" class="games-writer" aria-label="Writing square"></div></div>
      ${session.done ? `<div class="feedback ${session.mistakes <= 2 && !session.helped ? 'good' : 'try'}" role="status">${session.unavailable ? 'Checked on paper ✓' : session.mistakes <= 2 && !session.helped ? `✓ Great writing! ${session.mistakes} mistake${session.mistakes === 1 ? '' : 's'}.` : `Done with ${session.mistakes} mistake${session.mistakes === 1 ? '' : 's'}${session.helped ? ' and a peek' : ''}. We will practise it again.`}</div>
        <div class="workbook-answer"><div class="workbook-answer-chinese hanzi">${esc(item.text)}</div><div class="card-actions">${wordButton(item.text, item.pinyin, item.meaning)}</div></div>${nextButton()}`
        : `<div class="card-actions"><button class="btn btn-light" data-action="game-write-outline">👀 Peek at outline</button><button class="btn btn-light" data-action="game-write-restart">↻ Start again</button></div>
        <p class="hint" id="games-write-status" role="status">After 3 misses on a stroke, a hint stroke flashes.</p>`}
      ${session.unavailable && !session.done ? `<div class="feedback try">Stroke checking is not available for this character. Write it on paper, then check.</div><div class="card-actions"><button class="btn btn-primary" data-action="game-write-paper">Show answer ✓</button></div>` : ''}`);
  }

  function renderDictation() {
    const session = ui.session;
    const item = session.items[session.index];
    return frame(`<p class="games-prompt">听写 · Listen and write the word.</p>
      <div class="games-dictation-head"><button type="button" class="games-listen-btn" data-action="game-hear" data-text="${esc(item.text)}" aria-label="Hear the word again">🔊</button>${hearButton(item.text, '🐢 Slower', '0.55')}</div>
      ${session.hint || session.done ? `<div class="games-write-clue"><div><div class="games-pinyin">${esc(item.pinyin)}</div><strong>${esc(item.meaning)}</strong></div></div>` : ''}
      <div class="games-dictation-slots">${item.chars.map((char, index) => index < session.charIndex || session.done
        ? `<div class="games-slot filled hanzi">${esc(char)}</div>`
        : index === session.charIndex ? '<div class="games-slot current"><div id="games-writer" class="games-writer small"></div></div>' : '<div class="games-slot"></div>').join('')}</div>
      ${session.done ? `<div class="feedback ${session.mistakes <= item.chars.length * 2 && !session.helped ? 'good' : 'try'}" role="status">${session.mistakes <= item.chars.length * 2 && !session.helped ? '✓ Correct dictation!' : 'Finished. This word goes to 今日复习 for more practice.'}</div>
        <div class="workbook-answer"><div class="workbook-answer-pinyin">${esc(item.pinyin)}</div><div class="workbook-answer-chinese hanzi">${esc(item.text)}</div><p>${esc(item.meaning)}</p><div class="card-actions">${wordButton(item.text, item.pinyin, item.meaning)}</div></div>${nextButton()}`
        : `<div class="card-actions"><button class="btn btn-light" data-action="game-dict-hint" ${session.hint ? 'disabled' : ''}>💡 Pinyin hint</button><button class="btn btn-light" data-action="game-write-outline">👀 Peek</button></div>
        <p class="hint" id="games-write-status" role="status">Character ${session.charIndex + 1} of ${item.chars.length}. Write it in the square.</p>`}
      ${session.unavailable && !session.done ? `<div class="feedback try">Stroke checking is not available for this character. Write it on paper, then check.</div><div class="card-actions"><button class="btn btn-primary" data-action="game-write-paper">Show answer ✓</button></div>` : ''}`);
  }

  function renderEcho() {
    const session = ui.session;
    const line = session.lines[session.index];
    const status = session.recStatus;
    return frame(`<p class="games-prompt">1 Listen · 2 Record yourself · 3 Compare</p>
      <div class="games-echo-line"><div class="games-pinyin">${esc(line.pinyin)}</div><div class="games-echo-chinese hanzi">${esc(line.chinese)}</div><p>${esc(line.english)}</p></div>
      <div class="card-actions games-echo-actions">${hearButton(line.chinese, '🔊 Listen')}${hearButton(line.chinese, '🐢 Slow', '0.55')}
        ${status === 'recording' ? '<button class="btn btn-primary games-recording" data-action="game-echo-stop">■ Stop recording</button>' : `<button class="btn btn-primary" data-action="game-echo-record" ${status === 'starting' ? 'disabled' : ''}>🎙 ${status === 'recorded' ? 'Record again' : 'Record me'}</button>`}
        ${status === 'recorded' ? '<button class="btn btn-mint" data-action="game-echo-play">▶ My voice</button>' : ''}</div>
      ${status === 'starting' ? '<p class="hint" role="status">Starting the microphone… allow microphone access if your browser asks.</p>' : ''}
      ${status === 'recording' ? '<p class="hint" role="status">Recording… say the sentence, then tap Stop.</p>' : ''}
      ${status === 'error' ? '<div class="feedback try" role="status">The microphone could not start. You can still listen and repeat out loud.</div>' : ''}
      ${status === 'recorded' || status === 'error' ? `<div class="games-rate"><p>Play your voice, then the model. How close did it sound?</p><div class="card-actions">
        ${[['1', '😐 Keep practising'], ['2', '🙂 Close'], ['3', '😄 Just like it!']].map(([value, label]) => `<button class="btn ${session.rating === Number(value) ? 'btn-primary' : 'btn-light'}" data-action="game-echo-rate" data-rating="${value}">${label}</button>`).join('')}</div></div>` : ''}
      ${session.rating || status === 'error' ? nextButton() : `<div class="card-actions"><button class="btn btn-light" data-action="game-next">Skip →</button></div>`}`);
  }

  function renderTone() {
    const session = ui.session;
    const item = session.items[session.index];
    const answered = session.choice !== null;
    const chars = Array.from(item.word);
    let hanIndex = -1;
    const word = chars.map(char => {
      if (/\p{Script=Han}/u.test(char)) hanIndex++;
      return hanIndex === item.index && /\p{Script=Han}/u.test(char) ? `<mark>${esc(char)}</mark>` : esc(char);
    }).join('');
    return frame(`<p class="games-prompt">Listen. What tone is the <mark class="hanzi">${esc(item.char)}</mark> in this word?</p>
      <div class="games-big hanzi games-tone-word">${word}</div>${answered ? `<div class="games-pinyin">${esc(item.wordPinyin)}</div>` : ''}
      <div class="card-actions">${hearButton(item.word, '🔊 Hear the word')}${hearButton(item.char, `🔊 Just ${item.char}`)}</div>
      <div class="games-tone-grid">${TONE_INFO.slice(1).map(info => {
        const right = answered && info.tone === item.tone;
        const wrong = session.wrong.has(info.tone);
        return `<button type="button" class="games-tone-btn tone-${info.tone} ${right ? 'correct' : wrong ? 'wrong' : ''}" data-action="game-tone" data-tone="${info.tone}" ${answered || wrong ? 'disabled' : ''}>
          <span class="games-tone-mark">${info.mark}</span><strong class="hanzi">${info.name}</strong><small>${info.english}</small>${mark(right, wrong)}</button>`;
      }).join('')}</div>
      <div class="games-tone-examples"><span>Hear the four tones:</span>${TONE_INFO.slice(1).map(info => `<button type="button" class="btn btn-light btn-small" data-action="game-hear" data-text="${info.example}">${info.examplePinyin}</button>`).join('')}</div>
      ${tryFeedback(session)}${answered ? `<div class="feedback good" role="status">✓ ${esc(item.char)} is <strong>${esc(item.pinyin)}</strong> · ${TONE_INFO[item.tone].name} (${TONE_INFO[item.tone].english}).</div>${nextButton()}` : ''}`);
  }

  function renderClickableWords(chinese, pinyin = '') {
    const tokens = tokenizePhrase(chinese, pinyin || transcriptPinyin(chinese));
    return tokens.map(token => token.isChinese
      ? `<button type="button" class="reading-word hanzi" data-action="word-detail" data-word="${esc(token.text)}" data-pinyin="${esc(token.pinyin || transcriptPinyin(token.text))}" data-meaning="${esc(token.meaning || wordMeanings[token.text] || characterMeanings[token.text] || 'Chinese word')}" title="Tap for pinyin, meaning & stroke order">${esc(token.text)}</button>`
      : `<span class="reading-punct hanzi">${esc(token.text)}</span>`).join('');
  }

  function renderReading() {
    const session = ui.session;
    const question = session.questions[session.index];
    const passage = session.passages[question.passageIndex];
    const answered = session.choice !== null;
    const lines = passage.lines?.length ? passage.lines : [{ chinese: passage.text, pinyin: transcriptPinyin(passage.text), english: '' }];
    const speakers = [...new Set(lines.map(line => line.speaker).filter(Boolean))];
    const hasEnglish = lines.some(line => line.english);
    return frame(`<div class="games-passage"><div class="games-passage-head"><strong><span class="hanzi">《${esc(passage.title)}》</span> · ${esc(passage.english)}</strong>
        <div class="card-actions">${hearButton(passage.text, '🔊 Read it to me')}<button type="button" class="btn btn-light btn-small ${session.showPinyin ? 'active' : ''}" data-action="game-toggle-pinyin" aria-pressed="${session.showPinyin}">${session.showPinyin ? 'Hide' : 'Show'} pinyin</button>${hasEnglish ? `<button type="button" class="btn btn-light btn-small ${session.showEnglish ? 'active' : ''}" data-action="game-toggle-english" aria-pressed="${session.showEnglish}">${session.showEnglish ? 'Hide' : 'Show'} English</button>` : ''}</div></div>
        <p class="games-passage-hint">Tap any Chinese word for pinyin, meaning, and stroke order.</p>
        <div class="games-passage-lines ${passage.isDialogue ? 'is-dialogue' : ''}">${lines.map(line => {
          const speakerIdx = line.speaker ? speakers.indexOf(line.speaker) % 4 : -1;
          return `<div class="games-passage-line ${line.speaker ? `is-dialogue speaker-${speakerIdx}` : ''}">
            ${line.speaker ? `<span class="games-speaker-badge hanzi">${esc(line.speaker)}</span>` : ''}
            <div class="games-line-body">
              <div class="games-line-zh hanzi">${renderClickableWords(line.chinese, line.pinyin)}</div>
              ${session.showPinyin ? `<div class="games-line-py">${esc(line.pinyin || transcriptPinyin(line.chinese))}</div>` : ''}
              ${session.showEnglish && line.english ? `<div class="games-line-en">${esc(line.english)}</div>` : ''}
            </div>
            <button type="button" class="games-line-hear" data-action="game-hear" data-text="${esc(line.chinese)}" aria-label="Hear this line" title="Hear this line">🔊</button>
          </div>`;
        }).join('')}</div></div>
      <span class="exercise-tag">Question ${session.index + 1} of ${session.total}</span>
      <div class="games-question"><div class="hanzi games-question-zh">${renderClickableWords(question.q)}</div>${hearButton(question.q)}<p>${esc(question.en)}</p></div>
      ${optionButtons(question.options, session, { hanzi: !question.english })}${tryFeedback(session)}
      ${answered ? `<div class="feedback good" role="status">✓ ${esc(question.answer)}</div>${nextButton()}` : ''}`);
  }

  function renderSequence() {
    const session = ui.session;
    const round = session.rounds[session.index];
    const byId = id => round.items.find(item => item.id === id);
    const bank = round.order.filter(id => !session.picked.includes(id));
    const card = (item, extra = '') => `${item.emoji ? `<span class="games-seq-emoji" aria-hidden="true">${item.emoji}</span>` : ''}<span class="hanzi">${esc(item.chinese)}</span>${item.english && session.checked ? `<small>${esc(item.english)}</small>` : ''}${extra}`;
    const correct = session.checked && !session.wrongSlots.size;
    return frame(`<p class="games-prompt">${esc(round.english)} · <span class="hanzi">${esc(round.title)}</span></p><p class="hint">Tap the cards in order: what happens first?</p>
      <ol class="games-seq-slots">${round.items.map((_, slot) => {
        const id = session.picked[slot];
        const item = id === undefined ? null : byId(id);
        return `<li class="games-seq-slot ${item ? 'filled' : ''} ${session.wrongSlots.has(slot) ? 'wrong' : ''} ${correct ? 'correct' : ''}">${item ? `<button type="button" class="games-seq-card" data-action="game-seq-remove" data-slot="${slot}" ${session.checked ? 'disabled' : ''}>${card(item)}</button>` : `<span class="games-seq-empty">${slot + 1}</span>`}</li>`;
      }).join('')}</ol>
      <div class="games-seq-bank">${bank.map(id => `<button type="button" class="games-seq-card" data-action="game-seq-add" data-id="${id}">${card(byId(id))}</button>`).join('')}</div>
      ${session.checked ? (correct ? `<div class="feedback good" role="status">✓ Perfect order!</div><div class="card-actions">${hearButton(round.items.map(item => item.chinese).join(''), '🔊 Hear the story')}</div>${nextButton()}`
        : `<div class="feedback try" role="status">✕ The red cards are in the wrong place. Try again!</div><div class="card-actions"><button class="btn btn-primary" data-action="game-seq-retry">Fix it</button></div>`)
        : `<div class="card-actions"><button class="btn btn-light" data-action="game-seq-clear" ${session.picked.length ? '' : 'disabled'}>Start over</button><button class="btn btn-primary" data-action="game-seq-check" ${session.picked.length === round.items.length ? '' : 'disabled'}>Check order</button></div>`}`);
  }

  function renderSentence() {
    const session = ui.session;
    const { kit, pick } = session;
    const column = (name, label, items) => `<div class="games-sentence-col"><h3>${label}</h3>${items.map(item => `<button type="button" class="games-chip hanzi ${pick[name] === item.text ? 'active' : ''}" data-action="game-pick" data-col="${name}" data-text="${esc(item.text)}" ${items.length === 1 ? 'disabled' : ''}>${esc(item.text)}<small>${esc(typeof item.en === 'string' ? item.en : item.en.first)}</small></button>`).join('')}</div>`;
    const feedback = session.feedback;
    return frame(`<p class="games-prompt">${esc(kit.english)} · <span class="hanzi">${esc(kit.title)}</span></p><p class="hint">Pick one from each column. Make ${SENTENCE_GOAL} different sentences that make sense.</p>
      <div class="games-sentence-preview hanzi">${esc(pick.who || '＿')}${esc(pick.verb || '＿')}${esc(pick.what || '＿')}。</div>
      <div class="games-sentence-cols">${column('who', kit.labels?.[0] || 'Who? 谁', kit.who)}${column('verb', kit.labels?.[1] || 'Verb', kit.verb)}${column('what', kit.labels?.[2] || 'Does what? 做什么', kit.what)}</div>
      ${feedback ? `<div class="feedback ${feedback.ok ? 'good' : 'try'}" role="status">${feedback.ok ? `✓ ${esc(feedback.chinese)} ${esc(feedback.english)}${feedback.repeat ? ' (You already made this one. Try a new one!)' : ''}` : esc(feedback.silly)}</div>` : ''}
      <div class="games-made">${session.made.map(item => `<button type="button" class="games-made-item hanzi" data-action="game-hear" data-text="${esc(item.chinese)}">🔊 ${esc(item.chinese)}<small>${esc(item.english)}</small></button>`).join('')}</div>
      ${session.made.length >= SENTENCE_GOAL ? `<div class="card-actions"><button class="btn btn-mint" data-action="game-sentence-finish">Finish ★</button></div>` : ''}`);
  }

  function renderGames() {
    const session = ui.session;
    if (ui.lesson === null) ui.lesson = getDefaultLesson();
    if (!session) return renderHub();
    if (session.finished) return renderFinish();
    return ({ review: renderReview, match: renderMatch, flash: renderFlash, radical: renderRadical, lookalike: renderLookalike, write: renderWrite,
      dictation: renderDictation, echo: renderEcho, tone: renderTone, reading: renderReading, sequence: renderSequence, sentence: renderSentence })[session.game]();
  }

  // ---------- After render: timers, auto audio, writing quizzes ----------
  function setup() {
    const session = ui.session;
    clearTimeout(questionTimer);
    releaseWriter();
    if (!session || session.finished) return;
    if (session.speakOnSetup) { const text = session.speakOnSetup; session.speakOnSetup = ''; setTimeout(() => speak(text), 250); }
    if (session.game === 'flash' && session.choice === null && !session.revealed) {
      if (!session.startedAt) session.startedAt = Date.now();
      const remaining = Math.max(0, FLASH_MS - (Date.now() - session.startedAt));
      const bar = document.getElementById('games-timer-bar');
      if (bar) { bar.style.animationDuration = `${FLASH_MS}ms`; bar.style.animationDelay = `-${FLASH_MS - remaining}ms`; }
      questionTimer = setTimeout(() => {
        if (ui.session !== session || session.choice !== null || session.revealed) return;
        session.timedOut = true; session.revealed = true; session.missed = true;
        recordMistake(session.questions[session.index].item.key);
        requestRender();
      }, remaining);
    }
    if ((session.game === 'write' || session.game === 'dictation') && !session.done) mountWriter(session);
  }

  function mountWriter(session) {
    const element = document.getElementById('games-writer');
    if (!element) return;
    const char = session.game === 'write' ? session.items[session.index].text : session.items[session.index].chars[session.charIndex];
    if (session.unavailable) { element.innerHTML = `<span class="games-writer-missing">✍️</span>`; return; }
    if (!window.HanziWriter) { session.unavailable = true; requestRender(); return; }
    const size = Math.min(element.clientWidth || 300, 320);
    const status = document.getElementById('games-write-status');
    const current = window.HanziWriter.create(element, char, {
      width: size, height: size, padding: 14, showOutline: false, showCharacter: false,
      strokeColor: '#25334a', outlineColor: '#e5ddd4', highlightColor: '#74d2b4', drawingColor: '#df6b56', drawingWidth: 24,
      charDataLoader: strokeLoader,
      onLoadCharDataError: () => {
        if (ui.session !== session) return;
        session.unavailable = true;
        requestRender();
      },
    });
    writer = current;
    current.quiz({
      showHintAfterMisses: 3, leniency: 1.15,
      onMistake: () => {
        session.mistakes++;
        if (status) status.textContent = `Not quite. Try that stroke again. (${session.mistakes} mistake${session.mistakes === 1 ? '' : 's'})`;
      },
      onCorrectStroke: data => { if (status) status.textContent = `✓ Stroke ${data.strokeNum + 1} of ${data.strokeNum + 1 + data.strokesRemaining}`; },
      onComplete: () => {
        if (ui.session !== session || writer !== current) return;
        if (session.game === 'dictation' && session.charIndex < session.items[session.index].chars.length - 1) {
          session.charIndex++;
          chime();
          requestRender();
          return;
        }
        completeWriting(session);
      },
    });
  }
  function completeWriting(session) {
    session.done = true;
    const item = session.items[session.index];
    const limit = session.game === 'write' ? 2 : item.chars.length * 2;
    const good = !session.unavailable && session.mistakes <= limit && !session.helped;
    if (good) { session.score++; chime(); srs = gradeReview(srs, item.key, true, today()); saveSrs(); }
    else if (!session.unavailable) recordMistake(item.key);
    if (session.unavailable) session.score++;
    requestRender();
  }

  // ---------- Recording for echo reading ----------
  async function startRecording() {
    const session = ui.session;
    releaseRecording();
    window.speechSynthesis?.cancel?.();
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { session.recStatus = 'error'; requestRender(); return; }
    const current = { recorder: null, stream: null, url: '', chunks: [], timer: null, audio: null };
    recording = current;
    session.recStatus = 'starting';
    requestRender();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      if (recording !== current) { stream.getTracks().forEach(track => track.stop()); return; }
      current.stream = stream;
      const mimeType = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find(type => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      current.recorder = recorder;
      recorder.ondataavailable = event => { if (event.data?.size) current.chunks.push(event.data); };
      recorder.onstop = () => {
        stream.getTracks().forEach(track => track.stop());
        clearTimeout(current.timer);
        if (recording !== current || ui.session !== session) return;
        const blob = new Blob(current.chunks, { type: recorder.mimeType || mimeType || 'audio/webm' });
        current.url = URL.createObjectURL(blob);
        session.recStatus = 'recorded';
        requestRender();
        playRecording();
      };
      recorder.start();
      session.recStatus = 'recording';
      current.timer = setTimeout(() => { if (recorder.state === 'recording') recorder.stop(); }, 12000);
      requestRender();
    } catch {
      if (recording === current) recording = null;
      session.recStatus = 'error';
      requestRender();
    }
  }
  function playRecording() {
    if (!recording?.url) return;
    recording.audio?.pause?.();
    recording.audio = new Audio(recording.url);
    recording.audio.play().catch(() => toast('Your recording could not be played.'));
  }

  // ---------- Click handling ----------
  function answerChoice(option) {
    const session = ui.session;
    if (session.choice !== null || session.revealed || session.wrong.has(option)) return;
    if (session.game === 'review') {
      const question = session.questions[session.index];
      if (option === question.answer) {
        session.choice = option;
        if (!session.missed) session.score++;
        srs = gradeReview(srs, question.key, !session.missed, today()); saveSrs();
        chime();
        speak(question.item.text);
      } else {
        session.wrong.add(option);
        session.missed = true;
        if (question.kind !== 'meaning') speak(option);
      }
    } else if (session.game === 'flash') {
      const question = session.questions[session.index];
      clearTimeout(questionTimer);
      if (option === question.answer) {
        session.choice = option; session.score++; chime(); speak(question.item.text);
        advanceTimer = setTimeout(() => { if (ui.session === session) advance(); }, 1100);
      } else {
        session.wrong.add(option); session.revealed = true; session.missed = true;
        recordMistake(question.item.key);
        speak(question.item.text);
      }
    } else if (session.game === 'lookalike') {
      const question = session.questions[session.index];
      if (option === question.answer) {
        session.choice = option; if (!session.missed) session.score++; chime(); speak(question.sentence);
      } else {
        session.wrong.add(option);
        if (!session.missed && Array.from(question.answer).length === 1) recordMistake(`c:${question.answer}`);
        session.missed = true;
      }
    } else if (session.game === 'reading') {
      const question = session.questions[session.index];
      if (option === question.answer) {
        session.choice = option; if (!session.missed) session.score++; chime();
        if (!question.english) speak(option);
      } else { session.wrong.add(option); session.missed = true; }
    }
    requestRender();
  }

  function flipCard(id) {
    const session = ui.session;
    if (session.flipped.length >= 2 || session.flipped.includes(id) || session.matched.has(id)) return;
    const card = session.cards.find(item => item.id === id);
    if (!card) return;
    session.flipped.push(id);
    if (card.face === 'hanzi') speak(card.text);
    if (session.flipped.length === 2) {
      session.moves++;
      const [a, b] = session.flipped.map(fid => session.cards.find(item => item.id === fid));
      if (a.pair === b.pair) {
        session.matched.add(a.id); session.matched.add(b.id);
        session.flipped = [];
        session.score = Math.min(session.total, session.score + 1);
        session.index = session.matched.size / 2;
        chime();
        speak(a.face === 'hanzi' ? a.text : b.text);
        if (session.matched.size === session.cards.length) {
          // Stars reflect how efficiently the pairs were found.
          session.score = session.moves <= session.total + 2 ? session.total : session.moves <= session.total * 2 ? Math.ceil(session.total * 0.7) : Math.ceil(session.total * 0.4);
          advanceTimer = setTimeout(() => { if (ui.session === session) { finish(); requestRender(); } }, 900);
        }
      } else {
        flipTimer = setTimeout(() => { if (ui.session === session) { session.flipped = []; requestRender(); } }, 1100);
      }
    }
    requestRender();
  }

  function placeTile(radical) {
    const session = ui.session;
    if (!session.selected) { session.hint = 'Tap a character first, then its basket.'; return requestRender(); }
    const tile = session.tiles.find(item => item.char === session.selected);
    if (tile.radical === radical) {
      session.placed[tile.char] = radical;
      if (!tile.missed) session.score++;
      session.index = Object.keys(session.placed).length;
      session.hint = `✓ ${tile.char} has ${radical} (${session.buckets.find(b => b.radical === radical).name}).`;
      session.selected = null;
      chime();
    } else {
      if (!tile.missed) recordMistake(`c:${tile.char}`);
      tile.missed = true;
      session.wrongTries++;
      session.hint = `✕ ${tile.char} is not in the ${radical} basket. Look at its parts again!`;
    }
    requestRender();
  }

  function handleClick(action, target) {
    if (!action.startsWith('game-')) return false;
    const session = ui.session;
    if (action === 'game-start') { startGame(target.dataset.game); return true; }
    if (action === 'game-back') { stop(); ui.session = null; requestRender(); window.scrollTo({ top: 0, behavior: 'smooth' }); return true; }
    if (action === 'game-replay' && session) { startGame(session.game); return true; }
    if (action === 'game-hear') { speak(target.dataset.text, 'zh-CN', target.dataset.rate ? Number(target.dataset.rate) : null); return true; }
    if (!session || session.finished) return true;
    if (action === 'game-next') { advance(); return true; }
    if (action === 'game-option') {
      const list = session.game === 'review' || session.game === 'flash' || session.game === 'lookalike' || session.game === 'reading'
        ? session.questions[session.index]?.options : null;
      const option = list?.[Number(target.dataset.index)];
      if (option !== undefined) answerChoice(option);
      return true;
    }
    if (action === 'game-card' && session.game === 'match') { flipCard(target.dataset.id); return true; }
    if (action === 'game-tile' && session.game === 'radical') {
      session.selected = target.dataset.char; session.hint = '';
      speak(session.selected); requestRender(); return true;
    }
    if (action === 'game-bucket' && session.game === 'radical') { placeTile(target.dataset.radical); return true; }
    if (action === 'game-write-outline' && writer) {
      session.helped = true;
      try { writer.showOutline(); } catch { /* Outline is optional. */ }
      return true;
    }
    if (action === 'game-write-restart' && session.game === 'write') { session.mistakes = 0; session.helped = false; requestRender(); return true; }
    if (action === 'game-write-paper') {
      if (session.game === 'dictation') session.charIndex = session.items[session.index].chars.length - 1;
      completeWriting(session); return true;
    }
    if (action === 'game-dict-hint' && session.game === 'dictation') { session.hint = true; session.helped = true; requestRender(); return true; }
    if (action === 'game-echo-record' && session.game === 'echo') { startRecording(); return true; }
    if (action === 'game-echo-stop' && recording?.recorder?.state === 'recording') { recording.recorder.stop(); return true; }
    if (action === 'game-echo-play') { playRecording(); return true; }
    if (action === 'game-echo-rate' && session.game === 'echo') {
      session.rating = Number(target.dataset.rating) || 1;
      session.score = Math.min(session.total, session.index + 1);
      requestRender(); return true;
    }
    if (action === 'game-tone' && session.game === 'tone') {
      const tone = Number(target.dataset.tone);
      const item = session.items[session.index];
      if (session.choice !== null || session.wrong.has(tone)) return true;
      if (tone === item.tone) { session.choice = tone; if (!session.missed) session.score++; chime(); speak(item.word); }
      else { session.wrong.add(tone); session.missed = true; speak(TONE_INFO[tone].example); }
      requestRender(); return true;
    }
    if (action === 'game-toggle-pinyin' && session.game === 'reading') { session.showPinyin = !session.showPinyin; requestRender(); return true; }
    if (action === 'game-toggle-english' && session.game === 'reading') { session.showEnglish = !session.showEnglish; requestRender(); return true; }
    if (session.game === 'sequence') {
      const round = session.rounds[session.index];
      if (action === 'game-seq-add' && !session.checked) {
        const id = Number(target.dataset.id);
        if (!session.picked.includes(id) && session.picked.length < round.items.length) {
          session.picked.push(id);
          speak(round.items.find(item => item.id === id).chinese);
        }
      }
      if (action === 'game-seq-remove' && !session.checked) session.picked.splice(Number(target.dataset.slot), 1);
      if (action === 'game-seq-clear') session.picked = [];
      if (action === 'game-seq-check' && session.picked.length === round.items.length) {
        session.checked = true;
        session.wrongSlots = new Set(session.picked.map((id, slot) => (id === round.items[slot].id ? -1 : slot)).filter(slot => slot >= 0));
        if (!session.wrongSlots.size) { if (!session.triedOnce) session.score++; chime(); }
        session.triedOnce = true;
      }
      if (action === 'game-seq-retry') {
        session.picked = session.picked.slice(0, Math.min(...session.wrongSlots));
        session.checked = false; session.wrongSlots = new Set();
      }
      requestRender(); return true;
    }
    if (session.game === 'sentence') {
      if (action === 'game-pick') {
        session.pick[target.dataset.col] = target.dataset.text;
        speak(target.dataset.text);
        const { who, verb, what } = session.pick;
        if (who && verb && what) {
          const result = checkSentence(session.kit, who, verb, what);
          const repeat = result.ok && session.made.some(item => item.chinese === result.chinese);
          session.feedback = { ...result, repeat };
          if (result.ok && !repeat) {
            session.made.push({ chinese: result.chinese, english: result.english });
            session.score = Math.min(SENTENCE_GOAL, session.made.length);
            session.index = session.score;
            chime();
          }
          setTimeout(() => speak(result.chinese), 400);
          session.pick.what = null;
        } else session.feedback = null;
      }
      if (action === 'game-sentence-finish' && session.made.length >= SENTENCE_GOAL) finish();
      requestRender(); return true;
    }
    return true;
  }

  function handleChange(event) {
    if (event.target.id !== 'games-lesson') return false;
    ui.lesson = Number(event.target.value);
    requestRender();
    return true;
  }

  return {
    render: renderGames, setup, stop, handleClick, handleChange,
    reset() { stop(); ui.session = null; },
    setLesson(number) { if (!ui.session) ui.lesson = number; },
  };
}

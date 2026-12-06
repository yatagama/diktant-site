/* ============================================================
   Логика сайта подготовки к диктанту.
   Направление тренировки: русский -> английский (строгая проверка).
   Прогресс хранится в localStorage.
   ============================================================ */
'use strict';

/* ---------- Утилиты ---------- */
const $  = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function load(key, def) {
  try {
    const v = localStorage.getItem(key);
    return v === null ? def : JSON.parse(v);
  } catch (e) { return def; }
}
function save(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* приватный режим */ }
}

/* ---------- Нормализация и проверка ---------- */
// Строгая проверка: точное совпадение после приведения регистра,
// кавычек/апострофов, тире, пробелов и конечной пунктуации.
function norm(s) {
  s = (s || '').toLowerCase()
    .replace(/[\u2019\u2018\u201B`\u00B4]/g, "'")   // апострофы -> '
    .replace(/[\u2010-\u2015]/g, '-')               // все тире -> -
    .replace(/[\u00AB\u00BB\u201C\u201D"]/g, '')    // кавычки убрать
    .replace(/\s+/g, ' ')
    .trim();
  s = s.replace(/[.,!?;:]+$/, '');                  // конечная пунктуация
  s = s.replace(/\s*\/\s*/g, '/');                  // пробелы вокруг слэша
  s = s.replace(/\s*-\s*/g, '-');                   // пробелы вокруг дефиса
  return s;
}

function articleVariants(list, w) {
  if (w.group !== 'prof' || w.noArticle) return list;
  const out = list.slice();
  for (const x of list) {
    out.push(/^[aeiou]/i.test(x) ? 'an ' + x : 'a ' + x);
  }
  return out;
}

function acceptedSet(w) {
  const base = [w.en].concat(w.alts || []);
  return new Set(articleVariants(base, w).map(norm));
}

function checkAnswer(input, w) {
  return acceptedSet(w).has(norm(input));
}

function hintText(w) {
  return w.en.replace(/[A-Za-z]+/g, m => m[0] + '\u2026');
}

/* ---------- Статистика ---------- */
const STATS_KEY = 'jobsdict_stats_v1';
let stats = load(STATS_KEY, {});

function record(id, ok) {
  if (!stats[id]) stats[id] = { ok: 0, err: 0, last: null };
  if (ok) stats[id].ok++; else stats[id].err++;
  stats[id].last = ok ? 'ok' : 'err';
  save(STATS_KEY, stats);
}

function problemIds() {
  return WORDS.filter(w => {
    const s = stats[w.id];
    return s && (s.last === 'err' || (s.err > 0 && s.ok === 0));
  }).map(w => w.id);
}

function masteredIds() {
  return WORDS.filter(w => {
    const s = stats[w.id];
    return s && s.ok > 0 && s.last !== 'err';
  }).map(w => w.id);
}

function resetStats() {
  stats = {};
  save(STATS_KEY, stats);
  renderStats();
}

/* ---------- Озвучка (Web Speech API) ---------- */
const TTS = {
  voices: [],
  ruVoice: null,
  enVoice: null,
  init() {
    if (!('speechSynthesis' in window)) return;
    const pick = () => {
      this.voices = window.speechSynthesis.getVoices();
      this.ruVoice = this.pickVoice('ru');
      this.enVoice = this.pickVoice('en');
      updateAudioWarn();
    };
    pick();
    window.speechSynthesis.onvoiceschanged = pick;
  },
  // Выбираем самый плавный доступный голос: сетевые Google/Natural-голоса
  // звучат заметно живее базовых локальных.
  pickVoice(prefix) {
    const score = v => {
      let s = 0;
      const n = (v.name || '').toLowerCase();
      if (/natural|neural|online|premium|enhanced/.test(n)) s += 6;
      if (/google/.test(n)) s += 5;
      if (/yandex/.test(n)) s += 3;
      if (/milena|irina|katya|svetlana|tatyana|dmitri|pavel/.test(n)) s += 2;
      if (!v.localService) s += 1;
      return s;
    };
    const list = this.voices.filter(v => new RegExp('^' + prefix, 'i').test(v.lang));
    return list.sort((a, b) => score(b) - score(a))[0] || null;
  },
  speak(text, lang) {
    if (!('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    const v = /^ru/i.test(lang) ? this.ruVoice : this.enVoice;
    if (v) u.voice = v;
    u.rate = 0.95;  // спокойный, плавный темп
    u.pitch = 1;
    u.volume = 1;
    // В Chrome speak() сразу после cancel() иногда "съедается" —
    // короткая пауза делает озвучку непрерывной, без обрывов.
    setTimeout(() => synth.speak(u), 60);
  },
  hasRu() { return !!this.ruVoice; }
};

function updateAudioWarn() {
  const warn = $('#audio-warn');
  if (!warn) return;
  warn.classList.toggle('hidden', TTS.hasRu() || !$('#opt-audio').checked);
}

/* ---------- Переключение вкладок ---------- */
function showTab(name) {
  $$('.tabpanel').forEach(p => p.classList.add('hidden'));
  $('#tab-' + name).classList.remove('hidden');
  $$('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
  if (name === 'stats') renderStats();
  if (name === 'list') renderList();
}
$$('.tab').forEach(t => t.addEventListener('click', () => showTab(t.dataset.tab)));

/* ---------- Диктант: состояние ---------- */
const dict = {
  phase: 'setup',        // setup | run | summary
  queue: [],
  idx: 0,
  results: [],           // {id, ok, given}
  sessionMistakes: [],
  revealed: false,
  locked: false          // блокировка ввода между ответами
};

const selectedGroups = new Set(Object.keys(GROUPS));

function wordsForGroups(groups) {
  return WORDS.filter(w => groups.has(w.group));
}

/* ---------- Настройка сессии ---------- */
function renderGroupChips() {
  const box = $('#group-chips');
  box.innerHTML = '';
  for (const g of Object.keys(GROUPS)) {
    const n = wordsForGroups(new Set([g])).length;
    const b = document.createElement('button');
    b.className = 'chip' + (selectedGroups.has(g) ? ' on' : '');
    b.innerHTML = GROUPS[g].ru + ' <span class="cnt">' + n + '</span>';
    b.addEventListener('click', () => {
      if (selectedGroups.has(g)) {
        if (selectedGroups.size === 1) return; // нельзя снять последнюю
        selectedGroups.delete(g);
      } else selectedGroups.add(g);
      renderGroupChips();
    });
    box.appendChild(b);
  }
  $('#sel-count').textContent = 'Выбрано слов: ' + wordsForGroups(selectedGroups).length;
}

/* ---------- Запуск сессии ---------- */
function startSession(ids) {
  const pool = ids ? WORDS.filter(w => ids.includes(w.id)) : shuffle(wordsForGroups(selectedGroups));
  if (!pool.length) return;
  dict.phase = 'run';
  dict.queue = shuffle(pool);
  dict.idx = 0;
  dict.results = [];
  dict.sessionMistakes = [];
  $('#dict-setup').classList.add('hidden');
  $('#dict-summary').classList.add('hidden');
  $('#dict-run').classList.remove('hidden');
  renderCard();
}

function currentWord() { return dict.queue[dict.idx]; }

function renderCard() {
  const w = currentWord();
  if (!w) { finishSession(); return; }
  dict.revealed = false;
  dict.locked = false;

  const audioMode = $('#opt-audio').checked && TTS.hasRu();
  const promptText = $('#prompt-text');
  const promptAudio = $('#prompt-audio');

  promptText.textContent = w.ru;
  promptText.classList.toggle('audio-hidden', audioMode);
  promptAudio.classList.toggle('hidden', !audioMode);

  $('#hint-box').classList.add('hidden');
  $('#verdict').classList.add('hidden');
  $('#correct-answer').classList.add('hidden');
  $('#verdict-line').textContent = '';
  $('#verdict-line').className = 'verdict-line';

  const input = $('#answer-input');
  input.value = '';
  input.disabled = false;
  input.className = '';
  input.placeholder = 'Введите перевод на английский\u2026';
  $('#btn-check').textContent = 'Проверить';
  $('#btn-check').classList.add('btn-primary');

  $('#progress-bar').style.width = (dict.idx / dict.queue.length * 100) + '%';
  $('#run-counter').textContent = (dict.idx + 1) + ' / ' + dict.queue.length;

  if (audioMode) {
    // небольшая пауза, чтобы браузер успел отрисовать карточку и речь не обрывалась
    setTimeout(() => TTS.speak(w.ru, 'ru-RU'), 250);
  }
  input.focus();
}

function revealAnswer(w) {
  dict.revealed = true;
  dict.locked = true;
  const audioMode = $('#opt-audio').checked && TTS.hasRu();
  $('#prompt-text').classList.remove('audio-hidden');
  $('#prompt-audio').classList.add('hidden');

  const v = $('#verdict');
  v.classList.remove('hidden');
  const ca = $('#correct-answer');
  ca.classList.remove('hidden');
  $('#ca-en').textContent = w.en;
  $('#ca-ru').textContent = w.ru + (w.altRu && w.altRu.length ? '  •  также: ' + w.altRu.join(', ') : '');
  $('#btn-check').textContent = 'Дальше';
  $('#btn-check').classList.remove('btn-primary');
  $('#answer-input').disabled = true;
}

function afterAnswer(ok, given) {
  const w = currentWord();
  record(w.id, ok);
  dict.results.push({ id: w.id, ok, given });
  if (!ok) dict.sessionMistakes.push(w.id);

  const v = $('#verdict');
  v.classList.remove('hidden');
  const line = $('#verdict-line');

  if (ok) {
    line.textContent = 'Верно!';
    line.className = 'verdict-line ok';
    const input = $('#answer-input');
    input.className = 'ok';
    input.disabled = true;
    dict.locked = true;
    $('#btn-check').textContent = 'Дальше';
    $('#btn-check').classList.remove('btn-primary');
  } else {
    line.textContent = 'Ошибка. Правильный ответ:';
    line.className = 'verdict-line err';
    const input = $('#answer-input');
    input.className = 'err';
    revealAnswer(w);
  }
}

function next() {
  dict.idx++;
  if (dict.idx >= dict.queue.length) finishSession();
  else renderCard();
}

function finishSession() {
  dict.phase = 'summary';
  $('#dict-run').classList.add('hidden');
  $('#dict-summary').classList.remove('hidden');
  const total = dict.results.length;
  const ok = dict.results.filter(r => r.ok).length;
  $('#score-num').textContent = ok + ' из ' + total;

  const list = $('#mistake-list');
  list.innerHTML = '';
  const mistakes = dict.results.filter(r => !r.ok);
  $('#no-mistakes').classList.toggle('hidden', mistakes.length > 0);
  for (const m of mistakes) {
    const w = WORDS.find(x => x.id === m.id);
    const li = document.createElement('li');
    li.innerHTML =
      '<div class="m-en">' + w.en + '</div>' +
      '<div class="m-ru">' + w.ru + (m.given ? '  •  ваш ответ: «' + escapeHtml(m.given) + '»' : '') + '</div>';
    list.appendChild(li);
  }
  $('#btn-repeat-mistakes').disabled = mistakes.length === 0;
  $('#progress-bar').style.width = '100%';
}

function escapeHtml(s) {
  return (s || '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

/* ---------- Обработчики диктанта ---------- */
$('#btn-start').addEventListener('click', () => startSession(null));

$('#btn-abort').addEventListener('click', () => {
  dict.phase = 'setup';
  $('#dict-run').classList.add('hidden');
  $('#dict-setup').classList.remove('hidden');
});

$('#btn-check').addEventListener('click', () => {
  if (dict.phase !== 'run') return;
  if (dict.locked) { next(); return; }
  const w = currentWord();
  const given = $('#answer-input').value.trim();
  if (!given) { $('#answer-input').focus(); return; }
  afterAnswer(checkAnswer(given, w), given);
});

$('#answer-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); $('#btn-check').click(); }
});

$('#btn-hint').addEventListener('click', () => {
  const box = $('#hint-box');
  box.textContent = hintText(currentWord());
  box.classList.remove('hidden');
});

$('#btn-speak-ru').addEventListener('click', () => {
  TTS.speak(currentWord().ru, 'ru-RU');
});
$('#btn-replay-ru').addEventListener('click', () => {
  TTS.speak(currentWord().ru, 'ru-RU');
});
$('#btn-speak-en').addEventListener('click', () => {
  TTS.speak(currentWord().en, 'en-US');
});

$('#opt-audio').addEventListener('change', () => {
  save('jobsdict_audio', $('#opt-audio').checked);
  updateAudioWarn();
});

/* Итоги */
$('#btn-new-session').addEventListener('click', () => {
  $('#dict-summary').classList.add('hidden');
  $('#dict-setup').classList.remove('hidden');
});
$('#btn-repeat-mistakes').addEventListener('click', () => startSession(dict.sessionMistakes.slice()));
$('#btn-problems').addEventListener('click', () => {
  const ids = problemIds();
  if (!ids.length) { alert('Проблемных слов нет — всё освоено!'); return; }
  startSession(ids);
});
$('#btn-train-problems').addEventListener('click', () => {
  const ids = problemIds();
  if (!ids.length) { alert('Проблемных слов нет — всё освоено!'); return; }
  showTab('dict');
  startSession(ids);
});

/* ---------- Список слов ---------- */
const listView = {
  query: ''
};

function renderList() {
  const box = $('#list-content');
  box.innerHTML = '';
  const q = listView.query.trim().toLowerCase();

  const matches = w => {
    if (!q) return true;
    return (w.en + ' ' + w.ru + ' ' + (w.altRu || []).join(' ')).toLowerCase().includes(q);
  };

  for (const g of Object.keys(GROUPS)) {
    const items = WORDS.filter(w => w.group === g && matches(w));
    if (!items.length) continue;

    const h = document.createElement('h3');
    h.className = 'list-group-title';
    h.textContent = GROUPS[g].ru + ' — ' + items.length;
    box.appendChild(h);

    if (g === 'prof') {
      for (const cat of Object.keys(CATS)) {
        const sub = items.filter(w => w.cat === cat);
        if (!sub.length) continue;
        const ct = document.createElement('div');
        ct.className = 'list-cat-title';
        ct.innerHTML = CATS[cat].ru + ' <span class="cat-en">— ' + CATS[cat].en + '</span>';
        box.appendChild(ct);
        box.appendChild(buildTable(sub, false));
      }
    } else {
      box.appendChild(buildTable(items, g !== 'prof'));
    }
  }
  if (!box.children.length) {
    box.innerHTML = '<p class="muted">Ничего не найдено.</p>';
  }
  wireSpeakButtons();
}

function buildTable(items, numbered) {
  const t = document.createElement('table');
  t.className = 'word-table';
  t.innerHTML = '<thead><tr><th>' + (numbered ? '#' : '') + '</th><th>Английский</th><th>Русский</th></tr></thead>';
  const tb = document.createElement('tbody');
  items.forEach((w, i) => {
    const tr = document.createElement('tr');
    const altRu = (w.altRu && w.altRu.length) ? '<div class="alt-ru">также: ' + w.altRu.join(', ') + '</div>' : '';
    const note = w.note ? '<span class="note">' + w.note + '</span>' : '';
    const altsNote = (w.alts && w.alts.length)
      ? '<span class="note">принимается также: ' + w.alts.join(' / ') + '</span>' : '';
    tr.innerHTML =
      '<td class="feature-num">' + (numbered ? (i + 1) : '') + '</td>' +
      '<td class="w-en"><span class="t">' + w.en + '</span>' + note + altsNote +
        ' <button class="w-speak" title="Произнести" data-en="' + escapeHtml(w.en) + '">' +
        '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>' +
        '</button></td>' +
      '<td class="w-ru"><span class="t">' + w.ru + '</span>' + altRu + '</td>';
    tb.appendChild(tr);
  });
  t.appendChild(tb);
  return t;
}

function wireSpeakButtons() {
  $$('#list-content .w-speak').forEach(b => {
    b.addEventListener('click', () => TTS.speak(b.dataset.en, 'en-US'));
  });
}

$('#list-search').addEventListener('input', e => {
  listView.query = e.target.value;
  renderList();
});

/* ---------- Статистика ---------- */
function renderStats() {
  const mastered = masteredIds().length;
  const problems = problemIds().length;
  $('#stat-mastered').textContent = mastered;
  $('#stat-problems').textContent = problems;
  $('#stat-total').textContent = WORDS.length;
  $('#stats-bar').style.width = (mastered / WORDS.length * 100) + '%';

  const tb = $('#stats-tbody');
  tb.innerHTML = '';
  const order = w => {
    const s = stats[w.id];
    if (!s) return 2;
    if (s.last === 'err' || (s.err > 0 && s.ok === 0)) return 0;
    if (s.ok > 0 && s.last !== 'err') return 1;
    return 2;
  };
  const sorted = WORDS.slice().sort((a, b) => order(a) - order(b));
  for (const w of sorted) {
    const s = stats[w.id] || { ok: 0, err: 0, last: null };
    let chip = '<span class="status-chip status-new">не трогали</span>';
    if (s.ok > 0 && s.last !== 'err') chip = '<span class="status-chip status-mastered">освоено</span>';
    if (s.last === 'err' || (s.err > 0 && s.ok === 0)) chip = '<span class="status-chip status-problem">ошибки</span>';
    const tr = document.createElement('tr');
    tr.innerHTML =
      '<td class="w-en">' + w.en + '</td>' +
      '<td>' + w.ru + '</td>' +
      '<td>' + s.ok + '</td>' +
      '<td>' + s.err + '</td>' +
      '<td>' + chip + '</td>';
    tb.appendChild(tr);
  }
}

$('#btn-reset-stats').addEventListener('click', () => {
  if (confirm('Сбросить всю статистику?')) resetStats();
});

/* ---------- Инициализация ---------- */
TTS.init();
renderGroupChips();
$('#stat-total').textContent = WORDS.length;
const savedAudio = load('jobsdict_audio', false);
$('#opt-audio').checked = savedAudio;
updateAudioWarn();
// голоса могут догрузиться позже
setTimeout(updateAudioWarn, 800);
setTimeout(updateAudioWarn, 2500);

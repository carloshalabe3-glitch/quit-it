(function () {
  'use strict';

  var STORAGE_KEY = 'ledger.v1';
  var CARD_SERIF = 'ui-serif, "New York", "Iowan Old Style", Georgia, serif';
  var CARD_SANS = '-apple-system, BlinkMacSystemFont, system-ui, "Segoe UI", Roboto, sans-serif';
  var PIN_SALT = 'ledger-app-salt-v1';
  var APP_VERSION = '3.0';

  // Set only inside the iPhone app (ios/QuitIt/Bridge.js); null on the web.
  var NATIVE = window.QuitItNative || null;

  // Every text on screen goes through tr(), which gives it in the chosen language (lang.js).
  var LANG = window.QuitItLang;
  var tr = LANG.text;

  var PIN_MAX_FAILS = 5;
  var PIN_COOLDOWN_MS = 30000;

  var DAY = 86400000;
  var HOUR = 3600000;
  var MINUTE = 60000;

  var DEFAULT_ACTIVITIES = [
    'Splash cold water on your face',
    'Do 20 pushups',
    'Go for a walk outside',
    'Call or text someone you trust',
    'Journal for 5 minutes',
    'Take a cold shower',
    'Drink a full glass of water',
    'Stretch for 5 minutes',
    'Do one small chore',
    'Box breathing for 2 minutes',
    'Listen to one song, really listen to it',
    'Tidy one small area',
    'Learn something new',
    'Read'
  ];

  var FALLBACK_ACTIVITY = 'Take five slow, deep breaths';

  var ICON_OPTIONS = ['', 'quit', 'cigarette', 'phone', 'food', 'drink', 'dice', 'controller', 'moon', 'sugar', 'pill', 'bag', 'clock', 'coffee', 'flame', 'leaf', 'cart', 'tv', 'cards', 'eye', 'heart'];

  var ICON_SVGS = {
    quit: '<circle cx="12" cy="12" r="9"/><line x1="5.5" y1="18.5" x2="18.5" y2="5.5"/>',
    cigarette: '<rect x="2" y="14" width="14" height="4" rx="1"/><rect x="16" y="14" width="3" height="4" fill="currentColor" stroke="none"/><path d="M13 9c1-1 1-2 0-3M17 9c1-1 1-2 0-3"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><line x1="10" y1="18" x2="14" y2="18"/>',
    food: '<path d="M6 2v8M4 2v4a2 2 0 004 0V2M6 10v12"/><path d="M18 2c-2 0-3 2-3 5s1 4 3 4v11"/>',
    drink: '<path d="M8 2h8l-1 7a3 3 0 01-6 0z"/><line x1="12" y1="15" x2="12" y2="21"/><line x1="8" y1="21" x2="16" y2="21"/>',
    dice: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.1" fill="currentColor" stroke="none"/><circle cx="16" cy="8" r="1.1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none"/><circle cx="8" cy="16" r="1.1" fill="currentColor" stroke="none"/><circle cx="16" cy="16" r="1.1" fill="currentColor" stroke="none"/>',
    controller: '<rect x="2" y="8" width="20" height="10" rx="5"/><line x1="7" y1="11" x2="7" y2="15"/><line x1="5" y1="13" x2="9" y2="13"/><circle cx="16" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="18" cy="14" r="1" fill="currentColor" stroke="none"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 119.5 4a7 7 0 1010.5 10.5z"/>',
    sugar: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.2"/><circle cx="8" cy="7" r=".9" fill="currentColor" stroke="none"/><circle cx="16.5" cy="8" r=".9" fill="currentColor" stroke="none"/><circle cx="8.5" cy="17" r=".9" fill="currentColor" stroke="none"/>',
    pill: '<rect x="4" y="9" width="16" height="6" rx="3" transform="rotate(45 12 12)"/><line x1="12" y1="6.5" x2="12" y2="17.5" transform="rotate(45 12 12)"/>',
    bag: '<path d="M6 8h12l-1 12H7z"/><path d="M9 8V6a3 3 0 016 0v2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><line x1="12" y1="12" x2="12" y2="7"/><line x1="12" y1="12" x2="16" y2="14"/>',
    coffee: '<path d="M4 8h13v6a5 5 0 01-5 5H9a5 5 0 01-5-5z"/><path d="M17 9h2a2 2 0 010 4h-2"/><path d="M8 4c0 1-1 1-1 2M12 4c0 1-1 1-1 2"/>',
    flame: '<path d="M12 2c1 3-2 4-2 7a4 4 0 108 0c0-2-1-3-2-4 1 3-1 4-2 4-1.5 0-2-2-2-3 0-2 1-3 0-4z"/>',
    leaf: '<path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16z"/><path d="M4 20L14 10"/>',
    cart: '<path d="M3 4h2l2.5 11h10l2-8H6.5"/><circle cx="9" cy="19" r="1.4"/><circle cx="16" cy="19" r="1.4"/>',
    tv: '<rect x="3" y="5" width="18" height="12" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/>',
    cards: '<rect x="3" y="6" width="11" height="15" rx="1.5" transform="rotate(-8 8.5 13.5)"/><rect x="10" y="4" width="11" height="15" rx="1.5" transform="rotate(8 15.5 11.5)"/>',
    eye: '<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/>',
    heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.5-7 10-7 10z"/>'
  };

  function iconMarkup(key) {
    var inner = ICON_SVGS[key];
    if (!inner) return null;
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
  }

  function makeIconEl(key, cls) {
    var span = document.createElement('span');
    span.className = cls || 'habit-emoji';
    var markup = iconMarkup(key);
    if (markup) {
      span.innerHTML = markup;
      span.classList.add('habit-icon-svg');
    } else {
      span.textContent = key;
    }
    return span;
  }

  var MILESTONES = [
    { key: '1d', ms: 1 * DAY, title: '1 day clean' },
    { key: '3d', ms: 3 * DAY, title: '3 days clean' },
    { key: '1w', ms: 7 * DAY, title: '1 week clean' },
    { key: '2w', ms: 14 * DAY, title: '2 weeks clean' },
    { key: '1mo', ms: 30 * DAY, title: '1 month clean' },
    { key: '3mo', ms: 91 * DAY, title: '3 months clean' },
    { key: '6mo', ms: 182 * DAY, title: '6 months clean' },
    { key: '1y', ms: 365 * DAY, title: '1 year clean' }
  ];

  // ---------- storage ----------

  function freshData() {
    return {
      pinHash: null,
      pinFails: 0,
      pinLockedUntil: 0,
      faceIdCredential: null,
      onboarded: false,
      habits: [],
      customActivities: [],
      removedDefaults: [],
      viewMode: 'list'
    };
  }

  function normalizeCustomMilestone(m) {
    return { id: m.id || uid(), days: m.days, label: typeof m.label === 'string' ? m.label : '' };
  }

  function normalizeHabit(h) {
    return {
      id: h.id || uid(),
      name: h.name || 'Habit',
      emoji: h.emoji || '',
      why: typeof h.why === 'string' ? h.why : '',
      createdAt: typeof h.createdAt === 'number' ? h.createdAt : Date.now(),
      lastRelapseAt: typeof h.lastRelapseAt === 'number' ? h.lastRelapseAt : null,
      relapses: Array.isArray(h.relapses) ? h.relapses.filter(function (t) { return typeof t === 'number'; }) : [],
      urges: Array.isArray(h.urges) ? h.urges.filter(function (t) { return typeof t === 'number'; }) : [],
      archived: !!h.archived,
      milestonesHit: Array.isArray(h.milestonesHit) ? h.milestonesHit : [],
      customMilestones: Array.isArray(h.customMilestones) ? h.customMilestones.filter(function (m) { return m && typeof m.days === 'number' && m.days > 0; }).map(normalizeCustomMilestone) : []
    };
  }

  function normalizeData(parsed) {
    if (!parsed || typeof parsed !== 'object') return freshData();
    var habits = Array.isArray(parsed.habits) ? parsed.habits.map(normalizeHabit) : [];
    return {
      pinHash: typeof parsed.pinHash === 'string' ? parsed.pinHash : null,
      pinFails: typeof parsed.pinFails === 'number' ? parsed.pinFails : 0,
      pinLockedUntil: typeof parsed.pinLockedUntil === 'number' ? parsed.pinLockedUntil : 0,
      faceIdCredential: typeof parsed.faceIdCredential === 'string' ? parsed.faceIdCredential : null,
      // Anyone with existing habits has already been through the first run.
      onboarded: parsed.onboarded === true || habits.length > 0,
      habits: habits,
      customActivities: Array.isArray(parsed.customActivities) ? parsed.customActivities.filter(function (a) { return typeof a === 'string'; }) : [],
      removedDefaults: Array.isArray(parsed.removedDefaults) ? parsed.removedDefaults.filter(function (a) { return typeof a === 'string'; }) : [],
      viewMode: parsed.viewMode === 'grid' ? 'grid' : 'list'
    };
  }

  function loadData() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return freshData();
      return normalizeData(JSON.parse(raw));
    } catch (e) {
      return freshData();
    }
  }

  function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  var data = loadData();

  // ---------- helpers ----------

  function $(id) { return document.getElementById(id); }

  var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function reduceMotion() { return !!motionQuery && motionQuery.matches; }

  function uid() {
    return 'h_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }

  function simpleHash(str) {
    var h = 5381;
    for (var i = 0; i < str.length; i++) {
      h = ((h * 33) ^ str.charCodeAt(i)) >>> 0;
    }
    return h.toString(36);
  }

  function hashPin(pin) {
    return simpleHash(pin + PIN_SALT);
  }

  function activeActivities() {
    var defaults = DEFAULT_ACTIVITIES.filter(function (a) { return data.removedDefaults.indexOf(a) === -1; });
    return defaults.map(function (a) { return tr(a); }).concat(data.customActivities);
  }

  function activeHabits() {
    return data.habits.filter(function (h) { return !h.archived; });
  }

  function findHabit(id) {
    for (var i = 0; i < data.habits.length; i++) {
      if (data.habits[i].id === id) return data.habits[i];
    }
    return null;
  }

  // The clean-since date (createdAt) restarts the count just like a relapse,
  // so relapses logged before it are history and never reset today's streak.
  function streakStart(habit) {
    return Math.max(habit.lastRelapseAt || 0, habit.createdAt);
  }

  function countsFromRelapse(habit) {
    return !!habit.lastRelapseAt && habit.lastRelapseAt >= habit.createdAt;
  }

  function ledgerStart(habit) {
    return habit.relapses.length ? Math.min(habit.createdAt, Math.min.apply(null, habit.relapses)) : habit.createdAt;
  }

  function currentStreakMs(habit) {
    return Math.max(0, Date.now() - streakStart(habit));
  }

  // Completed streak segments, oldest first: [{start, end, ms}]. A run only
  // counts once its start is known: a relapse or the clean-since date.
  function completedSegments(habit) {
    var events = habit.relapses.map(function (t) { return { t: t, relapse: true }; });
    events.push({ t: habit.createdAt, relapse: false });
    events.sort(function (a, b) { return a.t - b.t || (a.relapse ? -1 : 1); });
    var segs = [];
    var runStart = null;
    events.forEach(function (e) {
      if (!e.relapse) { runStart = e.t; return; }
      if (runStart !== null) segs.push({ start: runStart, end: e.t, ms: Math.max(0, e.t - runStart) });
      runStart = e.t;
    });
    return segs;
  }

  function bestStreakMs(habit) {
    var best = 0;
    completedSegments(habit).forEach(function (s) { if (s.ms > best) best = s.ms; });
    var cur = currentStreakMs(habit);
    if (cur > best) best = cur;
    return best;
  }

  function averageStreakMs(habit) {
    var segs = completedSegments(habit);
    if (!segs.length) return null;
    var total = 0;
    segs.forEach(function (s) { total += s.ms; });
    return total / segs.length;
  }

  // "2 days", "5 hours", "12 minutes", "under a minute"
  function formatDuration(ms) {
    if (ms < MINUTE) return tr('under a minute');
    var p = figureParts(ms);
    return p.value + ' ' + p.unit;
  }

  // Whole days once past a day; hours or minutes before that.
  function figureParts(ms) {
    var word = ms >= DAY ? 'day' : ms >= HOUR ? 'hour' : 'minute';
    var n = Math.max(0, Math.floor(ms / (ms >= DAY ? DAY : ms >= HOUR ? HOUR : MINUTE)));
    return { value: String(n), unit: unitWord(n, word) };
  }

  function paintFigure(host, ms) {
    var p = figureParts(ms);
    host.innerHTML = '';
    host.appendChild(document.createTextNode(p.value));
    host.appendChild(el('small', '', p.unit));
  }


  function formatDateTime(ms) {
    var d = new Date(ms);
    var opts = { weekday: 'short', month: 'short', day: 'numeric' };
    if (d.getFullYear() !== new Date().getFullYear()) opts = { month: 'short', day: 'numeric', year: 'numeric' };
    return d.toLocaleDateString(LANG.locale(), opts) + ', ' +
      d.toLocaleTimeString(LANG.locale(), { hour: 'numeric', minute: '2-digit' });
  }

  function formatDateShort(ms) {
    var d = new Date(ms);
    var opts = { month: 'short', day: 'numeric' };
    if (d.getFullYear() !== new Date().getFullYear()) opts.year = 'numeric';
    return d.toLocaleDateString(LANG.locale(), opts);
  }

  function formatTimeOnly(ms) {
    return new Date(ms).toLocaleTimeString(LANG.locale(), { hour: 'numeric', minute: '2-digit' });
  }

  function relativeAgo(ms) {
    var diff = Date.now() - ms;
    var days = Math.floor(diff / DAY);
    if (days <= 0) return tr('today');
    if (days === 1) return tr('yesterday');
    if (days < 30) return tr('{n} days ago', { n: days });
    var months = Math.floor(days / 30);
    if (months === 1) return tr('a month ago');
    if (months < 12) return tr('{n} months ago', { n: months });
    var years = Math.floor(months / 12);
    return years === 1 ? tr('a year ago') : tr('{n} years ago', { n: years });
  }

  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  function dateInputValue(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function timeInputValue(d) {
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function parseDateTimeInputs(dateVal, timeVal) {
    if (!dateVal) return NaN;
    var parts = dateVal.split('-');
    var timeParts = (timeVal || '00:00').split(':');
    var d = new Date(
      parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10),
      parseInt(timeParts[0], 10) || 0, parseInt(timeParts[1], 10) || 0
    );
    return d.getTime();
  }

  // ---------- tips (each one shows for the first few visits, then goes quiet) ----------

  var TIPS_KEY = 'ledger.tips';
  var TIP_SESSIONS = 3;
  var tipCounts = (function () { try { return JSON.parse(localStorage.getItem(TIPS_KEY)) || {}; } catch (e) { return {}; } })();
  var tipsThisSession = {};

  function useTip(key) {
    if (tipsThisSession[key]) return true;
    if ((tipCounts[key] || 0) >= TIP_SESSIONS) return false;
    tipsThisSession[key] = true;
    tipCounts[key] = (tipCounts[key] || 0) + 1;
    try { localStorage.setItem(TIPS_KEY, JSON.stringify(tipCounts)); } catch (e) {}
    return true;
  }

  function showTip(node, key, when) {
    node.classList.toggle('hidden', !(when !== false && useTip(key)));
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function svgEl(tag, attrs) {
    var e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    return e;
  }

  function useSymbol(id) {
    var svg = svgEl('svg', { viewBox: '0 0 24 24' });
    var use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    use.setAttributeNS('http://www.w3.org/1999/xlink', 'href', '#' + id);
    use.setAttribute('href', '#' + id);
    svg.appendChild(use);
    return svg;
  }

  function unitWord(n, word) { return tr(n === 1 ? word : word + 's'); }
  function plural(n, word) { return n + ' ' + unitWord(n, word); }
  function capital(text) { return text.charAt(0).toUpperCase() + text.slice(1); }

  // ---------- milestones (derived) ----------

  function milestoneDefaultTitle(days) {
    return tr('{time} clean', { time: plural(days, 'day') });
  }

  // "1 week", for the places that don't need the "clean".
  function goalName(m) {
    if (!m.custom) return tr(m.title.replace(' clean', ''));
    return m.custom.label ? m.title.replace(' clean', '') : plural(m.custom.days, 'day');
  }

  function habitMilestones(habit) {
    return MILESTONES.concat(habit.customMilestones.map(function (m) {
      return { key: 'custom_' + m.id, ms: m.days * DAY, title: m.label || milestoneDefaultTitle(m.days), custom: m };
    })).sort(function (a, b) { return a.ms - b.ms; });
  }

  function nextMilestone(habit) {
    var cur = currentStreakMs(habit);
    var list = habitMilestones(habit);
    for (var i = 0; i < list.length; i++) {
      if (list[i].ms > cur) return list[i];
    }
    return null;
  }

  function prevMilestoneMs(habit, next) {
    var list = habitMilestones(habit);
    var prev = 0;
    for (var i = 0; i < list.length; i++) {
      if (next && list[i].ms >= next.ms) break;
      prev = list[i].ms;
    }
    return prev;
  }

  // Progress from the previous milestone to the next one, 0..1
  function milestoneProgress(habit) {
    var next = nextMilestone(habit);
    if (!next) return { next: null, ratio: 1 };
    var cur = currentStreakMs(habit);
    var prev = prevMilestoneMs(habit, next);
    var ratio = (cur - prev) / (next.ms - prev);
    return { next: next, ratio: Math.max(0, Math.min(1, ratio)) };
  }

  // How many streaks (completed or current) reached this milestone, and when first.
  function milestoneRecord(habit, m) {
    var segs = completedSegments(habit);
    var count = 0;
    var first = null;
    segs.forEach(function (s) {
      if (s.ms >= m.ms) { count++; if (first === null) first = s.start + m.ms; }
    });
    var curStart = streakStart(habit);
    var inCurrent = currentStreakMs(habit) >= m.ms;
    if (inCurrent) { count++; if (first === null) first = curStart + m.ms; }
    return { count: count, first: first, inCurrent: inCurrent };
  }

  // ---------- app state ----------

  var state = {
    detailTab: 'calendar',
    detailFrom: 'home',
    triggerFrom: 'detail',
    screen: 'lock',
    unlocked: false,
    preLockScreen: 'home',
    currentHabitId: null,
    lockBuffer: '',
    setupStage: 'create',
    setupFirstPin: null,
    setupBuffer: '',
    changePinStage: 'create',
    changePinFirst: null,
    changePinBuffer: '',
    editingHabitId: null,
    selectedEmoji: '',
    confirmCallback: null,
    milestoneQueue: [],
    calendarOffset: 0,
    relapseMode: null
  };

  var screens = ['lockScreen', 'setupScreen', 'onboardScreen', 'homeScreen', 'detailScreen', 'overviewScreen', 'triggerScreen'];

  function showScreenEl(id, direction) {
    // Coming back to Home doesn't replay its entrance; after an edge swipe nothing animates at all.
    document.body.classList.toggle('instant', direction === 'instant');
    document.body.classList.toggle('returning', direction === 'pop' || direction === 'instant');
    screens.forEach(function (s) {
      var node = $(s);
      var show = s === id;
      node.classList.toggle('hidden', !show);
      if (show) {
        node.classList.remove('screen-push', 'screen-pop');
        if (direction === 'push') node.classList.add('screen-push');
        if (direction === 'pop') node.classList.add('screen-pop');
        // restart the entrance animation
        node.style.animation = 'none';
        void node.offsetWidth;
        node.style.animation = '';
      }
    });
    paintTabs(id === 'homeScreen' ? 'home' : id === 'overviewScreen' ? 'overview' : null);
    window.scrollTo(0, 0);
  }

  // The tab bar belongs to the two top-level screens only.
  function paintTabs(name) {
    $('dock').classList.toggle('hidden', !name);
    $('dock').classList.toggle('on-home', name === 'home');
    document.querySelectorAll('.tab-item').forEach(function (t) {
      var on = t.dataset.tabScreen === name;
      t.classList.toggle('is-active', on);
      if (on) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');
    });
  }

  // ---------- lock / setup ----------

  function initLockFlow() {
    if (!data.pinHash) {
      state.screen = 'setup';
      state.setupStage = 'create';
      state.setupFirstPin = null;
      state.setupBuffer = '';
      $('setupSub').textContent = tr('Choose a 4-digit PIN.');
      renderPinDots('setupPinDots', 0);
      $('setupError').textContent = '';
      applyTheme();
      showScreenEl('setupScreen');
    } else {
      state.screen = 'lock';
      state.unlocked = false;
      state.lockBuffer = '';
      $('lockSub').textContent = tr('Enter your PIN');
      renderPinDots('pinDots', 0);
      $('lockError').textContent = '';
      applyTheme();
      showScreenEl('lockScreen');
      refreshLockout();
      drawLockMark();
      paintFaceIdKey();
      askFaceIdSoon();
    }
  }

  // Restart the pen-stroke animation; called whenever the lock screen is actually in view.
  function drawLockMark() {
    var mark = $('lockMark');
    mark.classList.remove('is-drawing');
    void mark.getBoundingClientRect();
    mark.classList.add('is-drawing');
  }

  function renderPinDots(containerId, filledCount, errorMode) {
    var dots = $(containerId).children;
    for (var i = 0; i < dots.length; i++) {
      dots[i].classList.toggle('filled', i < filledCount && !errorMode);
      dots[i].classList.toggle('error', !!errorMode && i < 4);
    }
  }

  function shakeDots(containerId) {
    if (NATIVE) NATIVE.haptic('error');
    var node = $(containerId);
    node.classList.remove('shake');
    void node.offsetWidth;
    node.classList.add('shake');
  }

  function lockoutRemaining() {
    return Math.max(0, (data.pinLockedUntil || 0) - Date.now());
  }

  var lockoutTimer = null;

  function refreshLockout() {
    clearInterval(lockoutTimer);
    var remaining = lockoutRemaining();
    var pad = document.querySelector('[data-pad="lock"]');
    pad.classList.toggle('is-waiting', remaining > 0);
    if (remaining <= 0) {
      if (state.screen === 'lock' && pad.dataset.waited) $('lockError').textContent = '';
      delete pad.dataset.waited;
      return;
    }
    function paint() {
      var r = lockoutRemaining();
      if (r <= 0) {
        clearInterval(lockoutTimer);
        pad.classList.remove('is-waiting');
        $('lockError').textContent = '';
        return;
      }
      $('lockError').textContent = tr('Wait {time}.', { time: plural(Math.ceil(r / 1000), 'second') });
    }
    pad.dataset.waited = '1';
    paint();
    lockoutTimer = setInterval(paint, 500);
  }

  function handlePinDigit(screenKind, digit) {
    if (screenKind === 'lock') {
      if (lockoutRemaining() > 0) { shakeDots('pinDots'); return; }
      if (state.lockBuffer.length >= 4) return;
      state.lockBuffer += digit;
      renderPinDots('pinDots', state.lockBuffer.length);
      if (state.lockBuffer.length === 4) checkLockPin();
    } else if (screenKind === 'changePin') {
      if (state.changePinBuffer.length >= 4) return;
      state.changePinBuffer += digit;
      renderPinDots('changePinDots', state.changePinBuffer.length);
      if (state.changePinBuffer.length === 4) handleChangePinComplete();
    } else {
      if (state.setupBuffer.length >= 4) return;
      state.setupBuffer += digit;
      renderPinDots('setupPinDots', state.setupBuffer.length);
      if (state.setupBuffer.length === 4) handleSetupComplete();
    }
  }

  function handlePinBack(screenKind) {
    if (screenKind === 'lock') {
      state.lockBuffer = state.lockBuffer.slice(0, -1);
      renderPinDots('pinDots', state.lockBuffer.length);
    } else if (screenKind === 'changePin') {
      state.changePinBuffer = state.changePinBuffer.slice(0, -1);
      renderPinDots('changePinDots', state.changePinBuffer.length);
    } else {
      state.setupBuffer = state.setupBuffer.slice(0, -1);
      renderPinDots('setupPinDots', state.setupBuffer.length);
    }
  }

  function checkLockPin() {
    var ok = hashPin(state.lockBuffer) === data.pinHash;
    if (ok) {
      $('lockError').textContent = '';
      state.lockBuffer = '';
      if (data.pinFails || data.pinLockedUntil) {
        data.pinFails = 0;
        data.pinLockedUntil = 0;
        saveData();
      }
      unlockApp();
    } else {
      data.pinFails = (data.pinFails || 0) + 1;
      var locked = false;
      if (data.pinFails >= PIN_MAX_FAILS) {
        data.pinLockedUntil = Date.now() + PIN_COOLDOWN_MS;
        locked = true;
      }
      saveData();
      $('lockError').textContent = locked ? '' : tr("That's not it.");
      renderPinDots('pinDots', 4, true);
      shakeDots('pinDots');
      setTimeout(function () {
        state.lockBuffer = '';
        renderPinDots('pinDots', 0);
        if (locked) refreshLockout();
      }, 450);
    }
  }

  function handleSetupComplete() {
    if (state.setupStage === 'create') {
      state.setupFirstPin = state.setupBuffer;
      state.setupBuffer = '';
      state.setupStage = 'confirm';
      $('setupSub').textContent = tr('Enter it again.');
      $('setupError').textContent = '';
      renderPinDots('setupPinDots', 0);
    } else {
      if (state.setupBuffer === state.setupFirstPin) {
        data.pinHash = hashPin(state.setupBuffer);
        data.pinFails = 0;
        data.pinLockedUntil = 0;
        saveData();
        state.setupBuffer = '';
        state.setupFirstPin = null;
        unlockApp();
      } else {
        $('setupError').textContent = tr("Those didn't match. Start again.");
        renderPinDots('setupPinDots', 4, true);
        shakeDots('setupPinDots');
        setTimeout(function () {
          state.setupStage = 'create';
          state.setupFirstPin = null;
          state.setupBuffer = '';
          $('setupSub').textContent = tr('Choose a 4-digit PIN.');
          $('setupError').textContent = '';
          renderPinDots('setupPinDots', 0);
        }, 600);
      }
    }
  }

  function openChangePinSheet() {
    state.changePinStage = 'current';
    state.changePinFirst = null;
    state.changePinBuffer = '';
    $('changePinSub').textContent = tr('Enter your current PIN.');
    $('changePinError').textContent = '';
    renderPinDots('changePinDots', 0);
    openSheet('changePinSheet');
  }

  // Wrong guesses here count toward the same limit as the lock screen; at the limit the app locks.
  function checkCurrentPin() {
    if (hashPin(state.changePinBuffer) === data.pinHash) {
      data.pinFails = 0;
      data.pinLockedUntil = 0;
      saveData();
      state.changePinStage = 'create';
      state.changePinBuffer = '';
      $('changePinSub').textContent = tr('Enter a new 4-digit PIN.');
      $('changePinError').textContent = '';
      renderPinDots('changePinDots', 0);
      return;
    }
    data.pinFails = (data.pinFails || 0) + 1;
    var locked = data.pinFails >= PIN_MAX_FAILS;
    if (locked) data.pinLockedUntil = Date.now() + PIN_COOLDOWN_MS;
    saveData();
    if (locked) { state.changePinBuffer = ''; relock(); return; }
    $('changePinError').textContent = tr("That's not it.");
    renderPinDots('changePinDots', 4, true);
    shakeDots('changePinDots');
    setTimeout(function () {
      if (state.changePinStage !== 'current' || state.changePinBuffer.length < 4) return;
      state.changePinBuffer = '';
      renderPinDots('changePinDots', 0);
    }, 450);
  }

  function handleChangePinComplete() {
    if (state.changePinStage === 'current') {
      checkCurrentPin();
    } else if (state.changePinStage === 'create') {
      state.changePinFirst = state.changePinBuffer;
      state.changePinBuffer = '';
      state.changePinStage = 'confirm';
      $('changePinSub').textContent = tr('Enter it again.');
      $('changePinError').textContent = '';
      renderPinDots('changePinDots', 0);
    } else {
      if (state.changePinBuffer === state.changePinFirst) {
        data.pinHash = hashPin(state.changePinBuffer);
        data.pinFails = 0;
        data.pinLockedUntil = 0;
        saveData();
        state.changePinBuffer = '';
        state.changePinFirst = null;
        closeSheet('changePinSheet');
        showToast(tr('PIN changed.'));
      } else {
        $('changePinError').textContent = tr("Those didn't match. Start again.");
        renderPinDots('changePinDots', 4, true);
        shakeDots('changePinDots');
        setTimeout(function () {
          // Closed and reopened meanwhile: the sheet is asking for the current PIN again.
          if (state.changePinStage !== 'confirm') return;
          state.changePinStage = 'create';
          state.changePinFirst = null;
          state.changePinBuffer = '';
          $('changePinSub').textContent = tr('Enter a new 4-digit PIN.');
          $('changePinError').textContent = '';
          renderPinDots('changePinDots', 0);
        }, 600);
      }
    }
  }

  function unlockApp() {
    state.unlocked = true;
    if (!data.onboarded && activeHabits().length === 0) {
      goToScreen('onboard');
      return;
    }
    var target = state.preLockScreen || 'home';
    if (target === 'trigger') target = state.triggerFrom;
    if (target === 'onboard') target = 'home';
    if (target === 'detail' && !findHabit(state.currentHabitId)) target = 'home';
    goToScreen(target);
    setTimeout(checkMilestones, 700);
    if (!backupNudgeChecked) { backupNudgeChecked = true; setTimeout(maybeNudgeBackup, 1400); }
  }
  var backupNudgeChecked = false;

  function relock() {
    if (!state.unlocked) return;
    state.unlocked = false;
    state.preLockScreen = state.screen;
    closeAllSheets();
    document.querySelectorAll('.ctx-backdrop').forEach(function (n) { n.remove(); });
    stopBreathing();
    cancelInkWipe();
    inkStop();
    triggerOpening = false;
    clearInterval(triggerTimerHandle);
    hideToast();
    state.lockBuffer = '';
    $('lockSub').textContent = tr('Enter your PIN');
    renderPinDots('pinDots', 0);
    $('lockError').textContent = '';
    state.screen = 'lock';
    applyTheme();
    showScreenEl('lockScreen');
    refreshLockout();
  }

  // The iPhone app stays open for a short trip elsewhere: its own cover hides it in the
  // app switcher. The website has no cover, so it locks as soon as it's left.
  var AWAY_LIMIT_MS = 5 * 60 * 1000;
  var awaySince = 0;

  function lockIfAwayTooLong() {
    if (!awaySince) return;
    var away = Date.now() - awaySince;
    awaySince = 0;
    if (away < 0 || away >= AWAY_LIMIT_MS) relock();
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (!NATIVE) { relock(); return; }
      if (!awaySince) awaySince = Date.now();
      if (state.screen === 'trigger') stopBreathing();
      return;
    }
    lockIfAwayTooLong();
    if (state.screen === 'lock') { drawLockMark(); askFaceIdSoon(); }
  });

  // The iPhone app calls this before it lifts its cover, so a locked app never shows a habit first.
  if (NATIVE) window.quitItReturned = function () {
    lockIfAwayTooLong();
    return new Promise(function (done) {
      requestAnimationFrame(function () { requestAnimationFrame(function () { done(true); }); });
    });
  };

  // ---------- Face ID ----------
  // An optional passkey on this phone, used only as a key to the lock screen: iOS
  // has to pass its own Face ID check before the passkey answers. The PIN stays
  // as the way in whenever Face ID doesn't.

  var faceIdBusy = false;

  function randomBytes(n) {
    var b = new Uint8Array(n);
    crypto.getRandomValues(b);
    return b;
  }

  function bytesToB64(buf) {
    var s = '';
    new Uint8Array(buf).forEach(function (c) { s += String.fromCharCode(c); });
    return btoa(s);
  }

  function b64ToBytes(str) {
    var s = atob(str);
    var b = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
    return b;
  }

  function faceIdSupported(cb) {
    if (NATIVE) { cb(NATIVE.faceId); return; }
    if (!window.PublicKeyCredential || !PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable) { cb(false); return; }
    PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().then(cb, function () { cb(false); });
  }

  function paintFaceIdKey() {
    $('faceIdKey').classList.toggle('empty', !data.faceIdCredential);
  }

  function renderFaceIdRow() {
    faceIdSupported(function (ok) {
      $('faceIdBtn').classList.toggle('hidden', !ok && !data.faceIdCredential);
      $('faceIdBtn').setAttribute('aria-checked', data.faceIdCredential ? 'true' : 'false');
    });
  }

  function faceIdTurnedOn(credential) {
    data.faceIdCredential = credential;
    saveData();
    renderFaceIdRow();
    paintFaceIdKey();
    showToast(tr('Face ID is on.'));
  }

  function enableFaceId() {
    if (NATIVE) {
      NATIVE.checkFaceId().then(function (ok) {
        if (ok) faceIdTurnedOn('native');
        else showToast(tr('Face ID wasn’t turned on.'));
      });
      return;
    }
    navigator.credentials.create({
      publicKey: {
        challenge: randomBytes(32),
        rp: { name: 'Ex Habit' },
        user: { id: randomBytes(16), name: 'Ex Habit', displayName: 'Ex Habit' },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
        authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' },
        timeout: 60000,
        attestation: 'none'
      }
    }).then(function (cred) {
      faceIdTurnedOn(bytesToB64(cred.rawId));
    }, function (err) {
      showToast(err && err.name === 'NotAllowedError' ? tr('Face ID wasn’t turned on.') : tr('Face ID isn’t available here.'));
    });
  }

  // iOS slides the whole page up for the keyboard, which pushes tall sheets under the clock.
  // Tell the styles which part of the screen is really visible instead.
  function trackKeyboard() {
    var view = window.visualViewport;
    if (!view) return;
    var root = document.documentElement;
    function update() {
      var up = view.scale < 1.01 && root.clientHeight - view.height > 120;
      var opened = up && !root.classList.contains('keyboard-up');
      root.classList.toggle('keyboard-up', up);
      if (!up) return;
      root.style.setProperty('--seen-top', view.offsetTop + 'px');
      root.style.setProperty('--seen-height', view.height + 'px');
      var field = document.activeElement;
      if (opened && field && field.closest('.sheet')) field.scrollIntoView({ block: 'center' });
    }
    view.addEventListener('resize', update);
    view.addEventListener('scroll', update);
  }

  // iPhone app only: widgets sit outside the PIN, so they carry no names unless asked to.
  var WIDGET_NAMES_KEY = 'ledger.widgetNames';

  function renderWidgetNames() {
    $('widgetGroup').classList.toggle('hidden', !NATIVE);
    if (NATIVE) $('lockNote').textContent = tr('It locks when you close it, or after 5 minutes away.');
    $('widgetNamesBtn').setAttribute('aria-checked', localStorage.getItem(WIDGET_NAMES_KEY) === '1' ? 'true' : 'false');
  }

  function toggleWidgetNames() {
    if (localStorage.getItem(WIDGET_NAMES_KEY) === '1') localStorage.removeItem(WIDGET_NAMES_KEY);
    else localStorage.setItem(WIDGET_NAMES_KEY, '1');
    renderWidgetNames();
  }

  function toggleFaceId() {
    if (!data.faceIdCredential) { enableFaceId(); return; }
    data.faceIdCredential = null;
    saveData();
    renderFaceIdRow();
    paintFaceIdKey();
    showToast(tr('Face ID is off.'));
  }

  // The answer has to be for this challenge, from this app, with Face ID actually checked.
  function faceIdAnswerOk(assertion, challenge) {
    try {
      var client = JSON.parse(new TextDecoder().decode(assertion.response.clientDataJSON));
      var expected = bytesToB64(challenge).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      var flags = new Uint8Array(assertion.response.authenticatorData)[32];
      return client.type === 'webauthn.get' && client.challenge === expected && client.origin === location.origin && (flags & 0x04) !== 0;
    } catch (e) {
      return false;
    }
  }

  function unlockWithFaceId() {
    if (state.unlocked || state.screen !== 'lock') return;
    state.lockBuffer = '';
    renderPinDots('pinDots', 0);
    $('lockError').textContent = '';
    if (data.pinFails || data.pinLockedUntil) {
      data.pinFails = 0;
      data.pinLockedUntil = 0;
      saveData();
    }
    clearInterval(lockoutTimer);
    unlockApp();
  }

  // Let the lock screen be seen for a moment before Face ID opens on its own.
  var faceIdSoon = null;
  function askFaceIdSoon() {
    clearTimeout(faceIdSoon);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        clearTimeout(faceIdSoon);
        faceIdSoon = setTimeout(function () { if (!state.lockBuffer) tryFaceId(); }, 600);
      });
    });
  }

  function tryFaceId() {
    if (!data.faceIdCredential || faceIdBusy || state.unlocked || state.screen !== 'lock' || document.hidden) return;
    faceIdBusy = true;
    if (NATIVE) {
      NATIVE.checkFaceId().then(function (ok) {
        faceIdBusy = false;
        if (ok) unlockWithFaceId();
      });
      return;
    }
    var challenge = randomBytes(32);
    navigator.credentials.get({
      publicKey: {
        challenge: challenge,
        allowCredentials: [{ type: 'public-key', id: b64ToBytes(data.faceIdCredential) }],
        userVerification: 'required',
        timeout: 60000
      }
    }).then(function (assertion) {
      faceIdBusy = false;
      if (faceIdAnswerOk(assertion, challenge)) unlockWithFaceId();
    }, function () {
      faceIdBusy = false;
    });
  }

  // ---------- navigation ----------

  // Home and Settings are tabs. A habit sits one step above whichever tab it was
  // opened from, and adds one history entry so Safari's swipe-back works;
  // going back any other way pops it so history stays in step.
  var ignoreNextPop = false;

  function historyDepth() {
    return history.state && history.state.sub ? (history.state.depth || 1) : 0;
  }

  function backTarget() { return state.detailFrom; }

  function setCurrentHabit(id) {
    if (id !== state.currentHabitId) state.calendarOffset = 0;
    state.currentHabitId = id;
  }

  function goToScreen(name, habitId, direction, fromHistory) {
    var from = state.screen;
    state.screen = name;
    if (habitId) setCurrentHabit(habitId);
    if (name === 'detail' && (from === 'home' || from === 'overview')) state.detailFrom = from;
    if (!fromHistory && (name === 'detail' || name === 'home' || name === 'overview')) {
      var have = historyDepth(), want = name === 'detail' ? 1 : 0;
      if (want < have) { ignoreNextPop = true; history.go(want - have); }
      if (want > have) history.pushState({ sub: true, depth: 1 }, '');
    }
    if (from === 'trigger' && name !== 'trigger') {
      clearInterval(triggerTimerHandle);
      stopBreathing();
      inkStop();
    }
    applyTheme();
    if (!direction) {
      if (name === 'detail' && (from === 'home' || from === 'overview')) direction = 'push';
      else if (from === 'detail' && (name === 'home' || name === 'overview')) direction = 'pop';
      else if ((name === 'home' && from === 'overview') || (name === 'overview' && from === 'home')) direction = 'instant';
    }
    if (name === 'home') { renderHome(); showScreenEl('homeScreen', direction); }
    else if (name === 'detail') { renderDetail(state.currentHabitId, { enter: true }); showScreenEl('detailScreen', direction); }
    else if (name === 'overview') { renderOverview(); showScreenEl('overviewScreen', direction); }
    else if (name === 'trigger') { showScreenEl('triggerScreen'); }
    else if (name === 'onboard') { showScreenEl('onboardScreen'); }
  }

  window.addEventListener('popstate', function () {
    if (ignoreNextPop) { ignoreNextPop = false; return; }
    if (historyDepth() > 0) return;
    // Going back while locked never skips the PIN; it just changes where unlocking lands.
    if (!state.unlocked) {
      if (state.preLockScreen === 'detail' || (state.preLockScreen === 'trigger' && state.triggerFrom === 'detail')) state.preLockScreen = backTarget();
      return;
    }
    // Safari already animated its own swipe-back, so land there without another animation.
    if (state.screen === 'detail' || state.screen === 'trigger') goToScreen(backTarget(), null, 'instant', true);
  });

  // The installed home-screen app has no browser swipe-back, so drag from the left edge here.
  // Like iOS, the screen you came from is already drawn underneath and slides in with a slight parallax.
  function wireEdgeSwipe(screen) {
    if (!window.navigator.standalone) return;
    var under = null, target = 'home';
    var tracking = false, locked = false, startX = 0, startY = 0, dx = 0, lastX = 0, lastT = 0, speed = 0;

    function paint(p) {
      screen.style.transform = 'translateX(' + (p * 100) + '%)';
      under.style.transform = 'translateX(' + (-30 + 30 * p) + '%)';
      $('dock').style.transform = under.style.transform;
      under.style.setProperty('--shade', String(0.2 * (1 - p)));
    }
    function cleanup() {
      screen.classList.remove('is-dragging', 'is-settling', 'is-leaving');
      screen.style.transform = '';
      if (under) {
        under.classList.remove('is-under', 'is-settling', 'is-leaving');
        under.style.transform = '';
        under.style.removeProperty('--shade');
      }
      under = null;
      document.body.classList.remove('tabs-under');
      $('dock').style.transform = '';
      $('dock').classList.remove('is-settling');
    }

    screen.addEventListener('touchstart', function (e) {
      if (state.screen !== 'detail' || under || e.touches[0].clientX > 22) return;
      tracking = true; locked = false; dx = 0; speed = 0;
      startX = lastX = e.touches[0].clientX; startY = e.touches[0].clientY; lastT = e.timeStamp;
    }, { passive: true });
    screen.addEventListener('touchmove', function (e) {
      if (!tracking) return;
      var x = e.touches[0].clientX;
      var mx = x - startX, my = e.touches[0].clientY - startY;
      if (!locked) {
        if (Math.abs(mx) < 6 && Math.abs(my) < 6) return;
        if (Math.abs(my) > Math.abs(mx)) { tracking = false; return; }
        locked = true;
        target = backTarget();
        if (target === 'overview') renderOverview(); else renderHome();
        under = $(target + 'Screen');
        paintTabs(target);
        document.body.classList.add('instant', 'tabs-under');
        under.classList.add('is-under');
        screen.classList.add('is-dragging');
      }
      e.preventDefault();
      if (e.timeStamp > lastT) speed = (x - lastX) / (e.timeStamp - lastT);
      lastX = x; lastT = e.timeStamp;
      dx = Math.max(0, mx);
      paint(Math.min(1, dx / screen.offsetWidth));
    }, { passive: false });

    function end() {
      if (!tracking) return;
      tracking = false;
      if (!locked) return;
      var commit = dx > screen.offsetWidth * 0.35 || (speed > 0.45 && dx > 30);
      screen.classList.remove('is-dragging');
      screen.classList.add(commit ? 'is-leaving' : 'is-settling');
      under.classList.add(commit ? 'is-leaving' : 'is-settling');
      $('dock').classList.add('is-settling');
      paint(commit ? 1 : 0);
      setTimeout(function () {
        cleanup();
        if (commit) goToScreen(target, null, 'instant');
        else { paintTabs(null); document.body.classList.remove('instant'); }
      }, 260);
    }
    screen.addEventListener('touchend', end);
    screen.addEventListener('touchcancel', end);
  }

  // Text follows the iPhone's text-size setting: Apple's body text is 17px at
  // the default size, which maps to this app's 16px; scaled and capped.
  function applyTextSize() {
    if (!window.CSS || !CSS.supports('font', '-apple-system-body')) return;
    var probe = document.createElement('div');
    probe.style.cssText = 'font: -apple-system-body; position: absolute; visibility: hidden;';
    document.body.appendChild(probe);
    var px = parseFloat(getComputedStyle(probe).fontSize);
    probe.remove();
    if (!px) return;
    var size = Math.min(21, Math.max(14, 16 * px / 17));
    document.documentElement.style.fontSize = size + 'px';
  }

  function deleteHabit(habit) {
    openConfirm(tr('Delete {name}?', { name: habit.name }), tr('This removes it and every entry in its history from this device. There is no undo. Archiving keeps the history if you would rather just hide it.'), function () {
      data.habits = data.habits.filter(function (h) { return h.id !== habit.id; });
      saveData();
      closeConfirm();
      goToScreen('home');
      showToast(tr('Deleted.'));
    }, tr('Delete'));
  }

  function archiveHabit(habit) {
    openConfirm(tr('Archive this habit?'), tr('It leaves the ledger but keeps its full history. You can bring it back from Settings at any time.'), function () {
      habit.archived = true;
      saveData();
      closeConfirm();
      goToScreen('home');
      showToast(tr('Archived {name}.', { name: habit.name }), { action: tr('Undo'), onAction: function () {
        habit.archived = false;
        resyncMilestonesHit(habit);
        saveData();
        renderHome();
      } });
    }, tr('Archive'), 'btn-ink');
  }

  // ---------- press-and-hold menu ----------

  var MENU_ICONS = {
    relapse: '<path d="M4 12a8 8 0 108-8"/><path d="M4 4v4h4"/>',
    card: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h5"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    archive: '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 001 1h12a1 1 0 001-1V9"/><path d="M10 13h4"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    trash: '<path d="M4.5 6.5h15M9 6.5V4h6v2.5M6.5 6.5L7.5 20h9l1-13.5"/>'
  };

  function attachHoldMenu(card, habit) {
    var timer = null, sx = 0, sy = 0;
    card.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      delete card.dataset.longPressed;
      sx = e.clientX; sy = e.clientY;
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (!state.unlocked || state.screen !== 'home') return;
        card.dataset.longPressed = '1';
        openHabitMenu(habit, card);
      }, 480);
    });
    card.addEventListener('pointermove', function (e) {
      if (Math.abs(e.clientX - sx) > 8 || Math.abs(e.clientY - sy) > 8) clearTimeout(timer);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) {
      card.addEventListener(t, function () { clearTimeout(timer); });
    });
    card.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }

  // Preview and menu share one width and stack as a group, kept on screen,
  // starting near where the finger pressed; the preview glides there from the original row.
  function placeMenu(preview, menu, rect) {
    var w = Math.min(window.innerWidth - 32, 528);
    var left = (window.innerWidth - w) / 2;
    preview.style.width = menu.style.width = w + 'px';
    preview.style.left = menu.style.left = left + 'px';
    var gap = 10;
    var pH = preview.offsetHeight, mH = menu.offsetHeight;
    var topMin = 16 + (parseFloat(getComputedStyle(document.body).paddingTop) || 0);
    var top = Math.max(topMin, Math.min(rect.top, window.innerHeight - pH - gap - mH - 24));
    preview.style.top = top + 'px';
    menu.style.top = (top + pH + gap) + 'px';
    preview.style.transform = 'translateY(' + (rect.top - top) + 'px) scale(0.96)';
    void preview.offsetWidth;
  }

  function openHabitMenu(habit, card) {
    var items = [
      { label: tr('Log a relapse'), icon: 'relapse', destructive: true, run: function () { setCurrentHabit(habit.id); openRelapseSheet(habit.id); } },
      { label: tr('Streak card'), icon: 'card', run: function () { openStreakCard(habit.id); } },
      { label: tr('Edit'), icon: 'edit', run: function () { openHabitSheet(habit.id); } },
      { label: tr('Archive'), icon: 'archive', run: function () { archiveHabit(habit); } }
    ];
    var rect = card.getBoundingClientRect();
    var preview = el('div', 'ctx-preview');
    var clone = card.cloneNode(true);
    clone.removeAttribute('style');
    preview.appendChild(clone);
    showMenu(items, function (backdrop, menu) {
      backdrop.insertBefore(preview, menu);
      placeMenu(preview, menu, rect);
      requestAnimationFrame(function () { preview.style.transform = ''; });
    });
  }

  // The habit page's "more" button: a small menu hanging from it.
  function openDetailMenu() {
    var habit = findHabit(state.currentHabitId);
    if (!habit) return;
    var items = [{ label: tr('Edit'), icon: 'edit', run: function () { openHabitSheet(habit.id); } }];
    if (!countsFromRelapse(habit)) items.push({ label: tr('Correct the start'), icon: 'clock', run: function () { openLastRelapseSheet(habit.id); } });
    items.push({ label: tr('Archive'), icon: 'archive', run: function () { archiveHabit(habit); } });
    items.push({ label: tr('Delete'), icon: 'trash', destructive: true, run: function () { deleteHabit(habit); } });
    var rect = $('detailMoreBtn').getBoundingClientRect();
    showMenu(items, function (backdrop, menu) {
      backdrop.classList.add('is-light');
      menu.classList.add('is-popover');
      menu.style.top = (rect.bottom + 8) + 'px';
      menu.style.right = (document.documentElement.clientWidth - rect.right) + 'px';
    });
  }

  function showMenu(items, place) {
    var backdrop = el('div', 'ctx-backdrop');
    var menu = el('div', 'ctx-menu');
    menu.setAttribute('role', 'menu');
    items.forEach(function (item) {
      var b = el('button', 'ctx-item' + (item.destructive ? ' is-destructive' : ''));
      b.type = 'button';
      b.setAttribute('role', 'menuitem');
      b.appendChild(el('span', '', item.label));
      b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24">' + MENU_ICONS[item.icon] + '</svg>');
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        close();
        setTimeout(function () { if (state.unlocked) item.run(); }, 120);
      });
      menu.appendChild(b);
    });
    backdrop.appendChild(menu);
    document.body.appendChild(backdrop);
    place(backdrop, menu);
    requestAnimationFrame(function () { backdrop.classList.add('is-open'); });

    function close() {
      backdrop.classList.remove('is-open');
      document.removeEventListener('keydown', onKey);
      setTimeout(function () { backdrop.remove(); }, 220);
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    backdrop.addEventListener('click', close);
    document.addEventListener('keydown', onKey);
  }

  // ---------- home ----------

  var homeRefs = {};

  function renderHome() {
    homeRefs = {};
    var list = activeHabits();
    var listEl = $('habitList');
    listEl.innerHTML = '';
    showTip($('homeTip'), 'home-hold', list.length > 0);
    $('emptyState').classList.toggle('hidden', list.length > 0);
    $('homeAction').classList.toggle('hidden', list.length === 0);

    list.forEach(function (habit, i) {
      var card = el('button', 'habit-card');
      card.type = 'button';
      card.style.setProperty('--i', i);

      var top = el('span', 'habit-card-top');
      if (habit.emoji) top.appendChild(makeIconEl(habit.emoji, 'habit-emoji'));
      top.appendChild(el('span', 'habit-name-text', habit.name));
      var chev = useSymbol('sym-chev');
      chev.setAttribute('class', 'habit-chev');
      top.appendChild(chev);
      card.appendChild(top);

      var streakRow = el('span', 'habit-streak-row');
      var figure = el('span', 'habit-figure');
      var numEl = el('span', 'habit-streak-num');
      var unitEl = el('span', 'habit-streak-unit');
      figure.appendChild(numEl);
      figure.appendChild(unitEl);
      streakRow.appendChild(figure);
      card.appendChild(streakRow);

      var prog = el('span', 'habit-progress');
      var track = el('span', 'bar');
      var fill = el('i');
      track.appendChild(fill);
      var goal = el('span', 'habit-goal');
      prog.appendChild(track);
      prog.appendChild(goal);
      card.appendChild(prog);

      attachHoldMenu(card, habit);
      card.addEventListener('click', function () {
        if (card.dataset.longPressed) { delete card.dataset.longPressed; return; }
        goToScreen('detail', habit.id);
      });

      listEl.appendChild(card);
      homeRefs[habit.id] = { card: card, streakRow: streakRow, numEl: numEl, unitEl: unitEl, fill: fill, goal: goal };
      paintHomeCard(habit, homeRefs[habit.id]);
      // let the width transition run from 0
      requestAnimationFrame(function () { paintHomeProgress(habit, homeRefs[habit.id]); });
    });
  }

  function paintHomeCard(habit, ref) {
    var ms = currentStreakMs(habit);
    var parts = figureParts(ms);
    ref.numEl.textContent = parts.value;
    ref.unitEl.textContent = parts.unit;
    paintHomeTally(ref, Math.floor(ms / DAY), (ms % DAY) / DAY);
    var next = nextMilestone(habit);
    var said = { name: habit.name, streak: parts.value + ' ' + parts.unit };
    if (next) { said.goal = goalName(next); said.time = formatDuration(next.ms - ms); }
    ref.card.setAttribute('aria-label', tr(next ? '{name}, {streak} clean. Next goal {goal}, in {time}.' : '{name}, {streak} clean. Past every milestone.', said));
  }

  // Up to 74 days (three rows with today) the tally sits beside the number; longer ones get the card's full
  // width. It starts once there is a whole day to show.
  var TALLY_BESIDE = 74;

  function paintHomeTally(ref, days, frac) {
    if (ref.tallyDays !== days) {
      ref.tallyDays = days;
      if (ref.tally) ref.tally.remove();
      ref.tally = ref.tallyLive = null;
      if (days < 1) return;
      var wide = days > TALLY_BESIDE;
      var W = wide ? 310 : 128;
      var lay = wide ? tallyLayout(days + 1, W, 5, 64)
        : { perRow: 5, pitch: W / 5, u: W / 5 / 44, rows: Math.ceil((days + 1) / 25) };
      if (!wide) { lay.height = (lay.rows * 42 - 9) * lay.u; lay.stroke = 3.6 * lay.u; }
      var used = wide ? W : Math.min(5, Math.ceil((days + 1) / 5)) * lay.pitch;
      var svg = svgEl('svg', { viewBox: '0 0 ' + fx(used) + ' ' + fx(lay.height), class: 'home-tally' + (wide ? ' is-wide' : ''), 'aria-hidden': 'true' });
      if (!wide) svg.style.width = fx(used) + 'px';
      var done = '';
      for (var i = 0; i < days; i++) done += tallyStroke(i, lay.perRow, lay.pitch, lay.u);
      var today = tallyStroke(days, lay.perRow, lay.pitch, lay.u);
      svg.appendChild(svgEl('path', { d: done, 'stroke-width': fx(lay.stroke) }));
      svg.appendChild(svgEl('path', { d: today, 'stroke-width': fx(lay.stroke), class: 'is-ghost' }));
      ref.tallyLive = svgEl('path', { d: today, 'stroke-width': fx(lay.stroke), class: 'is-live', pathLength: 1 });
      svg.appendChild(ref.tallyLive);
      ref.tally = svg;
      ref.streakRow.classList.toggle('is-wide', wide);
      ref.streakRow.appendChild(svg);
    }
    if (ref.tallyLive) ref.tallyLive.style.strokeDasharray = frac.toFixed(4) + ' 2';
  }

  function paintHomeProgress(habit, ref) {
    var p = milestoneProgress(habit);
    ref.fill.style.width = Math.round(p.ratio * 100) + '%';
    var key = p.next ? goalName(p.next) : tr('All reached');
    if (ref.goalKey === key) return;
    ref.goalKey = key;
    ref.goal.innerHTML = '';
    ref.goal.appendChild(useSymbol('sym-flag'));
    ref.goal.appendChild(el('span', '', key));
  }

  function paintProgress(habit, fill, label) {
    var p = milestoneProgress(habit);
    fill.style.width = Math.round(p.ratio * 100) + '%';
    label.innerHTML = '';
    if (!p.next) {
      label.appendChild(useSymbol('sym-flag'));
      label.appendChild(el('span', '', tr('All reached')));
      return;
    }
    var remaining = p.next.ms - currentStreakMs(habit);
    label.appendChild(useSymbol('sym-flag'));
    label.appendChild(el('span', '', tr('{goal} in {time}', { goal: goalName(p.next), time: formatDuration(remaining) })));
  }

  // ---------- detail ----------

  var detailRefs = null;

  function renderDetail(habitId, opts) {
    opts = opts || {};
    var habit = findHabit(habitId);
    if (!habit) { goToScreen('home'); return; }

    var nameHost = $('detailName');
    nameHost.innerHTML = '';
    if (habit.emoji) nameHost.appendChild(makeIconEl(habit.emoji, 'habit-emoji'));
    nameHost.appendChild(document.createTextNode(habit.name));

    var nums = document.querySelectorAll('#heroClock .clock-num');
    nums.forEach(function (n) { n.classList.remove('is-reset'); });
    if (opts.reset) {
      void nums[0].offsetWidth;
      nums.forEach(function (n) { n.classList.add('is-reset'); });
    }
    // Arriving on the page, or restarting the count, draws the tally afresh.
    if (opts.enter || opts.reset) $('heroTally')._key = null;

    detailRefs = {
      habitId: habitId,
      bestEl: $('detailBest'),
      fill: $('detailProgressFill'),
      nextLabel: $('detailNextLabel')
    };
    paintDetailFigures(habit);

    $('detailProgressFill').style.width = '0%';
    requestAnimationFrame(function () { paintProgress(habit, detailRefs.fill, detailRefs.nextLabel); });

    renderPatterns(habit);
    renderCalendar(habit);
    showTip($('calTip'), 'calendar');
    renderMilestoneList(habit);
    renderHistory(habit);
    showDetailTab(state.detailTab);
  }

  function showDetailTab(name) {
    state.detailTab = name;
    document.querySelectorAll('#detailTabs .segment').forEach(function (t, i) {
      if (t.dataset.tab === name) $('detailTabs').style.setProperty('--tab-i', i);
      t.classList.toggle('is-active', t.dataset.tab === name);
      t.setAttribute('aria-selected', t.dataset.tab === name ? 'true' : 'false');
    });
    document.querySelectorAll('#detailScreen .detail-pane').forEach(function (p) {
      p.classList.toggle('hidden', p.dataset.pane !== name);
    });
  }

  // A figure on the clean-time ledger. When it changes while you watch, the new
  // number settles into place like a fresh entry.
  function setFigure(node, text, animate) {
    if (node.textContent === text) return;
    node.textContent = text;
    if (animate && node.animate && !reduceMotion()) {
      node.animate([{ opacity: 0, transform: 'translateY(0.16em)' }, { opacity: 1, transform: 'none' }], { duration: 460, easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)' });
    }
  }

  // The hero: the largest unit set as big as the page allows, the smaller ones beside
  // it, and the tally of days below. `live` is the once-a-second repaint.
  function paintClock(habit, live) {
    var ms = currentStreakMs(habit);
    var d = Math.floor(ms / DAY), h = Math.floor((ms % DAY) / HOUR), m = Math.floor((ms % HOUR) / MINUTE);
    var big = figureParts(ms);
    setFigure($('detailStreakNum'), String(big.value), live);
    $('detailStreakUnit').textContent = big.unit;
    setFigure($('heroHours'), String(h), live);
    setFigure($('heroMinutes'), String(m), live);
    $('heroHoursRow').classList.toggle('hidden', d < 1);
    $('heroMinutesRow').classList.toggle('hidden', d < 1 && h < 1);
    var clock = $('heroClock');
    clock.dataset.digits = Math.min(5, String(big.value).length);
    clock.setAttribute('aria-label', tr('{time} clean', { time: plural(d, 'day') + ', ' + plural(h, 'hour') + ', ' + plural(m, 'minute') }));

    // Like Home, the tally starts once there is a whole day to show.
    $('heroTally').classList.toggle('hidden', d < 1);
    var svg = $('heroTally');
    var frac = (ms % DAY) / DAY;
    var key = habit.id + ':' + d;
    if (svg._key !== key) {
      buildTally(svg, d, frac, svg._key === null || svg._key === undefined);
      svg._key = key;
    } else if (svg._live) {
      svg._live.style.strokeDasharray = frac.toFixed(4) + ' 2';
    }
  }

  // ---------- tally ----------
  // The mark from the lock screen, carried through: one ink stroke per clean day,
  // every fifth one struck across the four before it. The stroke for the day in
  // progress is ghosted and fills with mustard as the day goes.

  function tallyNoise(i, salt) {
    var x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
    return (x - Math.floor(x)) * 2 - 1;
  }

  function fx(n) { return (Math.round(n * 100) / 100).toString(); }

  // Stroke number i (from 0), on the lock mark's own proportions: strokes 8 apart
  // and 28 tall, the slash reaching 5 past each side. A hand never repeats itself
  // exactly, so each stroke leans and lands a hair differently.
  function tallyStroke(i, perRow, pitch, u) {
    var b = Math.floor(i / 5), k = i % 5;
    var x0 = (b % perRow) * pitch + 5 * u;
    var y0 = Math.floor(b / perRow) * 42 * u + 2.5 * u;
    if (k < 4) {
      var x = x0 + k * 8 * u;
      return 'M' + fx(x + tallyNoise(i, 1) * 0.7 * u) + ' ' + fx(y0 + tallyNoise(i, 2) * 1.2 * u) +
        'L' + fx(x + tallyNoise(i, 3) * 0.7 * u) + ' ' + fx(y0 + (28 + tallyNoise(i, 4) * 1.2) * u);
    }
    return 'M' + fx(x0 - 5 * u) + ' ' + fx(y0 + (23 + tallyNoise(i, 5) * 1.5) * u) +
      'L' + fx(x0 + 29 * u) + ' ' + fx(y0 + (5 + tallyNoise(i, 6) * 1.5) * u);
  }

  // Picks how many bundles fit across so the tally stays a few rows tall, however long the streak.
  function tallyLayout(strokes, width, maxRows, maxHeight) {
    var bundles = Math.ceil(strokes / 5);
    var choices = [8, 10, 12, 16, 20, 25, 32, 40, 50];
    var lay = null;
    for (var c = 0; c < choices.length; c++) {
      var perRow = choices[c];
      var pitch = width / perRow, u = pitch / 44;
      var rows = Math.ceil(bundles / perRow);
      lay = { perRow: perRow, pitch: pitch, u: u, rows: rows, height: (rows * 28 + (rows - 1) * 14 + 5) * u, stroke: Math.max(0.9, 3.6 * u) };
      if (rows <= maxRows && (!maxHeight || lay.height <= maxHeight)) break;
    }
    return lay;
  }

  function buildTally(svg, days, frac, animate) {
    var W = 320;
    var lay = tallyLayout(days + 1, W, 5);
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + fx(lay.height));
    svg.style.aspectRatio = W + ' / ' + fx(lay.height);
    svg.innerHTML = '';
    function add(d, cls, order) {
      var path = svgEl('path', { d: d, class: cls, 'stroke-width': fx(lay.stroke), pathLength: 1 });
      if (order !== undefined) path.style.setProperty('--i', order);
      svg.appendChild(path);
      return path;
    }
    var count;
    if (days <= 60) {
      // few enough to draw one by one, the way they were made
      for (var i = 0; i < days; i++) add(tallyStroke(i, lay.perRow, lay.pitch, lay.u), 't', i);
      count = days;
    } else {
      // a long streak arrives a bundle at a time
      var full = Math.floor(days / 5);
      for (var b = 0; b <= full; b++) {
        var d = '';
        for (var k = b * 5; k < Math.min(days, b * 5 + 5); k++) d += tallyStroke(k, lay.perRow, lay.pitch, lay.u);
        if (d) add(d, 'tb', b);
      }
      count = full + 1;
    }
    var step = Math.min(days <= 60 ? 55 : 30, 900 / Math.max(1, count));
    svg.style.setProperty('--step', step.toFixed(1) + 'ms');
    svg.style.setProperty('--after', Math.round(280 + count * step) + 'ms');
    var today = tallyStroke(days, lay.perRow, lay.pitch, lay.u);
    add(today, 'is-ghost');
    svg._live = add(today, 'is-live');
    svg._live.style.strokeDasharray = frac.toFixed(4) + ' 2';
    svg.classList.toggle('is-drawing', !!animate);
  }

  function paintDetailFigures(habit, live) {
    paintClock(habit, !!live);

    paintFigure(detailRefs.bestEl, bestStreakMs(habit));

    var avg = averageStreakMs(habit);
    var avgEl = $('detailAvg');
    if (avg === null) {
      avgEl.textContent = '–';
    } else {
      paintFigure(avgEl, avg);
    }

    $('detailRelapseCount').textContent = habit.relapses.length;
    var onLedger = Math.max(1, Math.floor((Date.now() - ledgerStart(habit)) / DAY) + 1);
    $('detailTrackingDays').textContent = onLedger;

    // Average relapses per month over the whole ledger (months of 30.44 days, at least one).
    var perMonth = habit.relapses.length / Math.max(1, onLedger / 30.44);
    $('detailPerMonth').textContent = perMonth === 0 ? '0' : perMonth.toFixed(1).replace(/\.0$/, '');

    // Share of ledger days with at least one relapse; several on one day count once.
    var relapseDays = {};
    habit.relapses.forEach(function (t) { relapseDays[new Date(t).toDateString()] = true; });
    var share = Object.keys(relapseDays).length / onLedger * 100;
    $('detailRelapseShare').textContent = share === 0 ? '0%' : share < 1 ? '<1%' : Math.round(share) + '%';
  }

  // ---------- patterns ----------
  // One report for urges and relapses. On every chart urges are ink above the
  // line and relapses are terracotta below it, one mark for each time it happened.

  var BANDS = [
    { key: 'morning', label: 'Morning', range: '5–12', test: function (h) { return h >= 5 && h < 12; } },
    { key: 'afternoon', label: 'Afternoon', range: '12–17', test: function (h) { return h >= 12 && h < 17; } },
    { key: 'evening', label: 'Evening', range: '17–22', test: function (h) { return h >= 17 && h < 22; } },
    { key: 'night', label: 'Night', range: '22–5', test: function (h) { return h >= 22 || h < 5; } }
  ];
  var WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var WEEKDAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  // An urge "passed" if no relapse was logged in the 24 hours after it.
  var URGE_WINDOW = DAY;

  // 'passed', 'lost' (a relapse followed within a day) or 'open' (too recent to call), oldest first.
  function urgeOutcomes(habit) {
    var now = Date.now();
    return habit.urges.map(function (t) {
      var lost = habit.relapses.some(function (r) { return r >= t && r - t < URGE_WINDOW; });
      return lost ? 'lost' : (now - t >= URGE_WINDOW ? 'passed' : 'open');
    });
  }

  function renderPatterns(habit) {
    var body = $('patternsBody');
    body.innerHTML = '';
    var nU = habit.urges.length, nR = habit.relapses.length;
    if (!nU && !nR) {
      var none = el('div', 'card');
      none.appendChild(el('p', 'empty-note', tr('Nothing to compare yet.')));
      body.appendChild(none);
      return;
    }
    body.appendChild(buildReportFigures(habit));
    if (nU + nR >= 2) {
      body.appendChild(buildHourChart(habit));
      body.appendChild(buildWeekdayChart(habit));
    }
    var segs = completedSegments(habit);
    if (segs.length) body.appendChild(buildStreakChart(habit, segs));
  }

  function reportFigure(num, small, label, swatch) {
    var fig = el('div', 'figure');
    var n = el('div', 'figure-num', String(num));
    if (small) n.appendChild(el('small', '', small));
    fig.appendChild(n);
    var l = el('div', 'figure-label');
    if (swatch) l.appendChild(el('i', 'swatch' + (swatch === 'terra' ? ' swatch-terra' : '')));
    l.appendChild(document.createTextNode(label));
    fig.appendChild(l);
    return fig;
  }

  // Urges, how many of them passed, and relapses; then every urge as one small
  // stroke, in order, so the run of ink is visible at a glance.
  function buildReportFigures(habit) {
    var wrap = el('div', 'card');
    var outcomes = urgeOutcomes(habit);
    var passed = outcomes.filter(function (o) { return o === 'passed'; }).length;
    var settled = outcomes.filter(function (o) { return o !== 'open'; }).length;
    var row = el('div', 'figures');
    row.appendChild(reportFigure(outcomes.length, '', tr('Urges'), 'ink'));
    row.appendChild(reportFigure(settled ? passed : '–', settled ? tr('of {n}', { n: settled }) : '', tr('Passed')));
    row.appendChild(reportFigure(habit.relapses.length, '', tr('Relapses'), 'terra'));
    wrap.appendChild(row);
    if (outcomes.length) {
      var strip = el('div', 'outcome-row');
      strip.setAttribute('role', 'img');
      strip.setAttribute('aria-label', settled ? tr('{a} of {b} urges passed', { a: passed, b: settled }) : plural(outcomes.length, 'urge'));
      outcomes.slice(-90).forEach(function (o, i) {
        var mark = el('i', o === 'lost' ? 'is-lost' : (o === 'open' ? 'is-open' : ''));
        mark.style.setProperty('--i', i);
        strip.appendChild(mark);
      });
      wrap.appendChild(strip);
    }
    return wrap;
  }

  function chartBlock(title, meta) {
    var block = el('div', 'card chart-block');
    var head = el('div', 'chart-title');
    head.appendChild(el('h3', '', title));
    if (meta) head.appendChild(el('span', 'chart-meta', meta));
    block.appendChild(head);
    return block;
  }

  // The one slot that clearly leads, or -1 when nothing stands out.
  function clearPeak(counts, share) {
    var total = 0, top = 0;
    counts.forEach(function (c, i) { total += c; if (c > counts[top]) top = i; });
    if (total < 3 || counts[top] < 2 || counts[top] / total < share) return -1;
    return top;
  }

  // Urges say more about when it gets hard; relapses stand in until there are enough of them.
  function patternSeries(habit) {
    return habit.urges.length >= 3 ? habit.urges : habit.relapses;
  }

  function hourLabel(h, compact) {
    var s = new Date(2000, 0, 1, h).toLocaleTimeString(LANG.locale(), { hour: 'numeric' });
    return compact ? s.replace(/\s+/g, '').toLowerCase() : s;
  }

  function countPhrase(u, r) {
    var parts = [];
    if (u) parts.push(plural(u, 'urge'));
    if (r) parts.push(plural(r, 'relapse'));
    return parts.length ? parts.join(' · ') : tr('nothing logged');
  }

  // Columns of unit marks. o: { up, down, blockWidth, labels, shade, aria, describe }
  function buildMirrorChart(o) {
    var n = o.up.length;
    var W = 320, slot = W / n, bw = o.blockWidth;
    var maxUp = Math.max.apply(null, o.up), maxDown = Math.max.apply(null, o.down);
    var UNIT = 9, GAP = 1.5, AIR = 3;
    var unitUp = maxUp ? Math.min(UNIT, 56 / maxUp) : UNIT;
    var unitDown = maxDown ? Math.min(UNIT, 32 / maxDown) : UNIT;
    var upH = Math.max(20, maxUp * unitUp), downH = maxDown * unitDown;
    var base = 4 + upH + AIR;
    var bottom = base + AIR + downH + (maxDown ? 3 : 0);
    var H = bottom + 14;
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'chart', role: 'img' });
    svg.setAttribute('aria-label', o.aria);
    (o.shade || []).forEach(function (r) {
      svg.appendChild(svgEl('rect', { x: r[0] * slot, y: 0, width: (r[1] - r[0]) * slot, height: bottom, class: 'night' }));
    });
    svg.appendChild(svgEl('line', { x1: 0, x2: W, y1: base, y2: base, class: 'axis' }));

    function stack(g, x, from, dir, count, unit, cls, order) {
      if (!count) return;
      if (unit < 5) {
        var h = count * unit - GAP;
        var solid = svgEl('rect', { x: x, y: dir < 0 ? from - h : from, width: bw, height: h, class: 'blk ' + cls });
        solid.style.setProperty('--i', order);
        g.appendChild(solid);
        return;
      }
      for (var k = 0; k < count; k++) {
        var y = dir < 0 ? from - (k + 1) * unit + GAP : from + k * unit;
        var blk = svgEl('rect', { x: x, y: y, width: bw, height: unit - GAP, class: 'blk ' + cls });
        blk.style.setProperty('--i', order + k * 2);
        g.appendChild(blk);
      }
    }

    var tip = el('div', 'chart-tip');
    var cols = [];
    o.up.forEach(function (u, i) {
      var g = svgEl('g', { class: 'col' });
      var x = slot * i + (slot - bw) / 2;
      stack(g, x, base - AIR, -1, u, unitUp, 'u', i);
      stack(g, x, base + AIR, 1, o.down[i], unitDown, 'r', i);
      g.appendChild(svgEl('line', { x1: x - 1, x2: x + bw + 1, y1: base, y2: base, class: 'col-mark' }));
      if (o.labels[i]) {
        var t = svgEl('text', { x: o.labelAnchor === 'start' ? slot * i + 1 : slot * i + slot / 2, y: H - 2, 'text-anchor': o.labelAnchor === 'start' ? 'start' : 'middle' });
        t.textContent = o.labels[i];
        g.appendChild(t);
      }
      var hit = svgEl('rect', { x: slot * i, y: 0, width: slot, height: H, class: 'hit' });
      var show = function () {
        tip.textContent = o.describe(i);
        cols.forEach(function (c) { c.classList.remove('is-active'); });
        g.classList.add('is-active');
      };
      hit.addEventListener('mouseenter', show);
      hit.addEventListener('click', show);
      g.appendChild(hit);
      cols.push(g);
      svg.appendChild(g);
    });
    return { svg: svg, tip: tip };
  }

  function buildHourChart(habit) {
    var up = [], down = [];
    for (var h = 0; h < 24; h++) { up.push(0); down.push(0); }
    habit.urges.forEach(function (t) { up[new Date(t).getHours()]++; });
    habit.relapses.forEach(function (t) { down[new Date(t).getHours()]++; });
    var bandCounts = BANDS.map(function () { return 0; });
    patternSeries(habit).forEach(function (t) {
      var hr = new Date(t).getHours();
      BANDS.forEach(function (b, i) { if (b.test(hr)) bandCounts[i]++; });
    });
    var peak = clearPeak(bandCounts, 0.4);
    var block = chartBlock(tr('Time of day'), peak === -1 ? '' : tr(BANDS[peak].label));
    var chart = buildMirrorChart({
      up: up, down: down, blockWidth: 9.5,
      labels: up.map(function (c, i) { return i % 6 === 0 ? hourLabel(i, true) : null; }),
      labelAnchor: 'start',
      shade: [[0, 5], [22, 24]],
      aria: tr('Urges and relapses by hour of the day'),
      describe: function (i) { return hourLabel(i) + ' · ' + countPhrase(up[i], down[i]); }
    });
    block.appendChild(chart.svg);
    block.appendChild(chart.tip);
    return block;
  }

  function buildWeekdayChart(habit) {
    var up = [0, 0, 0, 0, 0, 0, 0], down = [0, 0, 0, 0, 0, 0, 0], lead = [0, 0, 0, 0, 0, 0, 0];
    habit.urges.forEach(function (t) { up[new Date(t).getDay()]++; });
    habit.relapses.forEach(function (t) { down[new Date(t).getDay()]++; });
    patternSeries(habit).forEach(function (t) { lead[new Date(t).getDay()]++; });
    var peak = clearPeak(lead, 0.34);
    var block = chartBlock(tr('Day of week'), peak === -1 ? '' : tr(WEEKDAYS_LONG[peak]));
    var chart = buildMirrorChart({
      up: up, down: down, blockWidth: 26,
      labels: WEEKDAYS.map(function (d) { return tr(d).charAt(0); }),
      aria: tr('Urges and relapses by day of the week'),
      describe: function (i) { return tr(WEEKDAYS_LONG[i]) + ' · ' + countPhrase(up[i], down[i]); }
    });
    block.appendChild(chart.svg);
    block.appendChild(chart.tip);
    return block;
  }

  // Every streak as one pen stroke, oldest first; the one still running is mustard.
  function buildStreakChart(habit, segs) {
    var MAX = 24;
    var items = segs.map(function (s) { return { ms: s.ms, start: s.start, end: s.end, current: false }; });
    items.push({ ms: currentStreakMs(habit), start: streakStart(habit), end: null, current: true });
    if (items.length > MAX) items = items.slice(items.length - MAX);
    var best = bestStreakMs(habit);

    var block = chartBlock(tr('Streaks'), tr('best {time}', { time: formatDuration(best) }));

    var W = 320, H = 98, padB = 16, padT = 16;
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'chart', role: 'img' });
    svg.setAttribute('aria-label', tr('Streak lengths, oldest to newest'));
    var slot = W / Math.max(items.length, 10);
    var sw = Math.max(2.5, Math.min(5, slot * 0.3));
    var maxMs = Math.max(best, DAY);
    var plotH = H - padB - padT;
    var base = H - padB;

    if (best > 0) {
      var by = padT + plotH - (best / maxMs) * plotH;
      svg.appendChild(svgEl('line', { x1: 0, x2: W, y1: by, y2: by, class: 'marker' }));
    }
    svg.appendChild(svgEl('line', { x1: 0, x2: W, y1: base, y2: base, class: 'axis' }));

    var tip = el('div', 'chart-tip');
    var strokes = [];
    var bestLabelled = false;
    items.forEach(function (it, i) {
      var h = Math.max(3, (it.ms / maxMs) * plotH);
      var cx = slot * i + slot / 2;
      var top = base - h + sw / 2;
      var stroke = svgEl('path', { d: 'M' + fx(cx) + ' ' + fx(base - sw / 2 - 1.5) + 'V' + fx(Math.min(top, base - sw / 2 - 2)), class: 'stroke' + (it.current ? ' is-current' : ''), 'stroke-width': fx(sw), pathLength: 1 });
      stroke.style.setProperty('--i', i);
      svg.appendChild(stroke);
      strokes.push(stroke);
      var isBest = !it.current && it.ms === best && best > 0 && !bestLabelled;
      if (it.current || isBest) {
        if (isBest) bestLabelled = true;
        var anchor = cx < 14 ? 'start' : (cx > W - 14 ? 'end' : 'middle');
        var lbl = svgEl('text', { x: anchor === 'middle' ? cx : (anchor === 'start' ? cx - sw / 2 : cx + sw / 2), y: base - h - 5, 'text-anchor': anchor, class: 'bar-lbl' + (it.current ? ' strong' : '') });
        lbl.textContent = it.current ? tr('NOW') : tr('BEST');
        svg.appendChild(lbl);
      }
      var hit = svgEl('rect', { x: slot * i, y: 0, width: slot, height: H, class: 'hit' });
      var describe = function () {
        var when = it.current ? tr('since {date}', { date: formatDateShort(it.start) }) : tr('{a} to {b}', { a: formatDateShort(it.start), b: formatDateShort(it.end) });
        tip.textContent = formatDuration(it.ms) + ' · ' + when;
        strokes.forEach(function (b) { b.classList.remove('is-active'); });
        if (!it.current) stroke.classList.add('is-active');
      };
      hit.addEventListener('mouseenter', describe);
      hit.addEventListener('click', describe);
      svg.appendChild(hit);
    });

    var first = svgEl('text', { x: 0, y: H - 2 });
    first.textContent = formatDateShort(items[0].start).toUpperCase();
    svg.appendChild(first);

    block.appendChild(svg);
    tip.textContent = useTip('pattern-bars') ? tr('Tap a stroke for its dates.') : '';
    block.appendChild(tip);
    return block;
  }

  // ---------- calendar ----------

  function renderCalendar(habit) {
    var now = new Date();
    var viewDate = new Date(now.getFullYear(), now.getMonth() + state.calendarOffset, 1);
    var year = viewDate.getFullYear();
    var month = viewDate.getMonth();

    $('calMonthLabel').textContent = capital(viewDate.toLocaleDateString(LANG.locale(), { month: 'long', year: 'numeric' }));

    // How many relapses this month holds; hidden for months before the ledger began.
    var monthEnd = new Date(year, month + 1, 1).getTime();
    var inMonth = habit.relapses.filter(function (ts) { return ts >= viewDate.getTime() && ts < monthEnd; }).length;
    var countEl = $('calMonthCount');
    countEl.classList.toggle('hidden', monthEnd <= ledgerStart(habit));
    countEl.classList.toggle('is-clean', inMonth === 0);
    countEl.textContent = inMonth === 0 ? tr('No relapses') : plural(inMonth, 'relapse');

    var relapseDays = {};
    habit.relapses.forEach(function (ts) {
      var d = new Date(ts);
      relapseDays[d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate()] = true;
    });

    var grid = $('calGrid');
    grid.innerHTML = '';
    var firstDayOfWeek = new Date(year, month, 1).getDay();
    var daysInMonth = new Date(year, month + 1, 0).getDate();
    var todayDate = new Date();
    todayDate.setHours(0, 0, 0, 0);

    var ledgerDay = new Date(ledgerStart(habit));
    ledgerDay.setHours(0, 0, 0, 0);
    function isClean(n) {
      var date = new Date(year, month, n);
      return date >= ledgerDay && date <= todayDate && !relapseDays[year + '-' + month + '-' + n];
    }

    for (var i = 0; i < firstDayOfWeek; i++) {
      grid.appendChild(el('div', 'cal-cell cal-blank'));
    }
    for (var day = 1; day <= daysInMonth; day++) {
      var cellDate = new Date(year, month, day);
      var past = cellDate <= todayDate;
      var cell = el(past ? 'button' : 'div', 'cal-cell', String(day));
      cell.style.setProperty('--i', day);
      var key = year + '-' + month + '-' + day;
      if (cellDate.getTime() === todayDate.getTime()) cell.classList.add(tr('today'));
      if (!past) {
        cell.classList.add('future');
      } else {
        cell.type = 'button';
        cell.classList.add('is-editable');
        cell.dataset.key = key;
        cell.dataset.y = year;
        cell.dataset.m = month;
        cell.dataset.d = day;
        if (relapseDays[key]) cell.classList.add('event');
        // Clean days run together as one band; a relapse breaks it.
        else if (isClean(day)) {
          cell.classList.add('clean');
          if (day === 1 || cellDate.getDay() === 0 || !isClean(day - 1)) cell.classList.add('is-start');
          if (day === daysInMonth || cellDate.getDay() === 6 || !isClean(day + 1)) cell.classList.add('is-end');
        }
        cell.setAttribute('aria-label', tr(relapseDays[key] ? '{date}, relapse' : cell.classList.contains('clean') ? '{date}, clean' : '{date}', { date: formatDateShort(cellDate.getTime()) }));
      }
      grid.appendChild(cell);
    }
    while (grid.children.length % 7) grid.appendChild(el('div', 'cal-cell cal-blank'));

    var currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    $('calPrevBtn').disabled = false;
    $('calNextBtn').disabled = viewDate.getTime() >= currentMonthStart.getTime();
  }

  // ---------- history ----------

  function renderHistory(habit) {
    var host = $('historyList');
    host.innerHTML = '';
    if (habit.relapses.length === 0) {
      host.appendChild(el('p', 'empty-note', tr('No relapses on record. If one happens, log it here and the count simply restarts.')));
      return;
    }
    var sorted = habit.relapses.slice().sort(function (a, b) { return b - a; });
    var segs = completedSegments(habit);
    var segByEnd = {};
    segs.forEach(function (s) { segByEnd[s.end] = s; });
    sorted.forEach(function (ts) {
      var row = el('div', 'history-row');
      var main = el('div', 'history-main');
      main.appendChild(el('span', 'history-date', formatDateShort(ts) + ', ' + formatTimeOnly(ts) + ' · ' + relativeAgo(ts)));
      var seg = segByEnd[ts];
      if (seg && seg.ms > 0) main.appendChild(el('span', 'history-gap', tr('Ended a streak of {time}', { time: formatDuration(seg.ms) })));
      row.appendChild(main);
      var rm = el('button', 'history-remove', tr('Remove'));
      rm.addEventListener('click', function () {
        openConfirm(tr('Remove this entry?'), tr('It comes off the history. If it was the most recent one, your current streak will be recalculated from the entry before it.'), function () {
          removeRelapseEntry(habit.id, ts);
          closeConfirm();
          showToast(tr('Entry removed.'));
        }, tr('Remove'));
      });
      row.appendChild(rm);
      host.appendChild(row);
    });
  }

  // ---------- milestones list ----------

  function renderMilestoneList(habit) {
    var host = $('milestoneListEl');
    host.innerHTML = '';
    var list = habitMilestones(habit);
    var next = nextMilestone(habit);
    var cur = currentStreakMs(habit);
    list.forEach(function (m) {
      var rec = milestoneRecord(habit, m);
      var row = el('div', 'ms-row');
      var mark = el('span', 'ms-mark');
      if (rec.inCurrent) {
        row.classList.add('is-hit');
        mark.appendChild(useSymbol('sym-check'));
      } else if (next && m.key === next.key) {
        row.classList.add('is-next');
        mark.appendChild(useSymbol('sym-dot'));
      } else {
        row.classList.add('is-pending');
        mark.appendChild(useSymbol('sym-ring'));
      }
      row.appendChild(mark);
      var titleWrap = el('div');
      titleWrap.appendChild(el('span', 'ms-title', goalName(m)));
      row.appendChild(titleWrap);

      var metaWrap = el('div', 'ms-meta');
      if (rec.inCurrent) {
        metaWrap.textContent = tr('Reached {date}', { date: formatDateShort(streakStart(habit) + m.ms) }) + (rec.count > 1 ? ' · ' + rec.count + '×' : '');
      } else if (next && m.key === next.key) {
        metaWrap.textContent = tr('In {time}', { time: formatDuration(m.ms - cur) }) + (rec.count ? ' · ' + tr('reached {n}× before', { n: rec.count }) : '');
      } else {
        metaWrap.textContent = rec.count ? tr('Reached {n}× before', { n: rec.count }) : '';
      }
      if (m.custom) {
        var rm = el('button', 'ms-remove', tr('Remove'));
        rm.addEventListener('click', function () {
          openConfirm(tr('Remove this goal?'), tr('Only the goal goes. Your streak and history are untouched.'), function () {
            habit.customMilestones = habit.customMilestones.filter(function (x) { return x.id !== m.custom.id; });
            resyncMilestonesHit(habit);
            saveData();
            closeConfirm();
            renderMilestoneList(habit);
            if (detailRefs) paintProgress(habit, detailRefs.fill, detailRefs.nextLabel);
          }, tr('Remove'));
        });
        metaWrap.appendChild(document.createTextNode(metaWrap.textContent ? ' ' : ''));
        metaWrap.appendChild(rm);
      }
      row.appendChild(metaWrap);
      host.appendChild(row);
    });
  }

  function addCustomMilestone(habitId) {
    var habit = findHabit(habitId);
    if (!habit) return;
    var daysInput = $('newMilestoneDaysInput');
    var labelInput = $('newMilestoneLabelInput');
    var days = parseInt(daysInput.value, 10);
    if (!days || days < 1) {
      daysInput.focus();
      return;
    }
    var exists = habit.customMilestones.some(function (m) { return m.days === days; }) ||
      MILESTONES.some(function (m) { return m.ms === days * DAY; });
    if (exists) {
      showToast(tr('There is already a goal at {time}.', { time: plural(days, 'day') }));
      return;
    }
    habit.customMilestones.push({ id: uid(), days: days, label: labelInput.value.trim() });
    resyncMilestonesHit(habit);
    saveData();
    daysInput.value = '';
    labelInput.value = '';
    daysInput.blur();
    labelInput.blur();
    renderMilestoneList(habit);
    if (detailRefs) paintProgress(habit, detailRefs.fill, detailRefs.nextLabel);
    showToast(tr('Goal set at {time}.', { time: plural(days, 'day') }));
  }

  // ---------- streak card ----------
  // A poster, 4:5. Paper, one mustard sun, the count set large in ink over it,
  // and the days themselves tallied underneath.

  function drawStreakCard(habit) {
    var W = 1080, H = 1350, M = 96;
    var PAPER = '#F7F4EC', INK = '#1A1A1A', INK2 = '#5A574E', INK3 = '#857F72', MUSTARD = '#E8B923', GHOST = '#C6C0AC';
    var canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext('2d');
    var ms = currentStreakMs(habit);
    var parts = figureParts(ms);
    var days = Math.floor(ms / DAY);

    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, W, H);

    // the sun, running off the right edge
    ctx.fillStyle = MUSTARD;
    ctx.beginPath();
    ctx.arc(W - 236, 548, 352, 0, Math.PI * 2);
    ctx.fill();

    // masthead: the mark, the name of the ledger, the date, and a thick-and-thin rule
    ctx.strokeStyle = INK;
    ctx.lineCap = 'square';
    ctx.lineWidth = 4.6;
    ctx.save();
    ctx.translate(M - 6, 76);
    ctx.scale(1.2, 1.2);
    ctx.stroke(new Path2D('M12 10v28M20 10v28M28 10v28M36 10v28M7 33L41 15'));
    ctx.restore();
    ctx.fillStyle = INK;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = '700 46px ' + CARD_SERIF;
    ctx.fillText('Ex Habit', M + 62, 121);
    ctx.fillStyle = INK2;
    ctx.font = '600 21px ' + CARD_SANS;
    var dateText = new Date().toLocaleDateString(LANG.locale(), { day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase();
    drawTracked(ctx, dateText, W - M - trackedWidth(ctx, dateText, 4.5), 119, 4.5);
    ctx.fillStyle = INK;
    ctx.fillRect(M, 152, W - M * 2, 5);
    ctx.fillRect(M, 165, W - M * 2, 1.5);

    // what it is
    ctx.font = '600 62px ' + CARD_SERIF;
    ctx.fillText(fitText(ctx, habit.name, W - M * 2), M, 268);

    // the count
    var numText = String(parts.value);
    var numSize = numText.length >= 4 ? 372 : (numText.length === 3 ? 480 : 590);
    ctx.font = '600 ' + numSize + 'px ' + CARD_SERIF;
    if ('letterSpacing' in ctx) ctx.letterSpacing = Math.round(-numSize * 0.035) + 'px';
    var numY = 800;
    ctx.fillText(numText, M - numSize * 0.03, numY);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

    ctx.font = 'italic 400 66px ' + CARD_SERIF;
    ctx.fillStyle = INK;
    ctx.fillText(tr('{time} clean', { time: parts.unit }), M, numY + 98);

    // the days, tallied; today's stroke is still being drawn
    var top = 968, room = 176;
    var lay = tallyLayout(days + 1, W - M * 2, 4, room);
    ctx.save();
    ctx.translate(M, top + (room - lay.height) / 2);
    ctx.lineWidth = lay.stroke;
    ctx.strokeStyle = INK;
    var done = '';
    for (var i = 0; i < days; i++) done += tallyStroke(i, lay.perRow, lay.pitch, lay.u);
    if (done) ctx.stroke(new Path2D(done));
    ctx.strokeStyle = GHOST;
    ctx.stroke(new Path2D(tallyStroke(days, lay.perRow, lay.pitch, lay.u)));
    ctx.restore();

    // foot: since when, and the best there has been
    ctx.fillStyle = INK;
    ctx.fillRect(M, 1178, W - M * 2, 1.5);
    var colB = W / 2 + 24;
    ctx.fillStyle = INK3;
    ctx.font = '600 21px ' + CARD_SANS;
    drawTracked(ctx, tr('SINCE'), M, 1228, 4.5);
    drawTracked(ctx, tr('BEST'), colB, 1228, 4.5);
    ctx.fillStyle = INK;
    ctx.font = '600 44px ' + CARD_SERIF;
    ctx.fillText(new Date(streakStart(habit)).toLocaleDateString(LANG.locale(), { day: 'numeric', month: 'short', year: 'numeric' }), M, 1284);
    ctx.fillText(formatDuration(bestStreakMs(habit)), colB, 1284);

    return canvas;
  }

  function trackedWidth(ctx, text, tracking) {
    var w = 0;
    for (var i = 0; i < text.length; i++) w += ctx.measureText(text.charAt(i)).width + tracking;
    return w - tracking;
  }

  function drawTracked(ctx, text, x, y, tracking) {
    var cx = x;
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      ctx.fillText(ch, cx, y);
      cx += ctx.measureText(ch).width + tracking;
    }
  }

  function fitText(ctx, text, maxW) {
    if (ctx.measureText(text).width <= maxW) return text;
    var t = text;
    while (t.length > 1 && ctx.measureText(t + '…').width > maxW) t = t.slice(0, -1);
    return t + '…';
  }

  var cardHabitId = null;
  var cardBlob = null;
  var cardUrl = null;

  function openStreakCard(habitId) {
    var habit = findHabit(habitId);
    if (!habit) return;
    cardHabitId = habitId;
    cardBlob = null;
    var preview = $('cardPreview');
    preview.innerHTML = '';
    $('cardShareBtn').disabled = true;
    document.fonts.ready.then(function () {
      var canvas = drawStreakCard(habit);
      var img = document.createElement('img');
      img.alt = tr('Streak card for {name}', { name: habit.name });
      img.src = canvas.toDataURL('image/png');
      preview.appendChild(img);
      canvas.toBlob(function (blob) {
        cardBlob = blob;
        if (cardUrl) URL.revokeObjectURL(cardUrl);
        cardUrl = blob ? URL.createObjectURL(blob) : null;
        var link = $('cardDownloadLink');
        link.href = cardUrl || '#';
        link.download = habit.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '-' + tr('streak') + '.png';
        var file = blob ? new File([blob], link.download, { type: 'image/png' }) : null;
        var canShare = !!NATIVE || !!(file && navigator.canShare && navigator.canShare({ files: [file] }));
        $('cardShareBtn').disabled = false;
        $('cardShareBtn').textContent = canShare ? tr('Share') : tr('Save image');
        $('cardShareBtn').dataset.mode = canShare ? 'share' : 'save';
        $('cardDownloadLink').classList.toggle('hidden', !canShare || !!NATIVE);   // the iPhone share sheet has its own Save Image
        $('cardHint').textContent = canShare
          ? tr('Only what you see here goes in the image. Nothing else.')
          : tr('Only what you see here goes in the image.') + (useTip('card-save') ? ' ' + tr('On iPhone, you can also press and hold it to save.') : '');
      }, 'image/png');
    });
    openSheet('cardSheet');
  }

  function shareOrSaveCard() {
    var habit = findHabit(cardHabitId);
    if (!habit || !cardBlob) return;
    var link = $('cardDownloadLink');
    if (NATIVE) {
      NATIVE.share($('cardPreview').querySelector('img').src, link.download).then(function (done) { if (done) closeSheet('cardSheet'); });
      return;
    }
    if ($('cardShareBtn').dataset.mode === 'share') {
      var file = new File([cardBlob], link.download, { type: 'image/png' });
      navigator.share({ files: [file], title: tr('{name} streak', { name: habit.name }) }).then(function () {
        closeSheet('cardSheet');
      }).catch(function () {});
    } else {
      link.click();
    }
  }

  // ---------- settings (overview) ----------

  function renderOverview() {
    $('backupMeta').textContent = backupAgeLabel();
    renderFaceIdRow();
    renderWidgetNames();
    renderArchived();
    $('activitiesCount').textContent = activeActivities().length;
    $('aboutVersion').textContent = tr('Version {n}', { n: NATIVE ? NATIVE.version : APP_VERSION });
  }

  function renderArchived() {
    var archived = data.habits.filter(function (h) { return h.archived; });
    $('archivedCount').textContent = archived.length;
    $('archivedBtn').classList.toggle('hidden', !archived.length);
    var host = $('archivedList');
    host.innerHTML = '';
    archived.forEach(function (habit) {
      var row = el('div', 'archived-row');
      if (habit.emoji) row.appendChild(makeIconEl(habit.emoji, 'habit-emoji'));
      row.appendChild(el('span', 'habit-name-text', habit.name));
      var restoreBtn = el('button', 'btn btn-sm', tr('Restore'));
      restoreBtn.setAttribute('aria-label', tr('Restore {name}', { name: habit.name }));
      restoreBtn.addEventListener('click', function () {
        habit.archived = false;
        resyncMilestonesHit(habit);
        saveData();
        renderArchived();
        if (archived.length === 1) closeSheet('archivedSheet');
        showToast(tr('Restored: {name}', { name: habit.name }));
      });
      row.appendChild(restoreBtn);
      host.appendChild(row);
    });
  }

  // ---------- habit sheet (add/edit) ----------

  function openHabitSheet(habitId) {
    state.editingHabitId = habitId || null;
    var habit = habitId ? findHabit(habitId) : null;
    $('habitSheetTitle').textContent = habit ? tr('Edit habit') : tr('Add a habit');
    $('habitNameInput').value = habit ? habit.name : '';
    $('habitWhyInput').value = habit ? (habit.why || '') : '';
    $('habitSheetError').textContent = '';
    state.selectedEmoji = habit ? (habit.emoji || '') : '';
    renderEmojiGrid();
    var sinceField = $('habitSinceField');
    sinceField.classList.toggle('hidden', !!habit);
    if (!habit) {
      var now = new Date();
      $('habitSinceDate').value = dateInputValue(now);
      $('habitSinceDate').max = dateInputValue(now);
      $('habitSinceTime').value = timeInputValue(now);
    }
    showTip($('whyTip'), 'habit-why');
    if (!habit) showTip($('sinceTip'), 'habit-since');
    openSheet('habitSheet');
    setTimeout(function () { $('habitNameInput').focus(); }, 380);
  }

  function renderEmojiGrid() {
    var grid = $('emojiGrid');
    grid.innerHTML = '';
    ICON_OPTIONS.forEach(function (em) {
      var opt = el('button', 'icon-opt');
      opt.type = 'button';
      if (!em) {
        opt.classList.add('icon-opt-blank');
        opt.textContent = tr('none');
        opt.setAttribute('aria-label', tr('No mark'));
      } else {
        opt.innerHTML = iconMarkup(em) || '';
        opt.setAttribute('aria-label', em);
      }
      if (em === state.selectedEmoji) opt.classList.add('selected');
      opt.addEventListener('click', function () {
        state.selectedEmoji = em;
        renderEmojiGrid();
      });
      grid.appendChild(opt);
    });
  }

  function saveHabitSheet() {
    var name = $('habitNameInput').value.trim();
    var why = $('habitWhyInput').value.trim();
    var errEl = $('habitSheetError');
    if (!name) {
      errEl.textContent = tr('Give it a name, even a short one.');
      $('habitNameInput').focus();
      return;
    }
    if (state.editingHabitId) {
      var habit = findHabit(state.editingHabitId);
      habit.name = name;
      habit.emoji = state.selectedEmoji;
      habit.why = why;
      saveData();
      closeSheet('habitSheet');
      if (state.screen === 'detail') renderDetail(habit.id);
      else renderHome();
      showToast(tr('Saved.'));
    } else {
      var since = parseDateTimeInputs($('habitSinceDate').value, $('habitSinceTime').value);
      if (isNaN(since)) since = Date.now();
      if (since > Date.now() + MINUTE) {
        errEl.textContent = tr("That start is in the future. Pick a time up to now.");
        return;
      }
      since = Math.min(since, Date.now());
      var newHabit = {
        id: uid(),
        name: name,
        emoji: state.selectedEmoji,
        why: why,
        createdAt: since,
        lastRelapseAt: null,
        relapses: [],
        urges: [],
        archived: false,
        milestonesHit: [],
        customMilestones: []
      };
      resyncMilestonesHit(newHabit);
      data.habits.push(newHabit);
      data.onboarded = true;
      saveData();
      closeSheet('habitSheet');
      goToScreen('home');
      showToast(tr('Added. The count is running.'));
    }
  }

  // ---------- relapse / streak actions ----------

  // Marks milestones already passed by the current streak as "hit" without
  // celebrating them, so a fresh or backdated streak doesn't flood past
  // milestones, but future ones (e.g. re-reaching 1 week after a relapse)
  // still trigger a celebration normally.
  function resyncMilestonesHit(habit) {
    var cur = currentStreakMs(habit);
    habit.milestonesHit = habitMilestones(habit).filter(function (m) { return cur >= m.ms; }).map(function (m) { return m.key; });
  }

  function logRelapse(habitId, timestamp) {
    var habit = findHabit(habitId);
    if (!habit) return;
    var ts = typeof timestamp === 'number' ? timestamp : Date.now();
    habit.relapses.push(ts);
    habit.lastRelapseAt = Math.max.apply(null, habit.relapses);
    resyncMilestonesHit(habit);
    saveData();
    // An entry older than the current streak is history only; the count doesn't move.
    var restarted = streakStart(habit) === ts;
    if (state.screen === 'detail') renderDetail(habitId, { reset: restarted });
    else renderHome();
    showToast(restarted ? (Date.now() - ts < MINUTE ? tr('Logged. Counting from now.') : tr('Logged. Counting from {date}.', { date: formatDateShort(ts) })) : tr('Added to your history. Your streak hasn’t changed.'), {
      action: tr('Undo'),
      duration: 6000,
      onAction: function () {
        removeRelapseEntry(habitId, ts, true);
        showToast(restarted ? tr('Undone. The streak is back.') : tr('Undone.'));
      }
    });
  }

  // Moves the clean-since date. Only offered while the current streak counts
  // from it; once a later relapse exists, the calendar handles edits.
  function correctTrackingStart(habitId, timestamp) {
    var habit = findHabit(habitId);
    if (!habit) return;
    habit.createdAt = timestamp;
    resyncMilestonesHit(habit);
    saveData();
    if (state.screen === 'detail') renderDetail(habitId);
    else renderHome();
  }

  function removeRelapseEntry(habitId, timestamp, quiet) {
    var habit = findHabit(habitId);
    if (!habit) return;
    var idx = habit.relapses.indexOf(timestamp);
    if (idx === -1) return;
    habit.relapses.splice(idx, 1);
    habit.lastRelapseAt = habit.relapses.length ? Math.max.apply(null, habit.relapses) : null;
    resyncMilestonesHit(habit);
    saveData();
    if (state.screen === 'detail' && state.currentHabitId === habitId) renderDetail(habitId);
    else if (state.screen === 'home') renderHome();
  }

  // --- log relapse sheet ---

  // From the calendar the day is already chosen, so the sheet only asks for the
  // time. It stays blank for past days: a made-up time would skew Patterns.
  function openRelapseSheet(habitId, day) {
    var habit = findHabit(habitId);
    if (!habit) return;
    state.relapseMode = null;
    $('relapseTitle').textContent = day ? tr('Log a relapse on {date}?', { date: formatDateShort(day.getTime()) }) : tr('Log a relapse');
    $('relapseText').textContent = day
      ? tr('Add the time, as close as you remember.')
      : tr('The count restarts. Your history and best streak stay.');
    $('relapseChoices').classList.toggle('hidden', !!day);
    $('relapseWhenFields').classList.add('hidden');
    $('relapseSaveBtn').classList.add('hidden');
    $('relapseError').textContent = '';
    $('relapseNowBtn').classList.remove('selected');
    $('relapseEarlierBtn').classList.remove('selected');
    var now = new Date();
    $('relapseDate').value = dateInputValue(now);
    $('relapseDate').max = dateInputValue(now);
    $('relapseTime').value = timeInputValue(now);
    if (day) {
      chooseRelapseEarlier();
      $('relapseDate').value = dateInputValue(day);
      if (dateInputValue(day) !== dateInputValue(now)) $('relapseTime').value = '';
    }
    openSheet('relapseSheet');
  }

  function chooseRelapseEarlier() {
    state.relapseMode = 'earlier';
    $('relapseEarlierBtn').classList.add('selected');
    $('relapseNowBtn').classList.remove('selected');
    $('relapseWhenFields').classList.remove('hidden');
    $('relapseSaveBtn').classList.remove('hidden');
  }

  function saveRelapseEarlier() {
    var habit = findHabit(state.currentHabitId);
    if (!habit) return;
    var errEl = $('relapseError');
    var ts = parseDateTimeInputs($('relapseDate').value, $('relapseTime').value);
    if (isNaN(ts) || !$('relapseTime').value) { errEl.textContent = tr('Enter a date and time.'); return; }
    if (ts > Date.now()) { errEl.textContent = tr("That's in the future. Pick a time up to now."); return; }
    closeSheet('relapseSheet');
    logRelapse(habit.id, ts);
  }

  // --- correct start time sheet ---

  function openLastRelapseSheet(habitId) {
    var habit = findHabit(habitId);
    if (!habit) return;
    var base = new Date(streakStart(habit));
    $('lastRelapseDate').value = dateInputValue(base);
    $('lastRelapseTime').value = timeInputValue(base);
    var now = new Date();
    $('lastRelapseDate').max = dateInputValue(now);
    $('lastRelapseError').textContent = '';
    $('lastRelapseText').textContent = tr('This sets the moment you actually stopped, so the count starts from there. Nothing is logged as a relapse.');
    openSheet('lastRelapseSheet');
  }

  function saveLastRelapseSheet() {
    var habit = findHabit(state.currentHabitId);
    if (!habit) return;
    var errEl = $('lastRelapseError');
    var ts = parseDateTimeInputs($('lastRelapseDate').value, $('lastRelapseTime').value);
    if (isNaN(ts)) { errEl.textContent = tr('Enter a date and time.'); return; }
    if (ts > Date.now()) { errEl.textContent = tr("That's in the future. Pick a time up to now."); return; }
    if (habit.lastRelapseAt && ts <= habit.lastRelapseAt) {
      errEl.textContent = tr('That is before your relapse on {date}, so the count would start there instead.', { date: formatDateShort(habit.lastRelapseAt) });
      return;
    }
    correctTrackingStart(habit.id, ts);
    closeSheet('lastRelapseSheet');
    showToast(tr('Start corrected.'));
  }

  // ---------- sheets ----------

  var openSheets = [];

  function openSheet(id) {
    hideToast();
    var node = $(id);
    node.classList.remove('hidden');
    void node.offsetWidth;
    node.classList.add('is-open');
    if (openSheets.indexOf(id) === -1) openSheets.push(id);
  }

  function closeSheet(id) {
    var node = $(id);
    if (node.classList.contains('hidden')) return;
    node.classList.remove('is-open');
    openSheets = openSheets.filter(function (s) { return s !== id; });
    var done = false;
    function finish() {
      if (done) return;
      done = true;
      node.classList.add('hidden');
    }
    node.addEventListener('transitionend', finish, { once: true });
    setTimeout(finish, 450);
  }

  function closeAllSheets() {
    document.querySelectorAll('.sheet-backdrop').forEach(function (n) {
      n.classList.remove('is-open');
      n.classList.add('hidden');
    });
    openSheets = [];
    $('milestoneBackdrop').classList.add('hidden');
    milestoneShowing = false;
    state.confirmCallback = null;
  }

  // Drag a sheet down by its handle or title to dismiss it, as on iOS.
  function wireSheetDrag(backdrop, dismiss) {
    var sheet = backdrop.querySelector('.sheet');
    var startY = 0, dy = 0, lastY = 0, lastT = 0, speed = 0, dragging = false;
    [sheet.querySelector('.sheet-handle'), sheet.querySelector('h2')].forEach(function (grip) {
      grip.classList.add('sheet-grip');
      grip.addEventListener('touchstart', function (e) {
        dragging = true; dy = 0; speed = 0;
        startY = lastY = e.touches[0].clientY; lastT = e.timeStamp;
        sheet.style.transition = 'none';
      }, { passive: true });
      grip.addEventListener('touchmove', function (e) {
        if (!dragging) return;
        e.preventDefault();
        var y = e.touches[0].clientY;
        if (e.timeStamp > lastT) speed = (y - lastY) / (e.timeStamp - lastT);
        lastY = y; lastT = e.timeStamp;
        dy = Math.max(0, y - startY);
        sheet.style.transform = 'translateY(' + dy + 'px)';
      }, { passive: false });
      ['touchend', 'touchcancel'].forEach(function (t) {
        grip.addEventListener(t, function () {
          if (!dragging) return;
          dragging = false;
          void sheet.offsetWidth;
          sheet.style.transition = sheet.style.transform = '';
          if (t === 'touchend' && (dy > 110 || (speed > 0.5 && dy > 24))) dismiss();
        });
      });
    });
  }

  function wireSheetBackdrops() {
    document.querySelectorAll('[data-sheet]').forEach(function (backdrop) {
      var dismiss = function () {
        if (backdrop.id === 'confirmSheet') closeConfirm();
        else closeSheet(backdrop.id);
      };
      backdrop.addEventListener('click', function (e) { if (e.target === backdrop) dismiss(); });
      wireSheetDrag(backdrop, dismiss);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && openSheets.length) {
        var top = openSheets[openSheets.length - 1];
        if (top === 'confirmSheet') closeConfirm(); else closeSheet(top);
      }
    });
  }

  // ---------- confirm sheet ----------

  function openConfirm(title, text, onConfirm, okLabel, okClass) {
    $('confirmTitle').textContent = title;
    $('confirmText').textContent = text;
    var ok = $('confirmOk');
    ok.textContent = okLabel || tr('Confirm');
    ok.className = 'btn ' + (okClass || 'btn-danger');
    state.confirmCallback = onConfirm;
    openSheet('confirmSheet');
  }

  function closeConfirm() {
    closeSheet('confirmSheet');
    state.confirmCallback = null;
  }

  // ---------- trigger flow ----------

  var lastTriggerText = null;
  var triggerOpenedAt = 0;
  var triggerTimerHandle = null;
  var triggerOpening = false;

  // Every "I'm triggered" quietly logs an urge for that habit. Reopening within
  // 15 minutes is the same urge, and closing within 3 seconds was a mis-tap.
  var URGE_MERGE = 15 * MINUTE;
  var URGE_MISTAP = 3000;
  var loggedUrgeAt = null;

  function logUrge(habit) {
    loggedUrgeAt = null;
    if (!habit) return;
    var now = Date.now();
    var last = habit.urges[habit.urges.length - 1];
    if (last && now - last < URGE_MERGE) return;
    habit.urges.push(now);
    loggedUrgeAt = now;
    saveData();
  }

  function dropMistappedUrge(habit, stayed) {
    if (!habit || !loggedUrgeAt || stayed >= URGE_MISTAP) return;
    var idx = habit.urges.indexOf(loggedUrgeAt);
    if (idx !== -1) { habit.urges.splice(idx, 1); saveData(); }
    loggedUrgeAt = null;
  }

  function pickActivity() {
    var pool = activeActivities();
    if (pool.length === 0) return tr(FALLBACK_ACTIVITY);
    if (pool.length === 1) return pool[0];
    var choice;
    do {
      choice = pool[Math.floor(Math.random() * pool.length)];
    } while (choice === lastTriggerText);
    return choice;
  }

  // From Home it asks which habit first, unless there is only one.
  function triggerFromHome() {
    var list = activeHabits();
    if (!list.length) return;
    if (list.length === 1) { setCurrentHabit(list[0].id); openTrigger($('homeTriggerBtn')); return; }
    var host = $('pickList');
    host.innerHTML = '';
    list.forEach(function (habit) {
      var row = el('button', 'pick-row');
      row.type = 'button';
      row.appendChild(makeIconEl(habit.emoji || 'quit', 'habit-emoji'));
      row.appendChild(el('span', 'habit-name-text', habit.name));
      row.addEventListener('click', function () {
        closeSheet('pickSheet');
        setCurrentHabit(habit.id);
        openTrigger($('homeTriggerBtn'));
      });
      host.appendChild(row);
    });
    openSheet('pickSheet');
  }

  function openTrigger(originEl) {
    if (triggerOpening) return;
    state.triggerFrom = state.screen;
    hideToast();
    lastTriggerText = null;
    var text = pickActivity();
    lastTriggerText = text;
    setTriggerIdea(text);
    var habit = findHabit(state.currentHabitId);
    logUrge(habit);
    var why = habit && habit.why ? habit.why : '';
    $('triggerWhy').classList.toggle('hidden', !why);
    $('triggerWhy').textContent = why ? '“' + why + '”' : '';
    triggerOpenedAt = Date.now();
    triggerOpening = true;
    // The page opens from the button outward, like ink let into water.
    inkWipe(true, originEl, function () {
      triggerOpening = false;
      if (!state.unlocked || state.screen !== state.triggerFrom) return;
      clearInterval(triggerTimerHandle);
      paintTriggerTimer();
      triggerTimerHandle = setInterval(paintTriggerTimer, 1000);
      goToScreen('trigger');
      inkStart();
    });
  }

  function paintTriggerTimer() {
    var s = Math.floor((Date.now() - triggerOpenedAt) / 1000);
    var m = Math.floor(s / 60);
    $('triggerTimer').textContent = m + ':' + pad2(s % 60);
  }

  function closeTrigger() {
    if (state.screen !== 'trigger') return;
    clearInterval(triggerTimerHandle);
    stopBreathing();
    var stayed = Date.now() - triggerOpenedAt;
    dropMistappedUrge(findHabit(state.currentHabitId), stayed);
    var dest = state.triggerFrom;
    // ...and draws back into the button it came from.
    inkWipe(false, null, function () {
      goToScreen(dest, null, 'instant');
      if (stayed >= 2 * MINUTE) showToast(tr('You stayed with it for {time}.', { time: formatDuration(stayed) }));
      return dest === 'detail' ? $('triggerBtn') : $('homeTriggerBtn');
    });
  }

  function setTriggerIdea(text) {
    $('triggerText').textContent = text;
    $('triggerText').classList.toggle('is-long', text.length > 44);
  }

  function rerollTrigger() {
    var text = pickActivity();
    lastTriggerText = text;
    $('triggerText').classList.add('is-swapping');
    setTimeout(function () {
      setTriggerIdea(text);
      $('triggerText').classList.remove('is-swapping');
    }, 230);
  }

  // --- the page turning to ink and back ---
  // A flat paper circle that opens from (or closes into) one spot, covering the
  // change of screen underneath it. With Reduce Motion the screens simply swap.

  var inkWipeState = null;

  function cancelInkWipe() {
    if (!inkWipeState) return;
    var st = inkWipeState;
    inkWipeState = null;
    if (st.anim) st.anim.cancel();
    st.node.remove();
  }

  function inkCircle(target) {
    var rect = target ? target.getBoundingClientRect() : null;
    var on = rect && rect.width > 0;
    var x = on ? rect.left + rect.width / 2 : window.innerWidth / 2;
    var y = on ? rect.top + rect.height / 2 : window.innerHeight / 2;
    var dx = Math.max(x, window.innerWidth - x), dy = Math.max(y, window.innerHeight - y);
    var max = Math.sqrt(dx * dx + dy * dy) + 12;
    return {
      shut: 'circle(0px at ' + x.toFixed(1) + 'px ' + y.toFixed(1) + 'px)',
      open: 'circle(' + max.toFixed(1) + 'px at ' + x.toFixed(1) + 'px ' + y.toFixed(1) + 'px)'
    };
  }

  // opening: the ink spreads from originEl, then swap() runs underneath it.
  // closing: swap() runs first and returns the element the ink draws back into.
  function inkWipe(opening, originEl, swap) {
    cancelInkWipe();
    var node = el('div', 'ink-wipe');
    if (reduceMotion() || !node.animate) { swap(); return; }
    var st = inkWipeState = { node: node, anim: null };
    document.body.appendChild(node);
    if (opening) {
      var c = inkCircle(originEl);
      node.style.clipPath = c.shut;
      st.anim = node.animate([{ clipPath: c.shut }, { clipPath: c.open }], { duration: 620, easing: 'cubic-bezier(0.6, 0, 0.3, 1)', fill: 'forwards' });
      st.anim.onfinish = function () {
        if (inkWipeState !== st) return;
        swap();
        requestAnimationFrame(function () { if (inkWipeState === st) cancelInkWipe(); });
      };
    } else {
      var c2 = inkCircle(swap());
      if (inkWipeState !== st) return;
      st.anim = node.animate([{ clipPath: c2.open }, { clipPath: c2.shut }], { duration: 560, easing: 'cubic-bezier(0.5, 0, 0.2, 1)', fill: 'forwards' });
      st.anim.onfinish = function () { if (inkWipeState === st) cancelInkWipe(); };
    }
  }

  // --- the ink ---
  // Mustard ink on the page behind the words: a solid heart you hold, and two washes
  // around it with uneven, slowly shifting edges. It swells as you breathe in and
  // draws back as you breathe out.

  var INK_RGB = '232, 185, 35';
  // r0, r1: radius empty and full, in halves of the button's width. a: opacity.
  var INK_LAYERS = [
    { r0: 0.94, r1: 2.85, a: 0.20, wob: 0.045, seed: 1.0 },
    { r0: 0.93, r1: 2.15, a: 0.34, wob: 0.05, seed: 2.0 },
    { r0: 0.89, r1: 1.42, a: 1, wob: 0.035, seed: 5.0 }
  ];
  var INK_REST = 0.42;   // how full it sits when nobody is holding it
  // [lobes around the edge, strength, drift]
  var INK_HARMONICS = [[1, 0.5, 0.11], [2, 1.0, -0.17], [3, 0.8, 0.23], [4, 0.55, -0.29], [5, 0.45, 0.19], [7, 0.3, -0.37], [9, 0.2, 0.31], [13, 0.1, -0.43]];
  var INK_POINTS = 72;
  var ink = null;

  function inkEdge(theta, t, seed) {
    var n = 0;
    for (var i = 0; i < INK_HARMONICS.length; i++) {
      var h = INK_HARMONICS[i];
      n += h[1] * Math.sin(h[0] * theta + i * 1.9 + seed * 0.55 * (1 + i * 0.3) + t * h[2] * 2.4);
    }
    return n / 1.9;
  }

  function inkBlob(c, cx, cy, radius, wobble, t, seed) {
    var pts = [];
    for (var i = 0; i < INK_POINTS; i++) {
      var th = i / INK_POINTS * Math.PI * 2;
      var r = radius * (1 + wobble * inkEdge(th, t, seed));
      pts.push(cx + Math.cos(th) * r, cy + Math.sin(th) * r);
    }
    var len = pts.length;
    c.beginPath();
    c.moveTo((pts[len - 2] + pts[0]) / 2, (pts[len - 1] + pts[1]) / 2);
    for (var k = 0; k < len; k += 2) {
      var nx = pts[(k + 2) % len], ny = pts[(k + 3) % len];
      c.quadraticCurveTo(pts[k], pts[k + 1], (pts[k] + nx) / 2, (pts[k + 1] + ny) / 2);
    }
    c.closePath();
  }

  function inkStart() {
    inkStop();
    var canvas = $('inkCanvas');
    ink = { canvas: canvas, ctx: canvas.getContext('2d'), t: 0, rest: 0, blend: 0, appear: 0, last: 0, raf: 0, sig: '' };
    inkResize();
    ink.raf = requestAnimationFrame(inkFrame);
  }

  function inkStop() {
    if (!ink) return;
    cancelAnimationFrame(ink.raf);
    ink.ctx.clearRect(0, 0, ink.w, ink.h);
    ink = null;
  }

  function inkResize() {
    if (!ink) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    ink.w = window.innerWidth;
    ink.h = window.innerHeight;
    ink.canvas.width = Math.round(ink.w * dpr);
    ink.canvas.height = Math.round(ink.h * dpr);
    ink.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ink.sig = '';
  }

  function inkFrame(now) {
    if (!ink) return;
    var dt = ink.last ? Math.min(64, now - ink.last) : 16;
    ink.last = now;
    var still = reduceMotion();
    var holding = !!breath && breath.holding;
    var goal = holding ? 1 : 0;
    if (still) {
      ink.blend = goal;
      ink.appear = 1;
    } else {
      ink.blend += (goal - ink.blend) * Math.min(1, dt / 280);
      if (Math.abs(goal - ink.blend) < 0.0005) ink.blend = goal;
      ink.appear = Math.min(1, ink.appear + dt / 1600);
      ink.rest += dt / 1000;
      ink.t += dt / (holding ? 1000 : 2000);
    }
    inkPaint(still);
    ink.raf = requestAnimationFrame(inkFrame);
  }

  function inkPaint(still) {
    var c = ink.ctx, w = ink.w, h = ink.h;
    var ring = $('breathRing').getBoundingClientRect();
    if (!ring.width) return;
    var R = ring.width / 2, cx = ring.left + R, cy = ring.top + R;
    var restLevel = INK_REST + 0.03 * Math.sin(ink.rest * 0.63);   // one slow swell about every ten seconds
    var level = restLevel + (breathLevel() - restLevel) * breathEase(ink.blend);
    var grow = still ? 1 : 1 - Math.pow(1 - ink.appear, 3);    // bleeds in when the screen opens
    var sig = [Math.round(cx), Math.round(cy), level.toFixed(4), ink.t.toFixed(3), grow.toFixed(3), w, h].join(',');
    if (sig === ink.sig) return;
    ink.sig = sig;

    c.clearRect(0, 0, w, h);
    // With Reduce Motion nothing travels: the ink keeps its size and the washes only deepen and fade.
    var spread = still ? INK_REST : level;
    INK_LAYERS.forEach(function (l) {
      var a = l.a === 1 ? 1 : l.a * (still ? 0.4 + 1.2 * level : 1);
      c.fillStyle = 'rgba(' + INK_RGB + ', ' + a.toFixed(3) + ')';
      inkBlob(c, cx, cy, R * (l.r0 + (l.r1 - l.r0) * spread) * (l.a === 1 ? 0.6 + 0.4 * grow : grow), l.wob, ink.t, l.seed);
      c.fill();
    });
  }

  window.addEventListener('resize', inkResize);

  // --- hold-to-breathe: box breathing that only moves while your thumb is on the circle ---
  // 4s in, 4s hold, 4s out, 4s hold, four rounds. Letting go pauses it exactly where it is.

  var BREATH_PHASES = [
    { label: 'Breathe in', from: 0, to: 1 },
    { label: 'Hold', from: 1, to: 1 },
    { label: 'Breathe out', from: 1, to: 0 },
    { label: 'Hold', from: 0, to: 0 }
  ];
  var BREATH_ROUNDS = 4;
  var BREATH_PHASE_MS = 4000;
  var breath = null;

  function startBreathing() {
    stopBreathing();
    breath = { elapsed: 0, holding: false, last: 0, raf: 0, done: false };
    $('breathRing').classList.add('is-started');
  }

  function stopBreathing() {
    if (breath) cancelAnimationFrame(breath.raf);
    breath = null;
    $('breathRing').classList.remove('is-holding', 'is-started');
    $('triggerShell').classList.remove('is-breathing');
    $('breathRounds').classList.remove('is-done');
    $('breathPhase').classList.remove('is-changing');
    $('breathPhase').textContent = tr('Hold to breathe');
    $('breathArc').style.strokeDasharray = '0 2';
    $('breathCount').textContent = '';
  }

  function breathEase(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  // How full the breath is right now: 0 empty, 1 full.
  function breathLevel() {
    if (!breath || breath.done) return 0;
    var phase = BREATH_PHASES[Math.floor(breath.elapsed / BREATH_PHASE_MS) % BREATH_PHASES.length];
    var within = (breath.elapsed % BREATH_PHASE_MS) / BREATH_PHASE_MS;
    return phase.from + (phase.to - phase.from) * breathEase(within);
  }

  function setBreathPhase(text) {
    var node = $('breathPhase');
    if (node.textContent === text) return;
    node.textContent = text;
    node.classList.remove('is-changing');
    void node.offsetWidth;
    node.classList.add('is-changing');
  }

  // Four rounds, four strokes: each is drawn as its round goes by.
  function paintBreathRounds(done) {
    var rounds = $('breathRounds');
    var roundMs = BREATH_PHASES.length * BREATH_PHASE_MS;
    rounds.querySelectorAll('.breath-round').forEach(function (stroke, i) {
      var f = Math.max(0, Math.min(1, (breath.elapsed - i * roundMs) / roundMs));
      stroke.style.strokeDasharray = f.toFixed(4) + ' 2';
      stroke.style.opacity = f > 0 ? 1 : 0;
    });
    rounds.classList.toggle('is-done', !!done);
  }

  function paintBreath() {
    var ring = $('breathRing');
    var total = BREATH_PHASES.length * BREATH_ROUNDS * BREATH_PHASE_MS;
    if (breath.elapsed >= total) {
      breath.done = true;
      breath.holding = false;
      ring.classList.remove('is-holding');
      $('triggerShell').classList.remove('is-breathing');
      $('breathArc').style.strokeDasharray = '0 2';
      paintBreathRounds(true);
      setBreathPhase(tr('Done'));
      $('breathCount').textContent = tr('Four rounds done.');
      return;
    }
    var idx = Math.floor(breath.elapsed / BREATH_PHASE_MS);
    var phase = BREATH_PHASES[idx % BREATH_PHASES.length];
    var within = (breath.elapsed % BREATH_PHASE_MS) / BREATH_PHASE_MS;
    // the ring is traced once per phase, so a hold has something to follow too
    $('breathArc').style.strokeDasharray = within.toFixed(4) + ' 2';
    paintBreathRounds(false);
    if (!breath.holding) {
      setBreathPhase(tr('Hold to go on'));
      return;
    }
    setBreathPhase(tr(phase.label));
    var spoken = tr('Round {a} of {b}', { a: Math.floor(idx / BREATH_PHASES.length) + 1, b: BREATH_ROUNDS });
    if ($('breathCount').textContent !== spoken) $('breathCount').textContent = spoken;
  }

  function breathTick(now) {
    if (!breath || !breath.holding) return;
    // a frame can be stamped a hair before the touch that started it; never run backwards
    breath.elapsed += Math.max(0, Math.min(now - breath.last, 100));
    breath.last = now;
    paintBreath();
    if (breath && breath.holding) breath.raf = requestAnimationFrame(breathTick);
  }

  function wireBreathRing() {
    var ring = $('breathRing');
    ring.addEventListener('pointerdown', function (e) {
      if (!breath || breath.done) startBreathing();
      try { ring.setPointerCapture(e.pointerId); } catch (err) {}
      breath.holding = true;
      breath.last = performance.now();
      ring.classList.add('is-holding');
      $('triggerShell').classList.add('is-breathing');
      paintBreath();
      breath.raf = requestAnimationFrame(breathTick);
    });
    function release() {
      if (!breath || !breath.holding) return;
      breath.holding = false;
      cancelAnimationFrame(breath.raf);
      ring.classList.remove('is-holding');
      $('triggerShell').classList.remove('is-breathing');
      paintBreath();
    }
    ring.addEventListener('pointerup', release);
    ring.addEventListener('pointercancel', release);
    ring.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }

  // ---------- milestones ----------

  function checkMilestones() {
    if (!state.unlocked) return;
    var queued = false;
    data.habits.forEach(function (habit) {
      if (habit.archived) return;
      var cur = currentStreakMs(habit);
      habit.milestonesHit = habit.milestonesHit || [];
      var newlyHit = [];
      habitMilestones(habit).forEach(function (m) {
        if (cur >= m.ms && habit.milestonesHit.indexOf(m.key) === -1) {
          habit.milestonesHit.push(m.key);
          newlyHit.push(m);
        }
      });
      if (newlyHit.length) {
        // Several crossed while the app was closed: acknowledge only the largest.
        var top = newlyHit[newlyHit.length - 1];
        state.milestoneQueue.push({ habitName: habit.name, title: top.custom ? top.title : tr(top.title), when: streakStart(habit) + top.ms });
        queued = true;
      }
    });
    if (queued) {
      saveData();
      maybeShowMilestone();
    }
  }

  var milestoneShowing = false;

  function maybeShowMilestone() {
    if (milestoneShowing || state.milestoneQueue.length === 0) return;
    if (state.screen === 'lock' || state.screen === 'setup') return;
    milestoneShowing = true;
    var next = state.milestoneQueue.shift();
    $('milestoneHabitName').textContent = next.habitName;
    $('milestoneTitle').textContent = next.title;
    $('milestoneSub').textContent = tr('Reached {date}. Entered in your ledger.', { date: formatDateTime(next.when) }).replace('..', '.');
    var node = $('milestoneBackdrop');
    node.classList.remove('is-closing');
    node.classList.remove('hidden');
    // keep the detail figures fresh behind it
    if (state.screen === 'detail' && detailRefs) renderMilestoneList(findHabit(detailRefs.habitId));
  }

  function closeMilestone() {
    var node = $('milestoneBackdrop');
    node.classList.add('is-closing');
    setTimeout(function () {
      node.classList.add('hidden');
      node.classList.remove('is-closing');
      milestoneShowing = false;
      if (state.milestoneQueue.length) setTimeout(maybeShowMilestone, 250);
    }, 220);
  }

  // ---------- activities sheet ----------

  function openActivities() {
    renderActivityList();
    openSheet('activitiesSheet');
  }

  function renderActivityList() {
    var host = $('activityListEl');
    host.innerHTML = '';
    var defaults = DEFAULT_ACTIVITIES.filter(function (a) { return data.removedDefaults.indexOf(a) === -1; });
    defaults.forEach(function (a) {
      var row = el('div', 'activity-row');
      row.appendChild(el('span', '', tr(a)));
      var rm = el('button', 'activity-remove', tr('Remove'));
      rm.addEventListener('click', function () {
        data.removedDefaults.push(a);
        saveData();
        renderActivityList();
      });
      row.appendChild(rm);
      host.appendChild(row);
    });
    data.customActivities.forEach(function (a, idx) {
      var row = el('div', 'activity-row');
      var label = el('span', '', a);
      label.appendChild(el('span', 'is-custom', tr('yours')));
      row.appendChild(label);
      var rm = el('button', 'activity-remove', tr('Remove'));
      rm.addEventListener('click', function () {
        data.customActivities.splice(idx, 1);
        saveData();
        renderActivityList();
      });
      row.appendChild(rm);
      host.appendChild(row);
    });
    if (!defaults.length && !data.customActivities.length) {
      host.appendChild(el('p', 'empty-note', tr('The list is empty, so "I’m triggered" will fall back to a breathing prompt. Add at least one idea.')));
    }
  }

  function addCustomActivity() {
    var input = $('newActivityInput');
    var val = input.value.trim();
    if (!val) return;
    data.customActivities.push(val);
    saveData();
    input.value = '';
    renderActivityList();
    var list = $('activityListEl');
    list.scrollTop = list.scrollHeight;
  }

  // ---------- backup reminder ----------
  // Remembers when a backup was last copied out. After a month without one, the
  // app offers it once, then again a week later if it still hasn't happened.

  var BACKUP_KEY = 'ledger.backup';
  var BACKUP_EVERY = 30 * 86400000;
  var BACKUP_RENUDGE = 7 * 86400000;

  function backupInfo() {
    try { return JSON.parse(localStorage.getItem(BACKUP_KEY)) || {}; } catch (e) { return {}; }
  }

  function saveBackupInfo(info) {
    try { localStorage.setItem(BACKUP_KEY, JSON.stringify(info)); } catch (e) {}
  }

  function markBackedUp() {
    var info = backupInfo();
    info.last = Date.now();
    saveBackupInfo(info);
  }

  function backupAgeLabel() {
    var last = backupInfo().last;
    if (!last) return tr('Never');
    var days = Math.floor((Date.now() - last) / 86400000);
    return days <= 0 ? tr('Today') : days === 1 ? tr('Yesterday') : tr('{n} days ago', { n: days });
  }

  function maybeNudgeBackup() {
    var habits = activeHabits();
    if (!habits.length) return;
    var info = backupInfo();
    var now = Date.now();
    var since = info.last || Math.min.apply(null, habits.map(function (h) { return h.createdAt; }));
    if (now - since < BACKUP_EVERY) return;
    if (info.nudged && now - info.nudged < BACKUP_RENUDGE) return;
    info.nudged = now;
    saveBackupInfo(info);
    showToast(info.last ? tr('A month since your last backup.') : tr('Your history only lives on this phone.'), { action: tr('Back up'), onAction: openBackupSheet, duration: 6000 });
  }

  // ---------- send feedback ----------
  // An email with only the version and the kind of phone in it. Never a habit.

  var FEEDBACK_TO = 'acecompass.app@gmail.com';

  function sendFeedback() {
    if (!NATIVE) {
      location.href = 'mailto:' + FEEDBACK_TO + '?subject=' + encodeURIComponent(tr('Ex Habit feedback')) + '&body=' + encodeURIComponent('\n\n\nEx Habit website ' + APP_VERSION);
      return;
    }
    NATIVE.feedback(FEEDBACK_TO, tr('Ex Habit feedback')).then(function (opened) {
      if (opened) return;
      showToast(tr('Write to {address}', { address: FEEDBACK_TO }), { action: tr('Copy'), duration: 8000, onAction: function () {
        navigator.clipboard.writeText(FEEDBACK_TO).then(function () { showToast(tr('Address copied.')); }, function () {});
      } });
    });
  }

  // ---------- backup & restore ----------

  function openBackupSheet(restoreOnly) {
    restoreOnly = restoreOnly === true;
    $('backupSheet').classList.toggle('restore-only', restoreOnly);
    $('backupTitle').textContent = restoreOnly ? tr('Restore a backup') : tr('Backup & restore');
    $('backupExportArea').value = JSON.stringify(data, null, 2);
    $('backupImportArea').value = '';
    $('backupImportError').textContent = '';
    openSheet('backupSheet');
  }

  function copyBackupText() {
    var textarea = $('backupExportArea');
    function showCopied() {
      markBackedUp();
      $('backupMeta').textContent = backupAgeLabel();
      showToast(tr('Copied. Paste it somewhere private.'));
    }
    function showFailed() { showToast(tr("Couldn't copy automatically. Tap the box and copy by hand.")); }
    function legacy() {
      textarea.select();
      try { document.execCommand('copy') ? showCopied() : showFailed(); } catch (e) { showFailed(); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(textarea.value).then(showCopied, legacy);
    } else {
      legacy();
    }
  }

  function restoreBackup() {
    var errEl = $('backupImportError');
    var raw = $('backupImportArea').value.trim();
    if (!raw) {
      errEl.textContent = tr('Paste your backup text first.');
      return;
    }
    var parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (e) {
      errEl.textContent = tr("That doesn't read as backup text. Check that you copied all of it.");
      return;
    }
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.habits)) {
      errEl.textContent = tr("That doesn't look like an Ex Habit backup.");
      return;
    }
    errEl.textContent = '';
    var count = parsed.habits.length;
    var fresh = $('backupSheet').classList.contains('restore-only');
    openConfirm(
      fresh ? tr('Restore this backup?') : tr('Replace everything with this backup?'),
      tr(!fresh ? 'Everything on this device is replaced by the {habits} in the backup, including its PIN. There is no undo.'
        : typeof parsed.pinHash === 'string' ? 'You get back {habits} and the PIN saved in it, which replaces the one you just made.'
        : 'You get back {habits}. The PIN you just made stays.', { habits: plural(count, 'habit') }),
      function () {
        var restored = normalizeData(parsed);
        // Keep whichever PIN protects this device if the backup has none.
        if (!restored.pinHash) restored.pinHash = data.pinHash;
        restored.pinFails = 0;
        restored.pinLockedUntil = 0;
        data = restored;
        // Don't celebrate a backlog of milestones the moment the backup lands.
        data.habits.forEach(resyncMilestonesHit);
        saveData();
        markBackedUp(); // the text they just pasted is a backup
        closeConfirm();
        closeSheet('backupSheet');
        location.reload();
      },
      tr('Restore')
    );
  }

  // ---------- toast ----------

  var toastTimer = null;

  function showToast(text, opts) {
    opts = opts || {};
    var toast = $('toast');
    var action = $('toastAction');
    $('toastText').textContent = text;
    action.textContent = opts.action || '';
    action.classList.toggle('hidden', !opts.action);
    action.onclick = opts.onAction ? function () { hideToast(); opts.onAction(); } : null;
    toast.classList.toggle('above-tabs', state.screen === 'home' || state.screen === 'overview');
    toast.classList.toggle('above-bar', state.screen === 'detail');
    toast.classList.toggle('above-action', state.screen === 'home' && !$('homeAction').classList.contains('hidden'));
    toast.classList.remove('hidden');
    void toast.offsetWidth;
    toast.classList.add('is-open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, opts.duration || (opts.action ? 5000 : 2400));
  }

  function hideToast() {
    var toast = $('toast');
    toast.classList.remove('is-open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.add('hidden'); }, 300);
  }

  // ---------- appearance ----------
  // The app's own light/dark choice, or 'auto' to follow the phone. The inline
  // script in index.html applies it before first paint; this keeps it in step after.

  var THEME_KEY = 'ledger.theme';
  var THEME_COLORS = { light: '#F7F4EC', dark: '#161513' };
  var TAB_COLORS = { light: '#F1EDE1', dark: '#12110F' };   // --ground, behind Home, Settings, a habit and the PIN screens
  var darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function themePref() {
    var pref = null;
    try { pref = localStorage.getItem(THEME_KEY); } catch (e) {}
    return pref === 'light' || pref === 'dark' ? pref : 'auto';
  }

  function setThemeColor(color) {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', color);
  }

  function applyTheme() {
    var pref = themePref();
    var dark = pref === 'dark' || (pref === 'auto' && !!darkQuery && darkQuery.matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    var onTab = ['home', 'overview', 'detail', 'lock', 'setup', 'onboard'].indexOf(state.screen) !== -1;
    setThemeColor((onTab ? TAB_COLORS : THEME_COLORS)[dark ? 'dark' : 'light']);
  }

  function setThemePref(pref) {
    try {
      if (pref === 'auto') localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, pref);
    } catch (e) {}
    applyTheme();
    paintThemeControl();
  }

  if (darkQuery) {
    if (darkQuery.addEventListener) darkQuery.addEventListener('change', applyTheme);
    else if (darkQuery.addListener) darkQuery.addListener(applyTheme);
  }

  function paintThemeControl() { paintChoice('themePick', themePref()); }

  // The one selected in a row of choices, like Auto / Light / Dark.
  function paintChoice(id, chosen) {
    $(id).querySelectorAll('.theme-opt').forEach(function (opt) {
      var on = opt.dataset.value === chosen;
      opt.classList.toggle('is-active', on);
      opt.setAttribute('aria-checked', on ? 'true' : 'false');
    });
  }

  function wireChoice(id, choose) {
    $(id).querySelectorAll('.theme-opt').forEach(function (opt) {
      opt.addEventListener('click', function () { choose(opt.dataset.value); });
    });
  }

  // ---------- language ----------

  var PRIVACY_PAGE = 'https://carloshalabe3-glitch.github.io/quit-it/';

  function applyLanguage() {
    LANG.paint();
    $('privacyLink').href = PRIVACY_PAGE + (LANG.current() === 'es' ? 'privacy-es.html' : 'privacy.html');
    document.querySelectorAll('.cal-weekdays span').forEach(function (day, i) { day.textContent = tr(WEEKDAYS[i]).charAt(0); });
    paintChoice('langPick', LANG.pref());
  }

  function setLanguage(pref) {
    LANG.setPref(pref);
    applyLanguage();
    stopBreathing();
    renderOverview();
  }

  // ---------- live tick ----------

  function tick() {
    if (!state.unlocked) return;

    if (state.screen === 'home') {
      Object.keys(homeRefs).forEach(function (id) {
        var habit = findHabit(id);
        if (!habit) return;
        paintHomeCard(habit, homeRefs[id]);
        paintHomeProgress(habit, homeRefs[id]);
      });
    } else if (state.screen === 'detail' && detailRefs) {
      var h = findHabit(detailRefs.habitId);
      if (h) {
        paintDetailFigures(h, true);
        paintProgress(h, detailRefs.fill, detailRefs.nextLabel);
      }
    }

    checkMilestones();
  }

  setInterval(tick, 15000);

  // The clean-time ledger on a habit's page is kept to the second.
  setInterval(function () {
    if (!state.unlocked || state.screen !== 'detail' || !detailRefs) return;
    var h = findHabit(detailRefs.habitId);
    if (h) paintClock(h, true);
  }, 1000);

  // ---------- wiring ----------

  // Keys answer the moment they're touched, like the iPhone's own passcode screen: waiting
  // for the click loses digits when you type fast. preventDefault stops the click that would
  // follow; a mouse or VoiceOver still sends one.
  function wireKey(btn, press) {
    function up() { btn.classList.remove('is-down'); }
    btn.addEventListener('touchstart', function (e) {
      e.preventDefault();
      btn.classList.add('is-down');
      if (NATIVE) NATIVE.haptic('key');
      press();
    }, { passive: false });
    btn.addEventListener('touchend', up);
    btn.addEventListener('touchcancel', up);
    btn.addEventListener('click', press);
  }

  function wirePad(kind) {
    var pad = document.querySelector('.pin-pad[data-pad="' + kind + '"]');

    pad.querySelectorAll('.pin-key[data-digit]').forEach(function (btn) {
      wireKey(btn, function () { handlePinDigit(kind, btn.getAttribute('data-digit')); });
    });
    wireKey(pad.querySelector('.pin-key[data-action="back"]'), function () { handlePinBack(kind); });
  }

  function wire() {
    applyLanguage();
    wireChoice('langPick', setLanguage);
    wireChoice('themePick', setThemePref);
    paintThemeControl();
    // iOS Safari only shows :active press states when a touch listener exists.
    document.addEventListener('touchstart', function () {}, { passive: true });
    applyTextSize();
    document.addEventListener('visibilitychange', function () { if (!document.hidden) applyTextSize(); });
    wireEdgeSwipe($('detailScreen'));
    wirePad('lock');
    wirePad('setup');
    wirePad('changePin');

    $('changePinBtn').addEventListener('click', openChangePinSheet);
    $('archivedBtn').addEventListener('click', function () { openSheet('archivedSheet'); });
    $('archivedDoneBtn').addEventListener('click', function () { closeSheet('archivedSheet'); });
    $('faceIdBtn').addEventListener('click', toggleFaceId);
    $('widgetNamesBtn').addEventListener('click', toggleWidgetNames);
    $('faceIdKey').addEventListener('click', tryFaceId);
    $('changePinCancel').addEventListener('click', function () { closeSheet('changePinSheet'); });
    $('settingsLockBtn').addEventListener('click', relock);

    $('forgotPinBtn').addEventListener('click', function () {
      openConfirm(
        tr('Reset the app?'),
        tr("There is no way to recover a PIN. Resetting wipes every habit, streak, and entry on this device so you can start over. If you have a backup, you can restore it afterwards."),
        function () {
          localStorage.removeItem(STORAGE_KEY);
          localStorage.removeItem(WIDGET_NAMES_KEY);
          data = freshData();
          closeConfirm();
          initLockFlow();
        },
        tr('Wipe and reset')
      );
    });

    // onboarding
    $('onboardAddBtn').addEventListener('click', function () { openHabitSheet(null); });
    $('onboardRestoreBtn').addEventListener('click', function () { openBackupSheet(true); });

    // home
    $('addHabitBtn').addEventListener('click', function () { openHabitSheet(null); });
    $('emptyAddBtn').addEventListener('click', function () { openHabitSheet(null); });
    $('homeTriggerBtn').addEventListener('click', triggerFromHome);
    $('pickCancel').addEventListener('click', function () { closeSheet('pickSheet'); });
    document.querySelectorAll('.tab-item').forEach(function (t) {
      t.addEventListener('click', function () {
        if (state.screen === t.dataset.tabScreen) window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' });
        else goToScreen(t.dataset.tabScreen);
      });
    });
    $('lockNowBtn').addEventListener('click', relock);

    // detail
    $('detailBackBtn').addEventListener('click', function () { goToScreen(backTarget()); });
    $('detailMoreBtn').addEventListener('click', openDetailMenu);
    $('logRelapseBtn').addEventListener('click', function () { openRelapseSheet(state.currentHabitId); });
    $('relapseNowBtn').addEventListener('click', function () {
      closeSheet('relapseSheet');
      logRelapse(state.currentHabitId);
    });
    $('relapseEarlierBtn').addEventListener('click', chooseRelapseEarlier);
    $('relapseSaveBtn').addEventListener('click', saveRelapseEarlier);
    $('relapseCancel').addEventListener('click', function () { closeSheet('relapseSheet'); });
    document.querySelectorAll('#detailTabs .segment').forEach(function (t) {
      t.addEventListener('click', function () {
        if (state.detailTab !== t.dataset.tab) showDetailTab(t.dataset.tab);
      });
    });
    $('calPrevBtn').addEventListener('click', function () {
      state.calendarOffset -= 1;
      renderCalendar(findHabit(state.currentHabitId));
    });
    $('calNextBtn').addEventListener('click', function () {
      state.calendarOffset += 1;
      renderCalendar(findHabit(state.currentHabitId));
    });
    $('calGrid').addEventListener('click', function (e) {
      var cell = e.target.closest('.cal-cell.is-editable');
      if (!cell) return;
      var habit = findHabit(state.currentHabitId);
      if (!habit) return;
      var y = Number(cell.dataset.y), m = Number(cell.dataset.m), d = Number(cell.dataset.d);
      var onDay = habit.relapses.filter(function (ts) {
        var dt = new Date(ts);
        return dt.getFullYear() === y && dt.getMonth() === m && dt.getDate() === d;
      });
      if (onDay.length === 0) {
        openRelapseSheet(habit.id, new Date(y, m, d));
      } else {
        var target = onDay[onDay.length - 1];
        openConfirm(tr('Remove this relapse?'), tr('It comes off the history. If it was the most recent one, your current streak will be recalculated from the entry before it.'), function () {
          removeRelapseEntry(habit.id, target);
          closeConfirm();
          showToast(tr('Entry removed.'));
        });
      }
    });
    $('saveStreakCardBtn').addEventListener('click', function () { openStreakCard(state.currentHabitId); });
    $('cardShareBtn').addEventListener('click', shareOrSaveCard);
    $('cardCloseBtn').addEventListener('click', function () { closeSheet('cardSheet'); });
    $('addMilestoneBtn').addEventListener('click', function () { addCustomMilestone(state.currentHabitId); });
    $('newMilestoneLabelInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') addCustomMilestone(state.currentHabitId); });
    $('lastRelapseCancel').addEventListener('click', function () { closeSheet('lastRelapseSheet'); });
    $('lastRelapseSave').addEventListener('click', saveLastRelapseSheet);
    $('triggerBtn').addEventListener('click', function () { openTrigger($('triggerBtn')); });
    // settings
    $('activitiesBtn').addEventListener('click', openActivities);
    $('backupBtn').addEventListener('click', openBackupSheet);
    $('feedbackBtn').addEventListener('click', sendFeedback);
    $('backupCloseBtn').addEventListener('click', function () { closeSheet('backupSheet'); });
    $('backupCopyBtn').addEventListener('click', copyBackupText);
    // Copying the text by hand counts as a backup too.
    $('backupExportArea').addEventListener('copy', function () { markBackedUp(); $('backupMeta').textContent = backupAgeLabel(); });
    $('backupRestoreBtn').addEventListener('click', restoreBackup);

    // habit sheet
    $('habitSheetCancel').addEventListener('click', function () { closeSheet('habitSheet'); });
    $('habitSheetSave').addEventListener('click', saveHabitSheet);
    $('habitNameInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') saveHabitSheet(); });

    // confirm sheet
    $('confirmCancel').addEventListener('click', closeConfirm);
    $('confirmOk').addEventListener('click', function () {
      if (state.confirmCallback) state.confirmCallback();
    });

    // trigger
    $('triggerRerollBtn').addEventListener('click', rerollTrigger);
    wireBreathRing();
    $('triggerOkayBtn').addEventListener('click', closeTrigger);
    $('triggerCloseBtn').addEventListener('click', closeTrigger);

    // milestone
    $('milestoneOkBtn').addEventListener('click', closeMilestone);

    // activities
    $('activitiesDoneBtn').addEventListener('click', function () {
      closeSheet('activitiesSheet');
      if (state.screen === 'overview') renderOverview();
    });
    $('addActivityBtn').addEventListener('click', addCustomActivity);
    $('newActivityInput').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') addCustomActivity();
    });

    wireSheetBackdrops();

    trackKeyboard();

    // physical keyboard support for pin entry (desktop convenience)
    document.addEventListener('keydown', function (e) {
      var kind = null;
      if (state.screen === 'lock') kind = 'lock';
      else if (state.screen === 'setup') kind = 'setup';
      else if (openSheets.indexOf('changePinSheet') !== -1) kind = 'changePin';
      if (!kind) return;
      if (/^[0-9]$/.test(e.key)) handlePinDigit(kind, e.key);
      else if (e.key === 'Backspace') handlePinBack(kind);
    });
  }

  wire();
  initLockFlow();

  if ('serviceWorker' in navigator) {
    // When a new version takes over, reload once so it's used right away
    // instead of only after the app is closed and reopened again.
    var hadController = !!navigator.serviceWorker.controller;
    var reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController || reloading) return;
      reloading = true;
      location.reload();
    });
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
        if (!reg || !reg.update) return;
        reg.update();
        // Home-screen apps often resume instead of relaunching, so check then too.
        document.addEventListener('visibilitychange', function () {
          if (!document.hidden) reg.update();
        });
      }).catch(function () {});
    });
  }
})();

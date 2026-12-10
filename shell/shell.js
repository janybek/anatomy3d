/* IHSM Тренажёр — общая оболочка сайтов (классический скрипт, подключается в <head> до модулей сайта).
   Исходник: D:\MedLessons\shell\shell.js; в сайты копирует shell/sync.py.
   Атрибуты тега <script>: data-site — slug сайта (ihsm, anatomy3d, microlab, medbio, physiology, biochem);
   data-lang-key — ключ localStorage, из которого сайт читает язык; data-no-chrome — не строить шапку (тесты);
   data-compact — компактная шапка (анатомия). */
(function () {
  'use strict';
  var script = document.currentScript;
  var SITE = (script && script.dataset.site) || 'ihsm';
  var LANG_KEY = script && script.dataset.langKey;
  var BASE = script ? script.src.replace(/shell\.js(\?.*)?$/, '') : 'shell/';
  var D = window.IHSM_DATA || { SUBJECTS: [], TRAINERS: [], NEWS: [] };
  var PORTS = { ihsm: 8769 };
  D.SUBJECTS.forEach(function (s) { PORTS[s.slug] = s.port; });
  var LOCAL_PORTS = Object.keys(PORTS).map(function (k) { return String(PORTS[k]); });

  /* ---------- Язык: ?lang= из адреса переносится в ключ сайта ---------- */
  var urlLang = new URLSearchParams(location.search).get('lang');
  if ((urlLang === 'ru' || urlLang === 'en') && LANG_KEY) {
    try {
      localStorage.setItem(LANG_KEY, urlLang);
      // язык запомнен — убираем ?lang= из адреса, иначе он перебьёт выбор ученика после перезагрузки
      var qs = new URLSearchParams(location.search); qs.delete('lang');
      var rest = qs.toString();
      history.replaceState(history.state, '', location.pathname + (rest ? '?' + rest : '') + location.hash);
    } catch (e) { /* приватный режим: язык остаётся в адресе */ }
  }
  function lang() { return document.documentElement.lang === 'en' ? 'en' : 'ru'; }

  var STR = {
    ru: { home: 'Главная', schedule: 'Расписание', teachers: 'Преподаватели', results: 'Результаты', login: 'Войти',
      soon: 'скоро', subject: 'Предмет', search: 'Поиск', searchPh: 'Найти тренажёр: ЭКГ, Грам…', nothing: 'Ничего не найдено',
      brand: 'IHSM Тренажёр', back: 'На главную', about: 'Об источниках', subjects: 'Предметы', close: 'Закрыть',
      credits: 'Оформление IHSM Тренажёр: шрифты <b>Manrope</b> и <b>Lora</b> — SIL Open Font License; цветные иконки <b>Fluent Emoji</b> © Microsoft — лицензия MIT; контурные иконки <b>Lucide</b> — лицензия ISC. Тексты лицензий — в папке <code>shell/LICENSES</code>.' },
    en: { home: 'Home', schedule: 'Schedule', teachers: 'Teachers', results: 'Results', login: 'Sign in',
      soon: 'soon', subject: 'Subject', search: 'Search', searchPh: 'Find a trainer: ECG, Gram…', nothing: 'Nothing found',
      brand: 'IHSM Trainer', back: 'Home', about: 'Sources', subjects: 'Subjects', close: 'Close',
      credits: 'IHSM Trainer design: <b>Manrope</b> and <b>Lora</b> fonts — SIL Open Font License; colour icons <b>Fluent Emoji</b> © Microsoft — MIT licence; outline icons <b>Lucide</b> — ISC licence. Licence texts are in the <code>shell/LICENSES</code> folder.' },
  };
  function t(key) { return STR[lang()][key] || STR.ru[key] || key; }

  /* ---------- Ссылки между сайтами ---------- */
  function siteUrl(slug, path, lng) {
    var u = LOCAL_PORTS.indexOf(location.port) >= 0 && PORTS[slug]
      ? location.protocol + '//' + location.hostname + ':' + PORTS[slug] + '/'
      : '../' + slug + '/';
    if (lng) u += '?lang=' + lng;
    if (path) u += '#' + path;
    return u;
  }

  /* ---------- Тренажёр по адресу ---------- */
  function findTrainer(slug, hashPath) {
    var list = D.TRAINERS.filter(function (x) { return x.subject === slug; });
    if (!hashPath) return list[0] || null;
    for (var i = 0; i < list.length; i++) if (list[i].path === hashPath) return list[i];
    for (var j = 0; j < list.length; j++) if (list[j].path.indexOf(hashPath + '/') === 0) return list[j];
    return null;
  }

  /* ---------- История занятий (только в этом браузере) ---------- */
  var KEY = 'ihsm-activity', KEEP_DAYS = 60;
  function dayKey(ms) {
    var d = new Date(ms);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  // только объекты и конечные числа: испорченная память не даёт NaN на странице
  function isObj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  function cleanNums(o) {
    var r = {};
    if (isObj(o)) Object.keys(o).forEach(function (k) { if (typeof o[k] === 'number' && isFinite(o[k])) r[k] = o[k]; });
    return r;
  }
  function cleanDays(o) {
    var r = {};
    if (isObj(o)) Object.keys(o).forEach(function (k) { if (isObj(o[k])) r[k] = cleanNums(o[k]); });
    return r;
  }
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.v === 1) return { v: 1, days: cleanDays(s.days), last: cleanNums(s.last) };
    } catch (e) { /* мусор или нет доступа */ }
    return { v: 1, days: {}, last: {} };
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* нет места/доступа */ } }
  var activity = {
    record: function (id, seconds, now) {
      now = now || Date.now();
      var s = load(), k = dayKey(now);
      var day = s.days[k] || (s.days[k] = {});
      day[id] = (day[id] || 0) + seconds;
      s.last[id] = Math.max(s.last[id] || 0, now);
      var limit = dayKey(now - KEEP_DAYS * 864e5);
      Object.keys(s.days).forEach(function (d) { if (d < limit) delete s.days[d]; });
      save(s);
    },
    touch: function (id, now) { // открыт тренажёр (без времени)
      var s = load(); s.last[id] = now || Date.now(); save(s);
    },
    week: function (now) {
      now = now || Date.now();
      var s = load(), d = new Date(now);
      var mon = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7), 12).getTime();
      var out = [];
      for (var i = 0; i < 7; i++) {
        var k = dayKey(mon + i * 864e5), sum = 0, day = s.days[k] || {};
        Object.keys(day).forEach(function (id) { sum += day[id]; });
        out.push({ day: k, minutes: Math.round(sum / 60) });
      }
      return out;
    },
    recent: function (n) {
      var s = load();
      var total = {};
      Object.keys(s.days).forEach(function (k) { var day = s.days[k]; Object.keys(day).forEach(function (id) { total[id] = (total[id] || 0) + day[id]; }); });
      return Object.keys(s.last).sort(function (a, b) { return s.last[b] - s.last[a]; }).slice(0, n)
        .map(function (id) { return { id: id, at: s.last[id], seconds: total[id] || 0 }; });
    },
    openedCount: function () { return Object.keys(load().last).length; },
  };

  function currentTrainer() {
    var h = location.hash.slice(1);
    try { h = decodeURIComponent(h); } catch (e) { /* битый адрес вроде #% — берём как есть */ }
    return findTrainer(SITE, h);
  }
  function _tick(seconds) {
    if (document.visibilityState !== 'visible') return;
    var tr = currentTrainer();
    if (tr) activity.record(tr.id, seconds);
  }

  function subject(slug) { return D.SUBJECTS.filter(function (s) { return s.slug === slug; })[0] || null; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- Поиск тренажёра ---------- */
  function norm(s) { return String(s).toLowerCase().replace(/ё/g, 'е'); }
  function searchTrainers(q, limit) {
    var words = norm(q).split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    var scored = [];
    D.TRAINERS.forEach(function (tr) {
      var s = subject(tr.subject) || {};
      var name = norm(tr.ru + ' ' + tr.en);
      var hay = norm([tr.ru, tr.en, tr.secRu, tr.secEn, tr.kw, s.la, s.ru, s.en].join(' '));
      if (!words.every(function (w) { return hay.indexOf(w) >= 0; })) return;
      var score = words.reduce(function (a, w) { return a + (name.indexOf(w) === 0 ? 3 : name.indexOf(w) >= 0 ? 2 : 0); }, 0);
      scored.push({ tr: tr, score: score });
    });
    scored.sort(function (a, b) { return b.score - a.score; });
    return scored.slice(0, limit || 8).map(function (x) { return x.tr; });
  }
  function trainerUrl(tr) { return siteUrl(tr.subject, tr.path, lang()); }
  /** Выпадающий список результатов под полем ввода. */
  function mountSearch(input) {
    var box = document.createElement('div');
    box.className = 'ih-results'; box.hidden = true; box.setAttribute('role', 'listbox');
    input.parentNode.classList.add('ih-search-wrap');
    input.parentNode.appendChild(box);
    input.setAttribute('autocomplete', 'off');
    function render() {
      var q = input.value.trim();
      if (!q) { box.hidden = true; box.innerHTML = ''; return; }
      var list = searchTrainers(q, 8), en = lang() === 'en';
      box.innerHTML = list.length ? list.map(function (tr) {
        var s = subject(tr.subject);
        return '<a href="' + esc(trainerUrl(tr)) + '" role="option"><img src="' + BASE + 'icons/fx/fx_' + s.fx + '.svg" alt="">' +
          '<span><b>' + esc(en ? tr.en : tr.ru) + '</b><small>' + esc(en ? tr.secEn : tr.secRu) + ' · <i class="ih-la">' + esc(s.la) + '</i></small></span></a>';
      }).join('') : '<p class="ih-none">' + esc(t('nothing')) + '</p>';
      box.hidden = false;
    }
    input.addEventListener('input', render);
    input.addEventListener('focus', render);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { var a = box.querySelector('a'); if (a) location.href = a.href; }
      if (e.key === 'Escape') { input.value = ''; render(); input.blur(); }
    });
    document.addEventListener('click', function (e) { if (!input.parentNode.contains(e.target)) box.hidden = true; });
    return { render: render };
  }

  /* ---------- Шапка сайта предмета ---------- */
  // Цветные иконки разделов (Fluent Emoji): ключ — data-page / data-mode вкладки.
  var SECTION_ICONS = {
    anatomy3d: { atlas: 'bone', quiz: 'books' },
    microlab: { lab: 'tube', cat: 'bubbles', media: 'petri', pcr: 'dna', elisa: 'blood', quiz: 'micro' },
    medbio: { cell: 'micro', division: 'seed', genetics: 'dna', parasites: 'bug', onto: 'baby' },
    physiology: { heart: 'heart', excit: 'volt', neuro: 'brain', resp: 'lungs', blood: 'blood', circ: 'stopwatch' },
    biochem: { enzymes: 'gear', carbs: 'fire', energy: 'volt', proteins: 'dna', lab: 'tube' },
  };
  function fxUrl(n) { return BASE + 'icons/fx/fx_' + n + '.svg'; }
  function luSpan(n) { return '<span class="ih-lu" style="--i:url(' + BASE + 'icons/lu/lu_' + n + '.svg)" aria-hidden="true"></span>'; }
  function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  function mountChrome() {
    var subj = subject(SITE), header = document.querySelector('header.top');
    if (!subj || !header) return;
    var compact = script.hasAttribute('data-compact');
    var body = document.body;
    body.classList.add('ih-site', 'ih-site-' + SITE);
    if (compact) body.classList.add('ih-compact');
    document.documentElement.style.setProperty('--ih-accent', subj.color);
    document.documentElement.style.setProperty('--ih-accent-soft', subj.soft);

    // Полоса значков слева
    var rail = mk('aside', 'ih-rail');
    rail.setAttribute('aria-label', 'IHSM');
    body.insertBefore(rail, body.firstChild);

    // Название, путь, «назад»
    var brand = mk('div', 'ih-brand');
    brand.innerHTML = '<div class="ih-crumb"><a data-k="home"></a><span aria-hidden="true">›</span><span data-k="subjName"></span></div>' +
      '<div class="ih-title"><a class="ih-back" data-k="back">' + luSpan('chevron-left') + '</a><img class="ih-fx" src="' + fxUrl(subj.fx) + '" alt="">' +
      '<b class="ih-la">' + esc(subj.la) + '</b></div>';
    var sub = header.querySelector('.brand-ru');
    if (sub) { sub.classList.add('ih-sub'); brand.querySelector('.ih-title').appendChild(sub); }
    header.insertBefore(brand, header.firstChild);

    // Справа: поиск, язык, «Об источниках»
    var tools = mk('div', 'ih-tools');
    var sbtn = mk('button', 'ih-search-btn', luSpan('search')); sbtn.type = 'button';
    var swrap = mk('span', 'ih-search-box'), sinput = mk('input');
    sinput.type = 'search'; swrap.appendChild(sinput);
    tools.appendChild(sbtn); tools.appendChild(swrap);
    var langBtn = header.querySelector('[data-lang]');
    if (langBtn) { langBtn.parentElement.classList.add('ih-langs'); tools.appendChild(langBtn.parentElement); }
    var about = document.getElementById('aboutBtn');
    if (about) { about.classList.add('ih-about'); tools.appendChild(about); }
    header.appendChild(tools);
    mountSearch(sinput);

    // «Об источниках»: строка о шрифтах и иконках оболочки (у сайта без такого окна — своё окно и кнопка)
    var credits = mk('p', 'ih-credits');
    var dlg = document.getElementById('aboutDlg') || document.getElementById('about');
    var ownAbout = null;
    if (dlg) {
      var before = dlg.querySelector(':scope > form, :scope > button');
      dlg.insertBefore(credits, before);
    } else {
      dlg = mk('dialog', 'ih-about-dlg');
      dlg.appendChild(credits);
      var close = mk('button', 'ih-close'); close.type = 'button';
      close.addEventListener('click', function () { dlg.close(); });
      dlg.appendChild(close);
      body.appendChild(dlg);
      ownAbout = mk('button', 'ih-about'); ownAbout.type = 'button';
      ownAbout.addEventListener('click', function () { dlg.showModal(); });
      tools.appendChild(ownAbout);
    }
    function closeSearch() { tools.classList.remove('ih-searching'); sinput.value = ''; sinput.dispatchEvent(new Event('input')); }
    sbtn.addEventListener('click', function () {
      if (tools.classList.toggle('ih-searching')) sinput.focus(); else closeSearch();
    });
    sinput.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSearch(); });

    // Иконки на вкладках разделов (через CSS-переменную: подписи вкладок сайты переписывают при смене языка)
    var icons = SECTION_ICONS[SITE] || {};
    header.querySelectorAll('.tab').forEach(function (tab) {
      var key = tab.dataset.page || tab.dataset.mode;
      if (icons[key]) tab.style.setProperty('--ih-tab-icon', 'url("' + fxUrl(icons[key]) + '")');
    });

    // Нижняя панель (телефон)
    var bottom = mk('nav', 'ih-bottom');
    body.appendChild(bottom);

    function relabel() {
      var l = lang(), home = siteUrl('ihsm', '', l);
      rail.innerHTML = '<a class="ih-logo" href="' + esc(home) + '" title="' + esc(t('brand')) + '"><img src="' + fxUrl('grad') + '" alt="' + esc(t('brand')) + '"></a>' +
        '<a href="' + esc(home) + '" title="' + esc(t('home')) + '">' + luSpan('house') + '<span class="ih-tip">' + esc(t('home')) + '</span></a><i class="ih-sep"></i>' +
        D.SUBJECTS.map(function (s) {
          var cur = s.slug === SITE;
          return '<a data-subject="' + s.slug + '" href="' + esc(siteUrl(s.slug, '', l)) + '"' + (cur ? ' aria-current="page"' : '') + ' style="--c:' + s.color + '">' +
            luSpan(s.lu) + '<span class="ih-tip">' + esc(l === 'en' ? s.en : s.ru) + '</span></a>';
        }).join('') + '<i class="ih-sep"></i>' +
        '<span aria-disabled="true">' + luSpan('calendar-days') + '<span class="ih-tip">' + esc(t('schedule') + ' — ' + t('soon')) + '</span></span>' +
        '<span aria-disabled="true">' + luSpan('users') + '<span class="ih-tip">' + esc(t('teachers') + ' — ' + t('soon')) + '</span></span>' +
        '<span class="ih-rail-end" aria-disabled="true">' + luSpan('log-in') + '<span class="ih-tip">' + esc(t('login') + ' — ' + t('soon')) + '</span></span>';
      brand.querySelector('[data-k="home"]').textContent = t('home');
      brand.querySelector('[data-k="home"]').href = home;
      brand.querySelector('[data-k="subjName"]').textContent = l === 'en' ? subj.en : subj.ru;
      var back = brand.querySelector('[data-k="back"]');
      back.href = home; back.setAttribute('aria-label', t('back')); back.title = t('back');
      sbtn.setAttribute('aria-label', t('search')); sbtn.title = t('search');
      sinput.placeholder = t('searchPh'); sinput.setAttribute('aria-label', t('searchPh'));
      credits.innerHTML = t('credits');
      if (ownAbout) { ownAbout.textContent = t('about'); dlg.querySelector('.ih-close').textContent = t('close'); }
      bottom.setAttribute('aria-label', t('brand'));
      bottom.innerHTML = '<a href="' + esc(home) + '">' + luSpan('house') + '<span>' + esc(t('home')) + '</span></a>' +
        (compact ? '' : '<a class="on" href="#" aria-current="page" data-k="top">' + luSpan(subj.lu) + '<span>' + esc(l === 'en' ? subj.en : subj.ru) + '</span></a>') +
        '<span aria-disabled="true">' + luSpan('calendar-days') + '<span>' + esc(t('schedule')) + '</span></span>' +
        '<span aria-disabled="true">' + luSpan('log-in') + '<span>' + esc(t('login')) + '</span></span>';
      var top = bottom.querySelector('[data-k="top"]');
      if (top) top.addEventListener('click', function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
      if (compact) moveModesToBottom();
    }
    // Анатомия на телефоне: режимы (Атлас / Тренажёр латыни) — кнопками нижней панели
    function moveModesToBottom() {
      var tabs = header.querySelectorAll('.tab');
      var anchor = bottom.children[1];
      tabs.forEach(function (tab) {
        var b = mk('button', 'ih-mode'); b.type = 'button';
        var key = tab.dataset.page || tab.dataset.mode;
        b.innerHTML = '<img src="' + fxUrl(icons[key] || subj.fx) + '" alt=""><span>' + esc(tab.textContent) + '</span>';
        if (tab.getAttribute('aria-selected') === 'true') b.classList.add('on');
        b.addEventListener('click', function () { tab.click(); });
        bottom.insertBefore(b, anchor);
      });
    }
    relabel();
    new MutationObserver(relabel).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    if (compact) {
      // подсветка режима в нижней панели и смена подписей вкладок
      new MutationObserver(function () { relabel(); }).observe(header.querySelector('nav.tabs') || header, { attributes: true, subtree: true, childList: true, characterData: true, attributeFilter: ['aria-selected'] });
    }
    setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 0);
    startTracking();
  }

  /* ---------- Учёт времени на сайте предмета ---------- */
  function startTracking() {
    var last = Date.now();
    function pump(force) {
      var now = Date.now(), sec = Math.min(30, Math.round((now - last) / 1000));
      last = now;
      if (sec <= 0 || (!force && document.visibilityState !== 'visible')) return;
      var tr = currentTrainer();
      if (tr) activity.record(tr.id, sec);
    }
    function touch() { var tr = currentTrainer(); if (tr) activity.touch(tr.id); }
    setInterval(pump, 15000);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') pump(true); else last = Date.now(); });
    window.addEventListener('pagehide', function () { pump(true); });
    window.addEventListener('hashchange', function () { pump(); touch(); });
    setTimeout(touch, 500); // сайт успевает поставить свой адрес (#раздел)
  }

  window.IHSM = {
    site: SITE, base: BASE, data: D, lang: lang, t: t, siteUrl: siteUrl, findTrainer: findTrainer, trainerUrl: trainerUrl,
    activity: activity, _tick: _tick, subject: subject, esc: esc, searchTrainers: searchTrainers, mountSearch: mountSearch,
    mountChrome: mountChrome,
  };
  if (SITE !== 'ihsm' && !(script && script.hasAttribute('data-no-chrome'))) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountChrome); else mountChrome();
  }
})();

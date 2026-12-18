/* GradeCalc - weighted grade calculator. */
(function (root) {
  'use strict';

  /* Each row: { name, weight, score, max }. Score and max may be empty. */
  function num(value) {
    var n = typeof value === 'number' ? value : parseFloat(value);
    return isFinite(n) ? n : NaN;
  }

  function isGraded(row) {
    return num(row.max) > 0 && isFinite(num(row.score));
  }

  /* Percentage inside one category, or null when it cannot be computed. */
  function categoryPercent(row) {
    if (!isGraded(row)) return null;
    var max = num(row.max), score = num(row.score);
    if (max <= 0) return null;
    return score / max * 100;
  }

  /* Points earned on the 100 point scale, and the weight already graded. */
  function totals(rows) {
    var gradedWeight = 0, points = 0, plannedWeight = 0;
    rows.forEach(function (row) {
      var w = num(row.weight);
      if (!isFinite(w) || w <= 0) return;
      plannedWeight += w;
      if (isGraded(row)) {
        gradedWeight += w;
        points += w * (num(row.score) / num(row.max));
      }
    });
    return { gradedWeight: gradedWeight, points: points, plannedWeight: plannedWeight };
  }

  /* Weighted grade so far, or null when nothing is graded yet. */
  function currentGrade(rows) {
    var t = totals(rows);
    if (t.gradedWeight <= 0) return null;
    return t.points / t.gradedWeight * 100;
  }

  /* Weight still to come, assuming the whole course is worth 100. */
  function remainingWeight(rows) {
    var t = totals(rows);
    return Math.max(0, 100 - t.gradedWeight);
  }

  /* Percent needed on everything left to finish on the target. */
  function neededOnRemaining(rows, target) {
    var t = totals(rows);
    var left = remainingWeight(rows);
    if (!isFinite(num(target))) return null;
    if (left <= 0) return null;
    return (num(target) - t.points) / left * 100;
  }

  function bandFor(percent, lang) {
    var bands = {
      ar: [
        { min: 90, label: 'ممتاز' },
        { min: 80, label: 'جيد جداً' },
        { min: 70, label: 'جيد' },
        { min: 60, label: 'مقبول' },
        { min: 50, label: 'ضعيف' },
        { min: -1, label: 'راسب' }
      ],
      en: [
        { min: 90, label: 'Excellent' },
        { min: 80, label: 'Very good' },
        { min: 70, label: 'Good' },
        { min: 60, label: 'Pass' },
        { min: 50, label: 'Weak' },
        { min: -1, label: 'Fail' }
      ]
    };
    var list = bands[lang] || bands.en;
    if (percent === null || !isFinite(percent)) return '—';
    for (var i = 0; i < list.length; i++) {
      if (percent >= list[i].min) return list[i].label;
    }
    return list[list.length - 1].label;
  }

  function round1(n) {
    return Math.round(n * 10) / 10;
  }

  var Api = {
    num: num, isGraded: isGraded, categoryPercent: categoryPercent,
    totals: totals, currentGrade: currentGrade, remainingWeight: remainingWeight,
    neededOnRemaining: neededOnRemaining, bandFor: bandFor, round1: round1
  };
  root.GradeCalc = Api;
  if (typeof module !== 'undefined' && module.exports) module.exports = Api;

  if (typeof document === 'undefined') return;
  document.addEventListener('DOMContentLoaded', function () {
    if (!document.getElementById('rows')) return;
    start();
  });

  var TEXT = {
    ar: {
      name: 'حاسبة الدرجات', tag: 'المجموع الموزون وما تحتاجه في المتبقي',
      gradeLabel: 'الدرجة الحالية', rowsTitle: 'الفئات', add: 'إضافة فئة',
      hName: 'الفئة', hWeight: 'الوزن', hScore: 'الدرجة', hMax: 'من',
      rowsHint: 'اترك الدرجة فارغة للفئات التي لم تُرصد بعد.',
      targetLabel: 'الهدف', needed: '—', byline: 'إنشاء أحمد سيد',
      lang: 'EN', dir: 'rtl', placeholder: 'اسم الفئة',
      noGrades: 'أدخل درجة واحدة على الأقل', weightPrefix: 'المُرصد من ١٠٠',
      need: 'تحتاج', inLeft: 'في المتبقي', reached: 'الهدف مضمون بالفعل',
      impossible: 'الهدف غير ممكن', done: 'لا يوجد متبقٍ', copied: 'تم النسخ'
    },
    en: {
      name: 'GradeCalc', tag: 'Weighted total and what you need on the rest',
      gradeLabel: 'Current grade', rowsTitle: 'Categories', add: 'Add category',
      hName: 'Category', hWeight: 'Weight', hScore: 'Score', hMax: 'Out of',
      rowsHint: 'Leave the score empty for work that has not been graded yet.',
      targetLabel: 'Target', needed: '—', byline: 'Built by Ahmed Sayed',
      lang: 'ع', dir: 'ltr', placeholder: 'Category name',
      noGrades: 'Enter at least one score', weightPrefix: 'Graded out of 100',
      need: 'You need', inLeft: 'on what is left', reached: 'Target already secured',
      impossible: 'Target is out of reach', done: 'Nothing left to grade', copied: 'Copied'
    }
  };

  var state = { lang: 'ar', rows: [], target: 90 };
  var STORE = 'gradecalc.v1';

  function $(id) { return document.getElementById(id); }
  function t() { return TEXT[state.lang]; }

  function save() {
    try {
      localStorage.setItem(STORE, JSON.stringify({ lang: state.lang, rows: state.rows, target: state.target }));
    } catch (e) { /* private mode */ }
  }

  function load() {
    try {
      var raw = localStorage.getItem(STORE);
      if (!raw) return false;
      var saved = JSON.parse(raw);
      if (saved.lang === 'ar' || saved.lang === 'en') state.lang = saved.lang;
      if (Array.isArray(saved.rows) && saved.rows.length) state.rows = saved.rows;
      if (isFinite(saved.target)) state.target = saved.target;
      return true;
    } catch (e) { return false; }
  }

  function start() {
    if (!load()) {
      state.rows = [
        { name: '', weight: 30, score: '', max: 30 },
        { name: '', weight: 40, score: '', max: 40 },
        { name: '', weight: 30, score: '', max: 30 }
      ];
    }
    $('target').value = String(state.target);
    bind();
    renderAll();
  }

  function bind() {
    $('langBtn').addEventListener('click', function () {
      state.lang = state.lang === 'ar' ? 'en' : 'ar';
      save(); renderAll();
    });
    $('addBtn').addEventListener('click', function () {
      state.rows.push({ name: '', weight: 10, score: '', max: 10 });
      save(); renderAll();
    });
    $('target').addEventListener('input', function () {
      state.target = num($('target').value);
      save(); renderNeeded();
    });
  }

  function renderAll() {
    var tr = t();
    document.documentElement.lang = state.lang;
    document.documentElement.dir = tr.dir;
    $('appName').textContent = tr.name;
    $('appTag').textContent = tr.tag;
    $('langBtn').textContent = tr.lang;
    $('gradeLabel').textContent = tr.gradeLabel;
    $('rowsTitle').textContent = tr.rowsTitle;
    $('addBtn').textContent = tr.add;
    $('hName').textContent = tr.hName;
    $('hWeight').textContent = tr.hWeight;
    $('hScore').textContent = tr.hScore;
    $('hMax').textContent = tr.hMax;
    $('rowsHint').textContent = tr.rowsHint;
    $('targetLabel').textContent = tr.targetLabel;
    $('byline').textContent = tr.byline;
    renderRows();
    renderSummary();
    renderNeeded();
  }

  function renderRows() {
    var host = $('rows');
    host.innerHTML = '';
    state.rows.forEach(function (row, index) {
      var el = document.createElement('div');
      el.className = 'row';
      el.innerHTML =
        '<input type="text" data-k="name" data-i="' + index + '" placeholder="' + t().placeholder + '" value="' + escapeAttr(row.name) + '">' +
        '<input type="number" data-k="weight" data-i="' + index + '" min="0" max="100" step="1" value="' + escapeAttr(row.weight) + '">' +
        '<input type="number" data-k="score" data-i="' + index + '" min="0" step="0.5" value="' + escapeAttr(row.score) + '">' +
        '<input type="number" data-k="max" data-i="' + index + '" min="0" step="0.5" value="' + escapeAttr(row.max) + '">' +
        '<button type="button" class="del" data-del="' + index + '" aria-label="delete">×</button>';
      host.appendChild(el);
    });
    Array.prototype.forEach.call(host.querySelectorAll('input'), function (input) {
      input.addEventListener('input', function () {
        var i = parseInt(input.getAttribute('data-i'), 10);
        var key = input.getAttribute('data-k');
        state.rows[i][key] = key === 'name' ? input.value : input.value;
        save();
        renderSummary();
        renderNeeded();
      });
    });
    Array.prototype.forEach.call(host.querySelectorAll('.del'), function (button) {
      button.addEventListener('click', function () {
        state.rows.splice(parseInt(button.getAttribute('data-del'), 10), 1);
        if (!state.rows.length) state.rows.push({ name: '', weight: 10, score: '', max: 10 });
        save(); renderAll();
      });
    });
  }

  function renderSummary() {
    var grade = currentGrade(state.rows);
    var t2 = totals(state.rows);
    $('gradeValue').textContent = grade === null ? '—' : round1(grade) + '%';
    $('gradeBand').textContent = grade === null ? t().noGrades : bandFor(grade, state.lang);
    var gradedShare = Math.max(0, Math.min(100, t2.gradedWeight));
    $('barGraded').style.width = gradedShare + '%';
    $('weightHint').innerHTML = t().weightPrefix + ': ' + pctSpan(round1(t2.gradedWeight));
  }

  function renderNeeded() {
    var need = neededOnRemaining(state.rows, state.target);
    var left = remainingWeight(state.rows);
    var el = $('needed');
    el.className = 'needed';
    if (left <= 0) {
      el.textContent = t().done;
      $('neededHint').textContent = '';
      return;
    }
    if (need === null) { el.textContent = '—'; $('neededHint').textContent = ''; return; }
    if (need <= 0) {
      el.classList.add('ok');
      el.textContent = t().reached;
      $('neededHint').innerHTML = t().inLeft + ' ' + pctSpan(round1(left));
      return;
    }
    if (need > 100) {
      el.classList.add('bad');
      el.textContent = t().impossible;
      $('neededHint').innerHTML = t().need + ' ' + pctSpan(round1(need)) + ' ' + t().inLeft;
      return;
    }
    el.innerHTML = t().need + ' ' + pctSpan(round1(need));
    $('neededHint').innerHTML = t().inLeft + ' ' + pctSpan(round1(left));
  }

  function pctSpan(value) {
    return '<span dir="ltr">' + value + '%</span>';
  }

  function escapeAttr(value) {
    if (value === null || value === undefined) return '';
    return String(value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
})(typeof window !== 'undefined' ? window : this);

/* =========================================================
   STUDYFLOW — логика приложения
   Vanilla JavaScript · localStorage · без внешних библиотек
   ========================================================= */

(() => {
  'use strict';

  const STORAGE_KEY = 'studyflow_student_tasks_v1';
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const uid = prefix => `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
  const escapeHTML = value => String(value ?? '')
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#039;');

  const now = () => new Date();
  const dateAt = offset => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + offset); return d; };
  const dayISO = offset => iso(dateAt(offset));
  const todayISO = () => iso(new Date());
  const parseDay = value => { if (!value) return null; const d = new Date(`${value.slice(0, 10)}T12:00:00`); return Number.isNaN(d.getTime()) ? null : d; };
  const parseDateTime = value => { if (!value) return null; const d = new Date(value); return Number.isNaN(d.getTime()) ? null : d; };
  const sameDay = (a, b) => iso(a) === iso(b);
  const dateKey = value => (value ? String(value).slice(0, 10) : '');
  const monthNames = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const monthNamesNom = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
  const weekdaysShort = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  const weekdaysFull = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
  const priorityLabels = { high: 'Высокий', mid: 'Средний', low: 'Низкий' };
  const priorityShort = { high: 'Высокий', mid: 'Средний', low: 'Низкий' };
  const statusLabels = { todo: 'К выполнению', done: 'Выполнено' };

  const subjectPalette = ['#71774B', '#85383E', '#B88A4B', '#5F6B5A', '#6E4B3A', '#8A6C4F', '#9C5C4A', '#4E6151'];

  function defaultState() {
    const t = (offset, time = '18:00') => `${dayISO(offset)}T${time}`;
    return {
      profile: {
        name: 'Азалия',
        fullName: 'Хусаинова Азалия',
        group: '1 курс · РПО',
        goal: 3
      },
      settings: {
        theme: 'light',
        notifications: false,
        compact: false
      },
      progress: {
        points: 240,
        bestStreak: 7
      },
      subjects: [
        { id: 's1', name: 'Программирование', short: 'ПР', teacher: 'И. Р. Галиев', room: '214', color: '#71774B' },
        { id: 's2', name: 'Математика', short: 'МАТ', teacher: 'Н. В. Смирнова', room: '108', color: '#85383E' },
        { id: 's3', name: 'Английский язык', short: 'ENG', teacher: 'Е. А. Ковалёва', room: '302', color: '#B88A4B' },
        { id: 's4', name: 'Информационные технологии', short: 'ИТ', teacher: 'А. С. Фадеев', room: '216', color: '#5F6B5A' },
        { id: 's5', name: 'Литература', short: 'ЛИТ', teacher: 'О. П. Мельник', room: '205', color: '#6E4B3A' }
      ],
      tasks: [
        { id: 't1', title: 'Лабораторная работа №4: массивы', subject: 's1', priority: 'high', due: t(0, '18:00'), done: false, important: true, description: 'Реализовать обработку массива, оформить отчёт и прикрепить файл в СДО.', createdAt: t(-4, '10:00') },
        { id: 't2', title: 'Подготовить презентацию по английскому', subject: 's3', priority: 'mid', due: t(1, '12:30'), done: false, important: false, description: 'Тема: «My study routine». 7–8 слайдов, короткая речь на 2 минуты.', createdAt: t(-3, '14:00') },
        { id: 't3', title: 'Прочитать главу 5 «Алгоритмы сортировки»', subject: 's2', priority: 'low', due: t(2, '20:00'), done: false, important: false, description: 'Выписать основные виды сортировок и их сложность.', createdAt: t(-2, '19:00') },
        { id: 't4', title: 'Сдать отчёт по учебной практике', subject: 's4', priority: 'high', due: t(-1, '17:00'), done: false, important: true, description: 'Проверить титульный лист, приложение и подпись руководителя.', createdAt: t(-7, '09:00') },
        { id: 't5', title: 'Выучить 20 новых слов', subject: 's3', priority: 'low', due: t(0, '21:00'), done: false, important: false, description: 'Unit 4: travel and transport. Повторить перед сном.', createdAt: t(-1, '21:00') },
        { id: 't6', title: 'Конспект по информационным технологиям', subject: 's4', priority: 'mid', due: t(-1, '18:00'), done: true, completedAt: dayISO(-1), important: false, description: 'Тема: «Базы данных. Основные понятия».', createdAt: t(-5, '11:00') },
        { id: 't7', title: 'Задачи по математике №12–18', subject: 's2', priority: 'high', due: t(-2, '16:00'), done: true, completedAt: dayISO(-2), important: false, description: 'Пределы и производные. Проверить ответы по методичке.', createdAt: t(-6, '12:00') },
        { id: 't8', title: 'Эссе «Мой учебный день»', subject: 's3', priority: 'mid', due: t(-3, '20:00'), done: true, completedAt: dayISO(-3), important: false, description: '120–150 слов, использовать Present Simple.', createdAt: t(-7, '15:00') },
        { id: 't9', title: 'Лабораторная №3: циклы', subject: 's1', priority: 'high', due: t(-4, '18:00'), done: true, completedAt: dayISO(-4), important: false, description: 'Все задания выполнены, отчёт загружен.', createdAt: t(-9, '10:00') },
        { id: 't10', title: 'Презентация по литературе', subject: 's5', priority: 'low', due: t(-5, '14:00'), done: true, completedAt: dayISO(-5), important: false, description: 'Биография и творчество А. А. Ахматовой.', createdAt: t(-10, '13:00') },
        { id: 't11', title: 'Тест по программированию', subject: 's1', priority: 'mid', due: t(-6, '11:00'), done: true, completedAt: dayISO(-6), important: false, description: 'Пройден на 92%.', createdAt: t(-11, '09:00') },
        { id: 't12', title: 'Конспект по математике', subject: 's2', priority: 'low', due: t(0, '10:00'), done: true, completedAt: dayISO(0), important: false, description: 'Тема: «Производная функции».', createdAt: t(-2, '08:00') }
      ],
      schedule: [
        { id: 'l1', day: 0, start: '08:30', end: '10:00', subject: 's1', type: 'Лекция', room: '214' },
        { id: 'l2', day: 0, start: '10:10', end: '11:40', subject: 's2', type: 'Практика', room: '108' },
        { id: 'l3', day: 1, start: '08:30', end: '10:00', subject: 's4', type: 'Лабораторная', room: '216' },
        { id: 'l4', day: 1, start: '10:10', end: '11:40', subject: 's3', type: 'Практика', room: '302' },
        { id: 'l5', day: 2, start: '08:30', end: '10:00', subject: 's2', type: 'Лекция', room: '108' },
        { id: 'l6', day: 2, start: '10:10', end: '11:40', subject: 's5', type: 'Семинар', room: '205' },
        { id: 'l7', day: 3, start: '08:30', end: '10:00', subject: 's1', type: 'Лабораторная', room: '214' },
        { id: 'l8', day: 3, start: '10:10', end: '11:40', subject: 's3', type: 'Лекция', room: '302' },
        { id: 'l9', day: 3, start: '12:10', end: '13:40', subject: 's4', type: 'Практика', room: '216' },
        { id: 'l10', day: 4, start: '08:30', end: '10:00', subject: 's5', type: 'Лекция', room: '205' },
        { id: 'l11', day: 4, start: '10:10', end: '11:40', subject: 's2', type: 'Практика', room: '108' },
        { id: 'l12', day: 5, start: '09:00', end: '10:30', subject: 's1', type: 'Консультация', room: '214' }
      ],
      notes: [
        { id: 'n1', title: 'Идеи для проекта', text: 'Добавить режим экзаменов и генератор учебного расписания.\n\nПроверить, как работает календарь на телефоне.', color: '#DDE1C8', accent: '#71774B', updatedAt: dayISO(-1) },
        { id: 'n2', title: 'Вопросы к зачёту', text: '1. Что такое массив?\n2. Виды циклов.\n3. Отличие массива от списка.\n4. Сложность сортировки.', color: '#F0D8D8', accent: '#85383E', updatedAt: dayISO(-2) },
        { id: 'n3', title: 'Список книг на семестр', text: '• «Гарри Поттер и философский камень»\n• «Мастер и Маргарита»\n• «Чистый код» Р. Мартин', color: '#EBDFC7', accent: '#B88A4B', updatedAt: dayISO(-4) },
        { id: 'n4', title: 'План недели', text: 'Пн — лаба по программированию\nСр — эссе по английскому\nПт — подготовка к тесту по математике', color: '#D8E1D5', accent: '#5F6B5A', updatedAt: dayISO(-5) }
      ]
    };
  }

  let state = loadState();
  let ui = {
    page: 'dashboard',
    taskSearch: '',
    taskSubject: 'all',
    taskPriority: 'all',
    taskStatus: 'all',
    taskSort: 'due',
    showDone: true,
    calMonth: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    calSelected: todayISO(),
    noteSearch: ''
  };
  let pomodoro = { mode: 'work', total: 25 * 60, remaining: 25 * 60, running: false, timer: null };
  let modalTimer = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const saved = JSON.parse(raw);
      const base = defaultState();
      return {
        ...base,
        ...saved,
        profile: { ...base.profile, ...(saved.profile || {}) },
        settings: { ...base.settings, ...(saved.settings || {}) },
        progress: { ...base.progress, ...(saved.progress || {}) },
        subjects: Array.isArray(saved.subjects) ? saved.subjects : base.subjects,
        tasks: Array.isArray(saved.tasks) ? saved.tasks : base.tasks,
        schedule: Array.isArray(saved.schedule) ? saved.schedule : base.schedule,
        notes: Array.isArray(saved.notes) ? saved.notes : base.notes
      };
    } catch (error) {
      console.warn('Не удалось загрузить данные, используются демонстрационные.', error);
      return defaultState();
    }
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (error) { console.warn('Не удалось сохранить данные.', error); }
  }

  function subjectById(id) { return state.subjects.find(s => s.id === id) || null; }
  function subjectName(id) { return subjectById(id)?.name || 'Без предмета'; }
  function subjectColor(id) { return subjectById(id)?.color || '#71774B'; }
  function taskById(id) { return state.tasks.find(t => t.id === id) || null; }
  function noteById(id) { return state.notes.find(n => n.id === id) || null; }
  function lessonById(id) { return state.schedule.find(l => l.id === id) || null; }

  function formatTime(value) {
    const d = parseDateTime(value);
    return d ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : '';
  }

  function formatDate(value, opts = {}) {
    const d = parseDay(dateKey(value));
    if (!d) return '';
    if (opts.short) return `${d.getDate()} ${monthNames[d.getMonth()].slice(0, 3)}`;
    return `${d.getDate()} ${monthNames[d.getMonth()]}${opts.year ? ` ${d.getFullYear()}` : ''}`;
  }

  function formatDateLong(d = new Date()) {
    return `${weekdaysFull[d.getDay()]}, ${d.getDate()} ${monthNames[d.getMonth()]} ${d.getFullYear()}`;
  }

  function daysUntil(value) {
    const d = parseDay(dateKey(value));
    if (!d) return null;
    const a = new Date(); a.setHours(0, 0, 0, 0);
    const b = new Date(d); b.setHours(0, 0, 0, 0);
    return Math.round((b - a) / 86400000);
  }

  function dueLabel(task) {
    if (!task.due) return 'без срока';
    const d = parseDateTime(task.due);
    if (!d) return 'без срока';
    const diff = daysUntil(task.due);
    if (!task.done && d < new Date()) return `просрочено · ${formatDate(task.due, { short: true })}`;
    if (diff === 0) return `сегодня, ${formatTime(task.due)}`;
    if (diff === 1) return `завтра, ${formatTime(task.due)}`;
    if (diff === -1) return `вчера, ${formatTime(task.due)}`;
    return `${formatDate(task.due, { short: true })}, ${formatTime(task.due)}`;
  }

  function isOverdue(task) {
    const d = parseDateTime(task.due);
    return !task.done && d && d < new Date();
  }

  function isTodayTask(task) {
    return dateKey(task.due) === todayISO();
  }

  function completedToday() {
    return state.tasks.filter(t => t.done && t.completedAt === todayISO()).length;
  }

  function getStats() {
    const total = state.tasks.length;
    const completed = state.tasks.filter(t => t.done).length;
    const remaining = total - completed;
    const overdue = state.tasks.filter(isOverdue).length;
    const pct = total ? Math.round((completed / total) * 100) : 0;
    const todayDone = completedToday();
    const goal = Number(state.profile.goal) || 3;
    const goalPct = Math.min(100, Math.round((todayDone / goal) * 100));
    const points = Number(state.progress.points) || 0;
    const level = Math.floor(points / 100) + 1;
    const levelPct = points % 100;
    const streak = calculateStreak();
    const week = lastWeek();
    const weekTotal = week.reduce((sum, d) => sum + d.count, 0);
    return { total, completed, remaining, overdue, pct, todayDone, goal, goalPct, points, level, levelPct, streak, week, weekTotal };
  }

  function calculateStreak() {
    const dates = new Set(state.tasks.filter(t => t.done && t.completedAt).map(t => t.completedAt));
    if (!dates.size) return 0;
    let cursor = new Date(); cursor.setHours(12, 0, 0, 0);
    if (!dates.has(iso(cursor))) cursor.setDate(cursor.getDate() - 1);
    let streak = 0;
    while (dates.has(iso(cursor)) && streak < 3650) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }

  function lastWeek() {
    const result = [];
    for (let i = 6; i >= 0; i--) {
      const d = dateAt(-i);
      const key = iso(d);
      result.push({
        date: key,
        label: weekdaysShort[d.getDay()],
        day: d.getDate(),
        count: state.tasks.filter(t => t.done && t.completedAt === key).length,
        isToday: i === 0
      });
    }
    return result;
  }

  function tasksBySubject(subjectId) {
    return state.tasks.filter(t => t.subject === subjectId);
  }

  function nextTaskForSubject(subjectId) {
    return state.tasks
      .filter(t => t.subject === subjectId && !t.done && t.due)
      .sort((a, b) => new Date(a.due) - new Date(b.due))[0] || null;
  }

  function achievements() {
    const stats = getStats();
    return [
      { id: 'first', title: 'Первый шаг', desc: 'Выполнить первую задачу', icon: 'star', done: stats.completed >= 1 },
      { id: 'five', title: 'В потоке', desc: 'Закрыть 5 задач', icon: 'check', done: stats.completed >= 5 },
      { id: 'ten', title: 'Десять из десяти', desc: 'Закрыть 10 задач', icon: 'target', done: stats.completed >= 10 },
      { id: 'week', title: 'Неделя в ритме', desc: 'Серия 7 дней', icon: 'flame', done: stats.streak >= 7 },
      { id: 'goal', title: 'Цель дня', desc: 'Выполнить дневную норму', icon: 'trophy', done: stats.todayDone >= stats.goal },
      { id: 'level', title: 'Третий уровень', desc: 'Набрать 200 баллов', icon: 'star', done: stats.points >= 200 }
    ];
  }

  function levelTitle(level) {
    if (level >= 8) return 'Магистр потока';
    if (level >= 6) return 'Уверенный студент';
    if (level >= 4) return 'Организованный';
    if (level >= 2) return 'На верном пути';
    return 'Новичок';
  }

  function greeting() {
    const h = new Date().getHours();
    if (h < 6) return 'Доброй ночи';
    if (h < 12) return 'Доброе утро';
    if (h < 18) return 'Добрый день';
    return 'Добрый вечер';
  }

  function render(focusId) {
    updateChrome();
    const view = {
      dashboard: renderDashboard,
      tasks: renderTasks,
      calendar: renderCalendar,
      subjects: renderSubjects,
      schedule: renderSchedule,
      stats: renderStats,
      notes: renderNotes,
      settings: renderSettings
    }[ui.page] || renderDashboard;
    $('#main').innerHTML = view();
    if (focusId) {
      requestAnimationFrame(() => {
        const el = document.getElementById(focusId);
        if (el) {
          el.focus();
          if (el.setSelectionRange) el.setSelectionRange(el.value.length, el.value.length);
        }
      });
    }
  }

  function updateChrome() {
    const stats = getStats();
    $$('[data-nav]').forEach(btn => btn.classList.toggle('is-active', btn.dataset.nav === ui.page));
    $$('.mobile-nav-item[data-nav]').forEach(btn => btn.classList.toggle('is-active', btn.dataset.nav === ui.page));
    const navCount = $('#navTaskCount');
    if (navCount) navCount.textContent = state.tasks.filter(t => !t.done).length;
    const streak = $('#topStreak');
    if (streak) streak.textContent = stats.streak;
    $$('.profile-avatar').forEach(el => el.textContent = (state.profile.name || 'А').trim().charAt(0).toUpperCase());
    const profileName = $('.profile-text b');
    if (profileName) profileName.textContent = state.profile.name || 'Студент';
    const profileGroup = $('.profile-text small');
    if (profileGroup) profileGroup.textContent = state.profile.group || 'студент';
    const creator = $('.creator-card strong');
    if (creator) creator.textContent = state.profile.fullName || 'Хусаинова Азалия';
    const bellDot = $('#bellDot');
    if (bellDot) bellDot.style.display = state.tasks.some(t => !t.done && (isOverdue(t) || (daysUntil(t.due) === 0))) ? '' : 'none';
    const theme = document.documentElement.dataset.theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#171210' : '#3e0911';
  }

  function applyTheme(theme, persist = true) {
    const value = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = value;
    if (persist) {
      state.settings.theme = value;
      save();
    }
    updateChrome();
  }

  /* ---------------- Dashboard ---------------- */
  function renderDashboard() {
    const stats = getStats();
    const todayTasks = state.tasks
      .filter(t => !t.done && (isTodayTask(t) || isOverdue(t)))
      .sort((a, b) => new Date(a.due || 0) - new Date(b.due || 0));
    const upcoming = state.tasks
      .filter(t => !t.done && t.due && !isOverdue(t) && daysUntil(t.due) >= 0)
      .sort((a, b) => new Date(a.due) - new Date(b.due))
      .slice(0, 4);
    const achievementsList = achievements().slice(0, 4);
    const maxWeek = Math.max(1, ...stats.week.map(d => d.count));
    const todayGoalTasks = todayTasks.slice(0, 3);

    return `
      <div class="page">
        <section class="hero">
          <div class="hero-copy">
            <div class="hero-date">${icon('calendar')} ${formatDateLong()}</div>
            <h1>${greeting()},<br><em>${escapeHTML(state.profile.name || 'студент')}!</em></h1>
            <p class="hero-note">${icon('leaf')} <span><b>${stats.remaining}</b> задач осталось · <b>${stats.todayDone}</b> выполнено сегодня</span></p>
            <div class="hero-actions">
              <button class="btn btn-primary" data-action="add-task">${icon('plus')} Новая задача</button>
              <button class="btn btn-ghost" data-nav="calendar">${icon('calendar')} Открыть календарь</button>
            </div>
          </div>
          <div class="hero-side">
            <div class="hero-progress-card">
              <div class="progress-ring" style="--value:${stats.goalPct}"><span>${stats.goalPct}%</span></div>
              <div>
                <b>Цель дня</b>
                <p>${stats.todayDone} из ${stats.goal} задач</p>
              </div>
              <div class="hero-level">${icon('star')} Уровень ${stats.level} · ${stats.points} баллов</div>
            </div>
          </div>
        </section>

        <div class="stats-grid">
          <article class="stat-card">
            <div class="stat-top"><span class="stat-label">Выполнено</span><span class="stat-ico">${icon('check')}</span></div>
            <div class="stat-value">${stats.completed}<small> / ${stats.total}</small></div>
            <div class="stat-foot"><span class="up">${icon('arrow')}</span> всего закрыто</div>
          </article>
          <article class="stat-card">
            <div class="stat-top"><span class="stat-label">Осталось</span><span class="stat-ico">${icon('clock')}</span></div>
            <div class="stat-value">${stats.remaining}</div>
            <div class="stat-foot"><span>${stats.overdue ? `${stats.overdue} просрочено` : 'всё по плану'}</span></div>
          </article>
          <article class="stat-card">
            <div class="stat-top"><span class="stat-label">Прогресс</span><span class="stat-ico">${icon('chart')}</span></div>
            <div class="stat-value">${stats.pct}%</div>
            <div class="stat-foot"><span>выполнение плана</span></div>
          </article>
          <article class="stat-card">
            <div class="stat-top"><span class="stat-label">Серия</span><span class="stat-ico">${icon('flame')}</span></div>
            <div class="stat-value">${stats.streak}<small> дн.</small></div>
            <div class="stat-foot"><span class="up">${icon('flame')}</span> без просрочек</div>
          </article>
        </div>

        <div class="dashboard-grid">
          <div class="stack">
            <section class="panel">
              <div class="panel-head">
                <div>
                  <h2 class="panel-title">Фокус на сегодня</h2>
                  <p class="panel-sub">${todayTasks.length ? 'Сначала самое важное — остальное подождёт' : 'На сегодня активных задач нет'}</p>
                </div>
                <button class="panel-link" data-nav="tasks">Все задачи ${icon('arrow')}</button>
              </div>
              <div class="panel-body">
                <div class="today-list">
                  ${todayTasks.length ? todayTasks.slice(0, 5).map(taskRowDashboard).join('') : `
                    <div class="empty-mini">${icon('leaf')} Свободный день. Можно отдохнуть или добавить задачу.</div>
                  `}
                </div>
              </div>
            </section>

            <section class="panel">
              <div class="panel-head">
                <div>
                  <h2 class="panel-title">Активность за неделю</h2>
                  <p class="panel-sub">Выполнено задач по дням</p>
                </div>
                <span class="tasks-count">${stats.weekTotal} за 7 дней</span>
              </div>
              <div class="panel-body">
                <div class="mini-chart">
                  ${stats.week.map(d => `
                    <div class="mini-bar ${d.isToday ? 'is-today' : ''}">
                      <b>${d.count || ''}</b>
                      <div class="mini-bar-track"><span class="mini-bar-fill" style="height:${Math.round((d.count / maxWeek) * 100)}%"></span></div>
                      <span>${d.label}</span>
                    </div>
                  `).join('')}
                </div>
                <div class="weekly-foot"><span>Лучший день недели — <b>${stats.week.reduce((a, b) => (b.count > a.count ? b : a), stats.week[0]).label}</b></span><span>Уровень ${stats.level} · ${stats.points} баллов</span></div>
              </div>
            </section>
          </div>

          <div class="stack">
            <section class="panel goal-card">
              <div class="goal-top">
                <div class="goal-copy">
                  <h2 class="panel-title">Цель дня</h2>
                  <p>${stats.todayDone >= stats.goal ? 'Выполнено! Отличная работа.' : `Ещё ${stats.goal - stats.todayDone} до цели`}</p>
                </div>
                <div class="goal-ring" style="--value:${stats.goalPct}"><b>${stats.todayDone}<small>/${stats.goal}</small></b></div>
              </div>
              <div class="goal-list">
                ${todayGoalTasks.length ? todayGoalTasks.map(t => `
                  <div class="goal-line"><i class="dot-mini ${t.done ? 'is-done' : ''}"></i><span>${escapeHTML(t.title)}</span><span>${t.done ? 'готово' : formatTime(t.due)}</span></div>
                `).join('') : '<div class="goal-line"><i class="dot-mini"></i><span>Добавьте задачу на сегодня</span></div>'}
              </div>
            </section>

            <section class="panel pomodoro-card">
              <div class="pomodoro-top">
                <span class="pomodoro-label">${icon('timer')} Помодоро</span>
                <span class="pomodoro-mode" id="pomoMode">${pomodoro.mode === 'work' ? 'учёба 25 мин' : 'перерыв 5 мин'}</span>
              </div>
              <div class="pomodoro-time" id="pomoTime">${formatTimer(pomodoro.remaining)}</div>
              <div class="pomodoro-sub">Один блок — одно дело. Без телефона.</div>
              <div class="pomodoro-controls">
                <button class="btn btn-primary btn-sm" data-action="pomo-toggle">${icon(pomodoro.running ? 'pause' : 'play')} ${pomodoro.running ? 'Пауза' : 'Старт'}</button>
                <button class="btn btn-ghost btn-sm" data-action="pomo-reset">${icon('reset')} Сброс</button>
              </div>
              <div class="pomodoro-progress"><span id="pomoBar" style="width:${Math.round(((pomodoro.total - pomodoro.remaining) / pomodoro.total) * 100)}%"></span></div>
            </section>

            <section class="panel">
              <div class="panel-head">
                <div>
                  <h2 class="panel-title">Ближайшие сроки</h2>
                  <p class="panel-sub">Не пропустить важное</p>
                </div>
                <button class="panel-link" data-nav="calendar">${icon('calendar')}</button>
              </div>
              <div class="panel-body">
                <div class="deadline-list">
                  ${upcoming.length ? upcoming.map(t => `
                    <div class="deadline-item">
                      <div class="date-badge"><b>${parseDay(dateKey(t.due))?.getDate() || '—'}</b><span>${parseDay(dateKey(t.due)) ? monthNames[parseDay(dateKey(t.due)).getMonth()].slice(0, 3) : ''}</span></div>
                      <div class="deadline-copy"><b>${escapeHTML(t.title)}</b><small>${escapeHTML(subjectName(t.subject))} · ${dueLabel(t)}</small></div>
                      <button class="mini-arrow icon-btn" data-action="edit-task" data-id="${t.id}" aria-label="Открыть задачу">${icon('right')}</button>
                    </div>
                  `).join('') : `<div class="empty-mini">${icon('check')} Ближайших дедлайнов нет</div>`}
                </div>
              </div>
            </section>

            <section class="panel">
              <div class="panel-head">
                <div>
                  <h2 class="panel-title">Достижения</h2>
                  <p class="panel-sub">${achievements().filter(a => a.done).length} из ${achievements().length} открыто</p>
                </div>
                <button class="panel-link" data-nav="stats">Все ${icon('arrow')}</button>
              </div>
              <div class="panel-body">
                <div class="achievement-strip">
                  ${achievementsList.map(a => `
                    <div class="achievement-line ${a.done ? '' : 'is-locked'}">
                      <span class="achievement-medal">${icon(a.icon)}</span>
                      <div><b>${a.title}</b><small>${a.desc}</small></div>
                      <span class="ach-check">${a.done ? icon('check') : ''}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    `;
  }

  function formatTimer(seconds) {
    const s = Math.max(0, Number(seconds) || 0);
    return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
  }

  function taskRowDashboard(t) {
    return `
      <div class="task-row ${t.done ? 'is-done' : ''}">
        <button class="task-check" data-action="toggle-task" data-id="${t.id}" aria-label="${t.done ? 'Вернуть в работу' : 'Отметить выполненной'}">${icon('check')}</button>
        <div class="task-main">
          <span class="task-title">${escapeHTML(t.title)}</span>
          <div class="task-meta"><i class="subject-dot" style="background:${subjectColor(t.subject)}"></i>${escapeHTML(subjectName(t.subject))}<span class="sep">·</span><span class="${isOverdue(t) ? 'overdue-mark' : ''}">${dueLabel(t)}</span></div>
        </div>
        <span class="priority-tag priority-${t.priority}">${priorityShort[t.priority] || 'Средний'}</span>
        <button class="icon-btn task-menu" data-action="edit-task" data-id="${t.id}" aria-label="Редактировать">${icon('edit')}</button>
      </div>
    `;
  }

  /* ---------------- Tasks ---------------- */
  function filteredTasks() {
    let list = [...state.tasks];
    const q = ui.taskSearch.trim().toLowerCase();
    if (q) list = list.filter(t => [t.title, t.description, subjectName(t.subject)].join(' ').toLowerCase().includes(q));
    if (ui.taskSubject !== 'all') list = list.filter(t => t.subject === ui.taskSubject);
    if (ui.taskPriority !== 'all') list = list.filter(t => t.priority === ui.taskPriority);
    if (ui.taskStatus === 'today') list = list.filter(t => !t.done && (isTodayTask(t) || isOverdue(t)));
    if (ui.taskStatus === 'overdue') list = list.filter(isOverdue);
    if (ui.taskStatus === 'done') list = list.filter(t => t.done);
    if (ui.taskStatus === 'todo') list = list.filter(t => !t.done);
    const priorityValue = { high: 0, mid: 1, low: 2 };
    if (ui.taskSort === 'due') list.sort((a, b) => (a.done - b.done) || (new Date(a.due || '9999') - new Date(b.due || '9999')));
    if (ui.taskSort === 'priority') list.sort((a, b) => (a.done - b.done) || (priorityValue[a.priority] - priorityValue[b.priority]));
    if (ui.taskSort === 'title') list.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
    if (ui.taskSort === 'created') list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    return list;
  }

  function renderTasks() {
    const list = filteredTasks();
    const pending = list.filter(t => !t.done);
    const done = list.filter(t => t.done);
    const hasFilters = ui.taskSearch || ui.taskSubject !== 'all' || ui.taskPriority !== 'all' || ui.taskStatus !== 'all';

    return `
      <div class="page">
        ${pageHead('Мои задачи', 'Всё, что нужно сделать — в одном месте', `
          <button class="btn btn-ghost" data-action="clear-filters">${icon('filter')} Сбросить</button>
          <button class="btn btn-primary" data-action="add-task">${icon('plus')} Задача</button>
        `, 'рабочий стол')}

        <div class="tasks-layout">
          <div>
            <div class="tasks-toolbar">
              <span class="tasks-count">${list.length} ${plural(list.length, 'задача', 'задачи', 'задач')}${hasFilters ? ' · фильтры активны' : ''}</span>
              <div class="tasks-sort">
                <span class="filter-label" style="margin:0">Сортировка</span>
                <select data-filter="sort" aria-label="Сортировка задач">
                  <option value="due" ${ui.taskSort === 'due' ? 'selected' : ''}>по сроку</option>
                  <option value="priority" ${ui.taskSort === 'priority' ? 'selected' : ''}>по приоритету</option>
                  <option value="created" ${ui.taskSort === 'created' ? 'selected' : ''}>по дате создания</option>
                  <option value="title" ${ui.taskSort === 'title' ? 'selected' : ''}>по названию</option>
                </select>
              </div>
            </div>

            <div class="task-list">
              ${pending.length ? `
                <div class="task-section-label">В работе</div>
                ${pending.map(taskCard).join('')}
              ` : ''}
              ${done.length ? `
                <div class="task-section-label">Выполнено</div>
                ${done.map(taskCard).join('')}
              ` : ''}
              ${!list.length ? `
                <div class="empty-state">
                  <div class="empty-icon">${icon(hasFilters ? 'search' : 'leaf')}</div>
                  <h3>${hasFilters ? 'Ничего не найдено' : 'Список чист'}</h3>
                  <p>${hasFilters ? 'Попробуйте изменить запрос или сбросить фильтры.' : 'Добавьте первую задачу — и начнём.'}</p>
                  <button class="btn btn-primary" data-action="${hasFilters ? 'clear-filters' : 'add-task'}">${icon(hasFilters ? 'reset' : 'plus')} ${hasFilters ? 'Сбросить фильтры' : 'Добавить задачу'}</button>
                </div>
              ` : ''}
            </div>
          </div>

          <aside class="panel filter-panel">
            <div class="panel-head" style="padding:0">
              <div>
                <h2 class="panel-title">Фильтры</h2>
                <p class="panel-sub">Найдите нужное</p>
              </div>
              <span class="stat-ico">${icon('filter')}</span>
            </div>
            <div class="filter-group">
              <span class="filter-label">Поиск</span>
              <input type="search" id="taskSearch" data-filter="search" value="${escapeHTML(ui.taskSearch)}" placeholder="Название или описание…">
            </div>
            <div class="filter-group">
              <span class="filter-label">Статус</span>
              <div class="chips">
                ${['all', 'todo', 'today', 'overdue', 'done'].map(v => `<button class="chip ${ui.taskStatus === v ? 'is-active' : ''}" data-action="filter-status" data-value="${v}">${({ all: 'Все', todo: 'В работе', today: 'Сегодня', overdue: 'Просрочено', done: 'Готово' })[v]}</button>`).join('')}
              </div>
            </div>
            <div class="filter-group">
              <span class="filter-label">Предмет</span>
              <select data-filter="subject">
                <option value="all">Все предметы</option>
                ${state.subjects.map(s => `<option value="${s.id}" ${ui.taskSubject === s.id ? 'selected' : ''}>${escapeHTML(s.name)}</option>`).join('')}
              </select>
            </div>
            <div class="filter-group">
              <span class="filter-label">Приоритет</span>
              <select data-filter="priority">
                <option value="all">Любой приоритет</option>
                <option value="high" ${ui.taskPriority === 'high' ? 'selected' : ''}>Высокий</option>
                <option value="mid" ${ui.taskPriority === 'mid' ? 'selected' : ''}>Средний</option>
                <option value="low" ${ui.taskPriority === 'low' ? 'selected' : ''}>Низкий</option>
              </select>
            </div>
            <button class="btn btn-ghost btn-sm filter-clear" data-action="clear-filters">${icon('reset')} Сбросить фильтры</button>
          </aside>
        </div>
      </div>
    `;
  }

  function taskCard(t) {
    const subject = subjectById(t.subject);
    return `
      <article class="task-card ${t.done ? 'is-done' : ''}">
        <button class="task-check" data-action="toggle-task" data-id="${t.id}" aria-label="${t.done ? 'Вернуть в работу' : 'Отметить выполненной'}">${icon('check')}</button>
        <div class="task-card-main">
          <div class="task-card-head">
            <h3 class="task-card-title">${escapeHTML(t.title)}</h3>
            ${t.important ? `<span class="priority-tag priority-high">${icon('star')} важное</span>` : ''}
          </div>
          ${t.description ? `<p class="task-card-desc">${escapeHTML(t.description)}</p>` : ''}
          <div class="task-card-meta">
            <span class="subject-pill"><i style="background:${subject?.color || '#71774B'}"></i>${escapeHTML(subject?.name || 'Без предмета')}</span>
            <span class="priority-tag priority-${t.priority}">${priorityShort[t.priority] || 'Средний'}</span>
            <span class="${isOverdue(t) ? 'overdue-mark' : ''}">${icon('calendar')} ${dueLabel(t)}</span>
            ${t.done && t.completedAt ? `<span>${icon('check')} ${formatDate(t.completedAt, { short: true })}</span>` : ''}
          </div>
        </div>
        <div class="task-card-actions">
          <button class="icon-btn" data-action="edit-task" data-id="${t.id}" aria-label="Редактировать задачу">${icon('edit')}</button>
          <button class="icon-btn" data-action="delete-task" data-id="${t.id}" aria-label="Удалить задачу">${icon('trash')}</button>
        </div>
      </article>
    `;
  }

  function pageHead(title, subtitle, actions = '', eyebrow = 'STUDYFLOW') {
    return `
      <div class="page-head">
        <div>
          <p class="eyebrow">${eyebrow}</p>
          <h1 class="page-title">${title}</h1>
          <p class="page-subtitle">${subtitle}</p>
        </div>
        <div class="page-actions">${actions}</div>
      </div>
    `;
  }

  function plural(n, one, few, many) {
    const abs = Math.abs(Number(n)) % 100;
    const n1 = abs % 10;
    if (abs > 10 && abs < 20) return many;
    if (n1 === 1) return one;
    if (n1 >= 2 && n1 <= 4) return few;
    return many;
  }

  /* ---------------- Calendar ---------------- */
  function renderCalendar() {
    const year = ui.calMonth.getFullYear();
    const month = ui.calMonth.getMonth();
    const first = new Date(year, month, 1);
    const startOffset = (first.getDay() + 6) % 7;
    const start = new Date(year, month, 1 - startOffset);
    const cells = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      cells.push(d);
    }
    const selected = parseDay(ui.calSelected) || new Date();
    const selectedTasks = state.tasks
      .filter(t => dateKey(t.due) === iso(selected))
      .sort((a, b) => new Date(a.due || 0) - new Date(b.due || 0));
    const maxWeek = Math.max(1, ...getStats().week.map(d => d.count));

    return `
      <div class="page">
        ${pageHead('Календарь', 'Все дедлайны, пары и планы — по датам', `
          <button class="btn btn-ghost" data-action="cal-today">${icon('target')} Сегодня</button>
          <button class="btn btn-primary" data-action="add-task" data-date="${ui.calSelected}">${icon('plus')} Задача</button>
        `, 'планирование')}

        <div class="calendar-layout">
          <section class="panel calendar-panel">
            <div class="calendar-head">
              <div>
                <div class="calendar-month">${monthNamesNom[month]} ${year}</div>
                <div class="tasks-count">${state.tasks.filter(t => dateKey(t.due).startsWith(`${year}-${pad(month + 1)}`)).length} задач в месяце</div>
              </div>
              <div class="calendar-nav">
                <button class="icon-btn" data-action="cal-prev" aria-label="Предыдущий месяц">${icon('left')}</button>
                <button class="icon-btn" data-action="cal-next" aria-label="Следующий месяц">${icon('right')}</button>
              </div>
            </div>
            <div class="calendar-grid">
              ${['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map(d => `<div class="calendar-dow">${d}</div>`).join('')}
              ${cells.map(d => {
                const key = iso(d);
                const tasks = state.tasks.filter(t => dateKey(t.due) === key).sort((a, b) => new Date(a.due || 0) - new Date(b.due || 0));
                const isOut = d.getMonth() !== month;
                return `
                  <div class="calendar-day ${isOut ? 'is-out' : ''} ${key === todayISO() ? 'is-today' : ''} ${key === ui.calSelected ? 'is-selected' : ''}" data-action="cal-select" data-date="${key}">
                    <span class="day-number">${d.getDate()}</span>
                    <div class="calendar-events">
                      ${tasks.slice(0, 2).map(t => `<div class="calendar-event ${t.done ? 'is-done' : ''}" data-action="edit-task" data-id="${t.id}" title="${escapeHTML(t.title)}"><i style="background:${subjectColor(t.subject)}"></i><span>${escapeHTML(t.title)}</span></div>`).join('')}
                      ${tasks.length > 2 ? `<span class="calendar-more">+${tasks.length - 2} ещё</span>` : ''}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
            <div class="calendar-legend">
              ${state.subjects.slice(0, 5).map(s => `<span class="legend-item"><i style="background:${s.color}"></i>${escapeHTML(s.short)}</span>`).join('')}
            </div>
          </section>

          <aside class="panel calendar-side">
            <div class="calendar-side-date">
              <span class="big-day">${selected.getDate()}</span>
              <div><b>${weekdaysFull[selected.getDay()]}</b><span>${monthNames[selected.getMonth()]} ${selected.getFullYear()}</span></div>
            </div>
            <div class="calendar-agenda">
              ${selectedTasks.length ? selectedTasks.map(t => `
                <div class="agenda-item" data-action="edit-task" data-id="${t.id}" style="cursor:pointer">
                  <span class="agenda-time">${formatTime(t.due)}</span>
                  <div><b>${escapeHTML(t.title)}</b><small>${escapeHTML(subjectName(t.subject))}${t.done ? ' · выполнено' : ''}</small></div>
                </div>
              `).join('') : `<div class="empty-mini">${icon('calendar')} На этот день задач нет</div>`}
            </div>
            <button class="btn btn-ghost btn-sm" style="width:100%;margin-top:13px" data-action="add-task" data-date="${ui.calSelected}">${icon('plus')} Добавить на день</button>
            <div class="weekly-foot" style="margin-top:14px"><span>Неделя</span><span><b>${getStats().weekTotal}</b> задач закрыто</span></div>
            <div class="mini-chart" style="height:73px;margin-top:5px">
              ${getStats().week.map(d => `<div class="mini-bar ${d.isToday ? 'is-today' : ''}"><div class="mini-bar-track"><span class="mini-bar-fill" style="height:${Math.round((d.count / maxWeek) * 100)}%"></span></div><span>${d.label}</span></div>`).join('')}
            </div>
          </aside>
        </div>
      </div>
    `;
  }

  /* ---------------- Subjects ---------------- */
  function renderSubjects() {
    return `
      <div class="page">
        ${pageHead('Предметы', 'Задачи, преподаватели и прогресс по каждой дисциплине', `
          <button class="btn btn-primary" data-action="add-subject">${icon('plus')} Предмет</button>
        `, 'учебные дисциплины')}

        <div class="subjects-grid">
          ${state.subjects.map(subjectCard).join('')}
          <button class="add-subject-card" data-action="add-subject">${icon('plus')}<span>Добавить предмет</span></button>
        </div>

        ${!state.subjects.length ? `
          <div class="empty-state" style="margin-top:16px">
            <div class="empty-icon">${icon('book')}</div>
            <h3>Пока нет предметов</h3>
            <p>Добавьте дисциплину, чтобы группировать задачи и видеть прогресс.</p>
            <button class="btn btn-primary" data-action="add-subject">${icon('plus')} Добавить предмет</button>
          </div>
        ` : ''}
      </div>
    `;
  }

  function subjectCard(s) {
    const tasks = tasksBySubject(s.id);
    const done = tasks.filter(t => t.done).length;
    const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
    const next = nextTaskForSubject(s.id);
    return `
      <article class="subject-card" style="--subject-color:${s.color}">
        <div class="subject-top">
          <div class="subject-emoji">${escapeHTML(s.short || s.name.slice(0, 2).toUpperCase())}</div>
          <div class="subject-menu">
            <button class="icon-btn" data-action="edit-subject" data-id="${s.id}" aria-label="Редактировать предмет">${icon('edit')}</button>
            <button class="icon-btn" data-action="delete-subject" data-id="${s.id}" aria-label="Удалить предмет">${icon('trash')}</button>
          </div>
        </div>
        <h3>${escapeHTML(s.name)}</h3>
        <p class="subject-teacher">${escapeHTML(s.teacher || 'Преподаватель не указан')}${s.room ? ` · каб. ${escapeHTML(s.room)}` : ''}</p>
        <div class="subject-progress">
          <div class="subject-progress-top"><span>${done} из ${tasks.length} задач</span><span>${pct}%</span></div>
          <div class="progress-line"><span style="width:${pct}%"></span></div>
        </div>
        <div class="subject-foot">
          <span class="subject-next">${icon('clock')} ${next ? `до ${formatDate(next.due, { short: true })}` : 'нет активных задач'}</span>
          <button class="panel-link" data-action="subject-filter" data-id="${s.id}">Задачи ${icon('arrow')}</button>
        </div>
      </article>
    `;
  }

  /* ---------------- Statistics ---------------- */
  function renderStats() {
    const stats = getStats();
    const maxWeek = Math.max(1, ...stats.week.map(d => d.count));
    const donePct = stats.pct;
    const overduePct = stats.total ? Math.round((stats.overdue / stats.total) * 100) : 0;
    const todoPct = Math.max(0, 100 - donePct - overduePct);
    const achievementsList = achievements();
    const bestDay = stats.week.reduce((a, b) => (b.count > a.count ? b : a), stats.week[0]);
    const nextLevelPoints = Math.max(0, 100 - (stats.points % 100));

    return `
      <div class="page">
        ${pageHead('Статистика', 'Прогресс, серия и учебная нагрузка в цифрах', `
          <button class="btn btn-ghost" data-action="export-data">${icon('download')} Экспорт</button>
          <button class="btn btn-primary" data-nav="tasks">${icon('tasks')} К задачам</button>
        `, 'аналитика')}

        <div class="stats-grid">
          <article class="stat-card"><div class="stat-top"><span class="stat-label">Выполнено</span><span class="stat-ico">${icon('check')}</span></div><div class="stat-value">${stats.completed}<small> / ${stats.total}</small></div><div class="stat-foot"><span>${stats.pct}% от плана</span></div></article>
          <article class="stat-card"><div class="stat-top"><span class="stat-label">Серия</span><span class="stat-ico">${icon('flame')}</span></div><div class="stat-value">${stats.streak}<small> дн.</small></div><div class="stat-foot"><span>лучшая — ${Math.max(stats.streak, state.progress.bestStreak || 0)}</span></div></article>
          <article class="stat-card"><div class="stat-top"><span class="stat-label">Баллы</span><span class="stat-ico">${icon('star')}</span></div><div class="stat-value">${stats.points}</div><div class="stat-foot"><span>уровень ${stats.level} · ${levelTitle(stats.level)}</span></div></article>
          <article class="stat-card"><div class="stat-top"><span class="stat-label">Просрочено</span><span class="stat-ico">${icon('alert')}</span></div><div class="stat-value">${stats.overdue}</div><div class="stat-foot"><span>${stats.overdue ? 'стоит закрыть сегодня' : 'отличный результат'}</span></div></article>
        </div>

        <div class="stats-layout">
          <section class="panel col-8">
            <div class="panel-head" style="padding:0 0 3px">
              <div><h2 class="panel-title">Продуктивность за 7 дней</h2><p class="panel-sub">Сколько задач закрыто каждый день</p></div>
              <span class="priority-tag priority-low">${stats.weekTotal} всего</span>
            </div>
            <div class="big-chart">
              ${stats.week.map(d => `
                <div class="mini-bar ${d.isToday ? 'is-today' : ''}">
                  <b>${d.count}</b>
                  <div class="mini-bar-track"><span class="mini-bar-fill" style="height:${Math.round((d.count / maxWeek) * 100)}%"></span></div>
                  <span>${d.label}, ${d.day}</span>
                </div>
              `).join('')}
            </div>
            <div class="chart-caption"><span>Лучший день — <b>${bestDay.label}, ${bestDay.day}</b></span><span>среднее: <b>${(stats.weekTotal / 7).toFixed(1)}</b> задачи в день</span></div>
          </section>

          <section class="panel col-4">
            <div class="panel-head" style="padding:0 0 3px"><div><h2 class="panel-title">Состав задач</h2><p class="panel-sub">Статус всех заданий</p></div></div>
            <div class="donut-wrap">
              <div class="donut" style="background:conic-gradient(var(--primary) 0 ${donePct}%, var(--accent) ${donePct}% ${donePct + overduePct}%, var(--surface-3) ${donePct + overduePct}% 100%)"><b>${donePct}%</b></div>
              <div class="donut-legend">
                <div><i style="background:var(--primary)"></i>Выполнено<b>${stats.completed}</b></div>
                <div><i style="background:var(--accent)"></i>Просрочено<b>${stats.overdue}</b></div>
                <div><i style="background:var(--surface-3)"></i>В работе<b>${stats.remaining - stats.overdue > 0 ? stats.remaining - stats.overdue : 0}</b></div>
              </div>
            </div>
            <div class="chart-caption" style="margin-top:18px"><span>Цель дня</span><span><b>${stats.todayDone}/${stats.goal}</b> задач</span></div>
          </section>

          <section class="panel col-6">
            <div class="panel-head" style="padding:0 0 11px"><div><h2 class="panel-title">Прогресс по предметам</h2><p class="panel-sub">Где уже порядок, а где нужен рывок</p></div></div>
            <div class="subject-stat">
              ${state.subjects.map(s => {
                const tasks = tasksBySubject(s.id);
                const done = tasks.filter(t => t.done).length;
                const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
                return `<div class="subject-stat-row"><div class="subject-stat-top"><span>${escapeHTML(s.name)}</span><span>${done}/${tasks.length}</span></div><div class="progress-line"><span style="width:${pct}%;background:${s.color}"></span></div></div>`;
              }).join('') || '<div class="empty-mini">Добавьте предметы, чтобы увидеть прогресс.</div>'}
            </div>
          </section>

          <section class="panel col-6 level-card">
            <div class="level-top"><div><div class="level-badge">${stats.level}</div><h3>${levelTitle(stats.level)}</h3><p>${stats.points} баллов · ${stats.completed} закрытых задач</p></div><span class="achievement-medal">${icon('star')}</span></div>
            <div class="level-bar"><span style="width:${stats.levelPct}%"></span></div>
            <div class="level-meta"><span>уровень ${stats.level}</span><span>ещё ${nextLevelPoints} до уровня ${stats.level + 1}</span></div>
          </section>

          <section class="panel col-12">
            <div class="panel-head" style="padding:0 0 11px"><div><h2 class="panel-title">Достижения</h2><p class="panel-sub">Маленькие победы, которые мотивируют</p></div><span class="tasks-count">${achievementsList.filter(a => a.done).length} / ${achievementsList.length}</span></div>
            <div class="achievements-grid">
              ${achievementsList.map(a => `<div class="achievement-card ${a.done ? '' : 'is-locked'}"><span class="achievement-medal">${icon(a.icon)}</span><div><b>${a.title}</b><small>${a.desc}</small></div></div>`).join('')}
            </div>
          </section>
        </div>
      </div>
    `;
  }

  /* ---------------- Schedule ---------------- */
  function renderSchedule() {
    const days = [
      { i: 0, name: 'Понедельник', short: 'Пн' },
      { i: 1, name: 'Вторник', short: 'Вт' },
      { i: 2, name: 'Среда', short: 'Ср' },
      { i: 3, name: 'Четверг', short: 'Чт' },
      { i: 4, name: 'Пятница', short: 'Пт' },
      { i: 5, name: 'Суббота', short: 'Сб' }
    ];
    const jsDay = new Date().getDay();
    const current = jsDay === 0 ? -1 : jsDay - 1;
    const todayCount = state.schedule.filter(l => l.day === current).length;
    return `
      <div class="page">
        ${pageHead('Расписание', 'Пары, кабинеты и преподаватели на неделю', `
          <button class="btn btn-ghost" data-nav="calendar">${icon('calendar')} Календарь</button>
          <button class="btn btn-primary" data-action="add-lesson">${icon('plus')} Пара</button>
        `, 'учебная неделя')}

        <div class="schedule-toolbar">
          <span class="tasks-count">${state.schedule.length} пар в расписании · сегодня ${todayCount}</span>
          <span class="priority-tag priority-low">${icon('clock')} ${current >= 0 ? days[current].name : 'воскресенье'}</span>
        </div>

        <div class="schedule-week">
          ${days.map(d => {
            const lessons = state.schedule.filter(l => l.day === d.i).sort((a, b) => a.start.localeCompare(b.start));
            return `
              <section class="schedule-day ${d.i === current ? 'is-today' : ''}">
                <div class="schedule-day-head"><b>${d.short}</b><span>${d.i === current ? 'сегодня' : lessons.length ? `${lessons.length} пары` : '—'}</span></div>
                <div class="lesson-list">
                  ${lessons.length ? lessons.map(l => {
                    const sub = subjectById(l.subject);
                    return `<div class="lesson" style="--lesson-color:${sub?.color || '#71774B'}" data-action="edit-lesson" data-id="${l.id}">
                      <b>${escapeHTML(sub?.name || 'Предмет')}</b>
                      <small>${l.start}–${l.end} · ${escapeHTML(l.type)}${l.room ? ` · ${escapeHTML(l.room)}` : ''}</small>
                      <button class="lesson-del" data-action="delete-lesson" data-id="${l.id}" aria-label="Удалить пару">${icon('close')}</button>
                    </div>`;
                  }).join('') : `<div class="schedule-empty">нет пар</div>`}
                </div>
              </section>
            `;
          }).join('')}
        </div>
        <div class="schedule-note">${icon('leaf')} Расписание можно менять: нажмите на пару, чтобы отредактировать время, кабинет или тип занятия.</div>
      </div>
    `;
  }

  /* ---------------- Notes ---------------- */
  function renderNotes() {
    const q = ui.noteSearch.trim().toLowerCase();
    const notes = state.notes.filter(n => !q || `${n.title} ${n.text}`.toLowerCase().includes(q));
    return `
      <div class="page">
        ${pageHead('Заметки', 'Мысли, вопросы к зачёту и планы — всё рядом', `
          <button class="btn btn-primary" data-action="add-note">${icon('plus')} Заметка</button>
        `, 'личный блокнот')}

        <div class="notes-toolbar">
          <div class="notes-search">${icon('search')}<input type="search" id="noteSearch" data-filter="note-search" value="${escapeHTML(ui.noteSearch)}" placeholder="Поиск по заметкам…"></div>
          <span class="tasks-count">${notes.length} ${plural(notes.length, 'заметка', 'заметки', 'заметок')}</span>
        </div>

        <div class="notes-grid">
          ${notes.map(noteCard).join('')}
          <button class="add-note-card" data-action="add-note">${icon('plus')}<span>Новая заметка</span></button>
        </div>
        ${!notes.length ? `<div class="empty-state" style="margin-top:16px"><div class="empty-icon">${icon('note')}</div><h3>Заметок пока нет</h3><p>Запишите идею, вопрос или план — он не потеряется.</p><button class="btn btn-primary" data-action="add-note">${icon('plus')} Добавить заметку</button></div>` : ''}
      </div>
    `;
  }

  function noteCard(n) {
    return `
      <article class="note-card" style="--note-bg:${n.color};--note-accent:${n.accent}">
        <span class="note-pin"></span>
        <h3>${escapeHTML(n.title)}</h3>
        <p>${escapeHTML(n.text)}</p>
        <div class="note-card-foot"><span>${formatDate(n.updatedAt, { short: true })}</span><div class="note-actions"><button class="icon-btn" data-action="edit-note" data-id="${n.id}" aria-label="Редактировать заметку">${icon('edit')}</button><button class="icon-btn" data-action="delete-note" data-id="${n.id}" aria-label="Удалить заметку">${icon('trash')}</button></div></div>
      </article>
    `;
  }

  /* ---------------- Settings ---------------- */
  function renderSettings() {
    const theme = document.documentElement.dataset.theme;
    return `
      <div class="page">
        ${pageHead('Настройки', 'Профиль, оформление и сохранение данных', '', 'личный кабинет')}
        <div class="settings-layout">
          <div>
            <section class="panel settings-section">
              <h2>Профиль студента</h2>
              <p>Эти данные видны на главной странице и в подписи.</p>
              <form id="profileForm">
                <div class="form-grid">
                  <label class="field"><span>Имя</span><input name="name" value="${escapeHTML(state.profile.name)}" required maxlength="30"></label>
                  <label class="field"><span>Группа / курс</span><input name="group" value="${escapeHTML(state.profile.group)}" maxlength="40"></label>
                  <label class="field full"><span>ФИО для подписи</span><input name="fullName" value="${escapeHTML(state.profile.fullName)}" maxlength="70"></label>
                  <label class="field"><span>Цель дня, задач</span><input type="number" name="goal" min="1" max="12" value="${Number(state.profile.goal) || 3}"></label>
                </div>
                <div class="settings-actions"><button class="btn btn-primary" type="submit">${icon('check')} Сохранить профиль</button></div>
              </form>
            </section>

            <section class="panel settings-section">
              <h2>Оформление</h2>
              <p>Светлая тема — тёплая бумага. Тёмная — для вечерней работы.</p>
              <div class="theme-picker">
                <button class="theme-option ${theme === 'light' ? 'is-active' : ''}" data-action="set-theme" data-theme-choice="light"><span class="theme-preview"><span></span><span></span><span></span></span><span><b>Светлая</b><small>Pastel Earth</small></span></button>
                <button class="theme-option ${theme === 'dark' ? 'is-active' : ''}" data-action="set-theme" data-theme-choice="dark"><span class="theme-preview"><span></span><span></span><span></span></span><span><b>Тёмная</b><small>Dark Burgundy</small></span></button>
              </div>
              <div class="settings-actions">
                <button class="btn btn-ghost btn-sm" data-action="toggle-theme">${icon(theme === 'dark' ? 'sun' : 'moon')} Переключить тему</button>
              </div>
            </section>

            <section class="panel settings-section">
              <h2>Напоминания</h2>
              <p>Приложение подскажет о задачах, которые нужно сдать сегодня или завтра.</p>
              <div class="settings-actions">
                <button class="btn btn-ghost" data-action="enable-notifications">${icon('bell')} ${state.settings.notifications ? 'Напоминания включены' : 'Включить напоминания'}</button>
                <button class="btn btn-quiet btn-sm" data-action="test-reminder">${icon('play')} Проверить</button>
              </div>
            </section>

            <section class="panel settings-section">
              <h2>Данные</h2>
              <p>Все задачи хранятся в браузере. Можно сохранить резервную копию или перенести данные.</p>
              <div class="settings-actions">
                <button class="btn btn-ghost" data-action="export-data">${icon('download')} Экспорт JSON</button>
                <button class="btn btn-ghost" data-action="import-data">${icon('upload')} Импорт</button>
                <input type="file" id="importFile" accept=".json,application/json" hidden>
              </div>
            </section>

            <section class="panel settings-section danger-zone">
              <h2>Сброс</h2>
              <p>Вернуть демонстрационные данные. Текущие задачи и заметки будут удалены.</p>
              <div class="settings-actions"><button class="btn btn-danger" data-action="reset-data">${icon('trash')} Сбросить всё</button></div>
            </section>
          </div>

          <aside class="panel info-card">
            <div class="info-logo">${icon('logo')}</div>
            <h3>STUDYFLOW</h3>
            <p>Список задач студента · версия 1.0</p>
            <div class="info-row"><span>Автор</span><b>Хусаинова Азалия</b></div>
            <div class="info-row"><span>Год</span><b>2026</b></div>
            <div class="info-row"><span>Стек</span><b>HTML · CSS · JS</b></div>
            <div class="info-row"><span>Шрифты</span><b>Horta · Marinade</b></div>
            <div class="signature">сделано Хусаиновой Азалией<small>индивидуальный проект · 2026</small></div>
          </aside>
        </div>
      </div>
    `;
  }

  /* ---------------- Modals ---------------- */
  function openModal(html) {
    const root = $('#modalRoot');
    root.innerHTML = `<div class="modal-overlay" data-overlay>${html}</div>`;
    document.body.classList.add('no-scroll');
    requestAnimationFrame(() => root.querySelector('.modal-overlay')?.classList.add('is-open'));
    const first = root.querySelector('input, textarea, select');
    if (first) setTimeout(() => first.focus(), 120);
  }

  function closeModal() {
    const overlay = $('.modal-overlay');
    if (!overlay) return;
    overlay.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
    clearTimeout(modalTimer);
    modalTimer = setTimeout(() => { $('#modalRoot').innerHTML = ''; }, 220);
  }

  function openTaskModal(id = null, date = null) {
    const task = id ? taskById(id) : null;
    const dueDate = task?.due ? dateKey(task.due) : (date || todayISO());
    const dueTime = task?.due ? formatTime(task.due) : '18:00';
    const priority = task?.priority || 'mid';
    const title = task ? 'Редактировать задачу' : 'Новая задача';
    openModal(`
      <form class="modal modal--wide" id="taskForm" data-id="${task?.id || ''}">
        <div class="modal-head"><div><h2>${title}</h2><p>${task ? 'Измените детали и сохраните.' : 'Опишите, что нужно сделать, и когда сдать.'}</p></div><button class="modal-close" type="button" data-action="close-modal" aria-label="Закрыть">${icon('close')}</button></div>
        <div class="modal-body">
          <div class="form-grid">
            <label class="field full"><span>Название</span><input name="title" value="${escapeHTML(task?.title || '')}" placeholder="Например, лабораторная работа №5" required maxlength="100"></label>
            <label class="field"><span>Предмет</span><select name="subject">${state.subjects.map(s => `<option value="${s.id}" ${task?.subject === s.id ? 'selected' : ''}>${escapeHTML(s.name)}</option>`).join('')}<option value="" ${task && !task.subject ? 'selected' : ''}>Без предмета</option></select></label>
            <label class="field"><span>Дата сдачи</span><input type="date" name="date" value="${dueDate}" required></label>
            <label class="field"><span>Время</span><input type="time" name="time" value="${dueTime}"></label>
            <div class="field full"><span>Приоритет</span><div class="priority-picker">${[['low', 'Низкий', 'можно позже'], ['mid', 'Средний', 'обычный темп'], ['high', 'Высокий', 'срочно']].map(([v, l, d]) => `<button class="priority-option ${priority === v ? 'is-active' : ''}" type="button" data-action="pick-priority" data-value="${v}"><b>${l}</b><small>${d}</small></button>`).join('')}</div><input type="hidden" name="priority" id="taskPriority" value="${priority}"></div>
            <label class="field full"><span>Описание и заметка</span><textarea name="description" placeholder="Что нужно сделать, где найти материалы, на что обратить внимание…" maxlength="500">${escapeHTML(task?.description || '')}</textarea></label>
            <label class="check-line full"><input type="checkbox" name="important" ${task?.important ? 'checked' : ''}> Отметить как важное</label>
          </div>
        </div>
        <div class="modal-foot">
          ${task ? `<button class="btn btn-danger btn-sm" type="button" data-action="delete-task" data-id="${task.id}">${icon('trash')} Удалить</button>` : ''}
          <button class="btn btn-ghost" type="button" data-action="close-modal">Отмена</button>
          <button class="btn btn-primary" type="submit">${icon('check')} ${task ? 'Сохранить' : 'Добавить'}</button>
        </div>
      </form>
    `);
  }

  function openSubjectModal(id = null) {
    const s = id ? subjectById(id) : null;
    const color = s?.color || subjectPalette[state.subjects.length % subjectPalette.length];
    openModal(`
      <form class="modal" id="subjectForm" data-id="${s?.id || ''}">
        <div class="modal-head"><div><h2>${s ? 'Редактировать предмет' : 'Новый предмет'}</h2><p>Дисциплина, преподаватель и цвет в календаре.</p></div><button class="modal-close" type="button" data-action="close-modal">${icon('close')}</button></div>
        <div class="modal-body">
          <div class="form-grid">
            <label class="field full"><span>Название</span><input name="name" value="${escapeHTML(s?.name || '')}" placeholder="Например, Программирование" required maxlength="60"></label>
            <label class="field"><span>Преподаватель</span><input name="teacher" value="${escapeHTML(s?.teacher || '')}" placeholder="И. О. Фамилия" maxlength="60"></label>
            <label class="field"><span>Кабинет</span><input name="room" value="${escapeHTML(s?.room || '')}" placeholder="214" maxlength="12"></label>
            <label class="field"><span>Короткое имя</span><input name="short" value="${escapeHTML(s?.short || '')}" placeholder="ПР" maxlength="5"></label>
            <div class="field"><span>Цвет</span><div class="color-dots" id="subjectColors">${subjectPalette.map(c => `<button class="color-dot ${c === color ? 'is-active' : ''}" type="button" style="background:${c}" data-action="pick-color" data-value="${c}" aria-label="Цвет ${c}"></button>`).join('')}</div><input type="hidden" name="color" id="subjectColor" value="${color}"></div>
          </div>
        </div>
        <div class="modal-foot">${s ? `<button class="btn btn-danger btn-sm" type="button" data-action="delete-subject" data-id="${s.id}">${icon('trash')} Удалить</button>` : ''}<button class="btn btn-ghost" type="button" data-action="close-modal">Отмена</button><button class="btn btn-primary" type="submit">${icon('check')} Сохранить</button></div>
      </form>
    `);
  }

  function openNoteModal(id = null) {
    const n = id ? noteById(id) : null;
    const colors = ['#EBDFC7', '#DDE1C8', '#F0D8D8', '#D8E1D5', '#EFE4D6'];
    const color = n?.color || colors[state.notes.length % colors.length];
    const accent = n?.accent || '#71774B';
    openModal(`
      <form class="modal" id="noteForm" data-id="${n?.id || ''}">
        <div class="modal-head"><div><h2>${n ? 'Редактировать заметку' : 'Новая заметка'}</h2><p>Свободное поле для мыслей и планов.</p></div><button class="modal-close" type="button" data-action="close-modal">${icon('close')}</button></div>
        <div class="modal-body">
          <div class="form-grid">
            <label class="field full"><span>Заголовок</span><input name="title" value="${escapeHTML(n?.title || '')}" placeholder="О чём заметка?" required maxlength="80"></label>
            <label class="field full"><span>Текст</span><textarea name="text" class="note-editor" placeholder="Запишите идею, вопрос или план…" required maxlength="2000">${escapeHTML(n?.text || '')}</textarea></label>
            <div class="field full"><span>Цвет</span><div class="color-dots">${colors.map(c => `<button class="color-dot ${c === color ? 'is-active' : ''}" type="button" style="background:${c}" data-action="pick-note-color" data-value="${c}" aria-label="Цвет заметки"></button>`).join('')}</div><input type="hidden" name="color" id="noteColor" value="${color}"></div>
          </div>
        </div>
        <div class="modal-foot">${n ? `<button class="btn btn-danger btn-sm" type="button" data-action="delete-note" data-id="${n.id}">${icon('trash')} Удалить</button>` : ''}<button class="btn btn-ghost" type="button" data-action="close-modal">Отмена</button><button class="btn btn-primary" type="submit">${icon('check')} Сохранить</button></div>
      </form>
    `);
  }

  function openLessonModal(id = null, day = 0) {
    const l = id ? lessonById(id) : null;
    const dayValue = l ? l.day : day;
    const days = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
    openModal(`
      <form class="modal" id="lessonForm" data-id="${l?.id || ''}">
        <div class="modal-head"><div><h2>${l ? 'Редактировать пару' : 'Новая пара'}</h2><p>Добавьте занятие в недельное расписание.</p></div><button class="modal-close" type="button" data-action="close-modal">${icon('close')}</button></div>
        <div class="modal-body">
          <div class="form-grid">
            <label class="field"><span>День</span><select name="day">${days.map((d, i) => `<option value="${i}" ${dayValue === i ? 'selected' : ''}>${d}</option>`).join('')}</select></label>
            <label class="field"><span>Предмет</span><select name="subject">${state.subjects.map(s => `<option value="${s.id}" ${l?.subject === s.id ? 'selected' : ''}>${escapeHTML(s.name)}</option>`).join('')}</select></label>
            <label class="field"><span>Начало</span><input type="time" name="start" value="${l?.start || '08:30'}" required></label>
            <label class="field"><span>Конец</span><input type="time" name="end" value="${l?.end || '10:00'}" required></label>
            <label class="field"><span>Тип</span><select name="type">${['Лекция', 'Практика', 'Лабораторная', 'Семинар', 'Консультация', 'Зачёт', 'Экзамен'].map(t => `<option ${l?.type === t ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
            <label class="field"><span>Кабинет</span><input name="room" value="${escapeHTML(l?.room || '')}" placeholder="214" maxlength="12"></label>
          </div>
        </div>
        <div class="modal-foot">${l ? `<button class="btn btn-danger btn-sm" type="button" data-action="delete-lesson" data-id="${l.id}">${icon('trash')} Удалить</button>` : ''}<button class="btn btn-ghost" type="button" data-action="close-modal">Отмена</button><button class="btn btn-primary" type="submit">${icon('check')} Сохранить</button></div>
      </form>
    `);
  }

  function openConfirm({ title, text, confirmLabel = 'Удалить', action, id, danger = true }) {
    openModal(`
      <div class="modal modal--small">
        <div class="modal-head"><div><h2>${escapeHTML(title)}</h2></div><button class="modal-close" type="button" data-action="close-modal">${icon('close')}</button></div>
        <div class="modal-body"><p class="confirm-copy">${escapeHTML(text)}</p></div>
        <div class="modal-foot"><button class="btn btn-ghost" type="button" data-action="close-modal">Отмена</button><button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" type="button" data-action="${action}" data-id="${id || ''}">${escapeHTML(confirmLabel)}</button></div>
      </div>
    `);
  }

  /* ---------------- Actions ---------------- */
  function toggleTask(id) {
    const task = taskById(id);
    if (!task) return;
    task.done = !task.done;
    task.completedAt = task.done ? todayISO() : null;
    if (task.done) {
      state.progress.points = (Number(state.progress.points) || 0) + 10;
      const s = calculateStreak();
      state.progress.bestStreak = Math.max(Number(state.progress.bestStreak) || 0, s);
      toast('Задача закрыта', `${escapeHTML(task.title)} · +10 баллов`, 'check');
      confetti();
      if (completedToday() >= (Number(state.profile.goal) || 3)) {
        setTimeout(() => toast('Цель дня достигнута', 'Можно немного отдохнуть — вы это заслужили.', 'trophy'), 500);
      }
    } else {
      state.progress.points = Math.max(0, (Number(state.progress.points) || 0) - 10);
      toast('Задача возвращена', `«${escapeHTML(task.title)}» снова в работе.`, 'reset');
    }
    save();
    render();
  }

  function deleteTask(id) {
    const task = taskById(id);
    if (!task) return;
    openConfirm({
      title: 'Удалить задачу?',
      text: `«${task.title}» будет удалена без возможности восстановления.`,
      action: 'confirm-delete-task', id
    });
  }

  function openDeleteTask(id) {
    const task = taskById(id);
    if (!task) return;
    state.tasks = state.tasks.filter(t => t.id !== id);
    save(); closeModal(); render();
    toast('Задача удалена', 'Список стал немного легче.', 'trash');
  }

  function deleteSubject(id) {
    const s = subjectById(id);
    if (!s) return;
    const count = tasksBySubject(id).length;
    openConfirm({
      title: 'Удалить предмет?',
      text: count ? `Предмет «${s.name}» будет удалён. ${count} задач останутся без предмета.` : `Предмет «${s.name}» будет удалён.`,
      action: 'confirm-delete-subject', id
    });
  }

  function openDeleteSubject(id) {
    state.tasks.forEach(t => { if (t.subject === id) t.subject = ''; });
    state.schedule.forEach(l => { if (l.subject === id) l.subject = ''; });
    state.subjects = state.subjects.filter(s => s.id !== id);
    save(); closeModal(); render();
    toast('Предмет удалён', 'Задачи сохранены без привязки к предмету.', 'book');
  }

  function deleteNote(id) {
    const n = noteById(id);
    if (!n) return;
    openConfirm({ title: 'Удалить заметку?', text: `«${n.title}» будет удалена.`, action: 'confirm-delete-note', id });
  }

  function openDeleteNote(id) {
    state.notes = state.notes.filter(n => n.id !== id);
    save(); closeModal(); render();
    toast('Заметка удалена', '', 'note');
  }

  function deleteLesson(id) {
    const l = lessonById(id);
    if (!l) return;
    openConfirm({ title: 'Удалить пару?', text: 'Занятие исчезнет из недельного расписания.', action: 'confirm-delete-lesson', id });
  }

  function openDeleteLesson(id) {
    state.schedule = state.schedule.filter(l => l.id !== id);
    save(); closeModal(); render();
    toast('Пара удалена', 'Расписание обновлено.', 'clock');
  }

  function setTaskFilter(name, value) {
    if (name === 'search') ui.taskSearch = value;
    if (name === 'subject') ui.taskSubject = value;
    if (name === 'priority') ui.taskPriority = value;
    if (name === 'sort') ui.taskSort = value;
    if (name === 'note-search') ui.noteSearch = value;
    render(name === 'search' ? 'taskSearch' : name === 'note-search' ? 'noteSearch' : null);
  }

  function clearFilters() {
    ui.taskSearch = '';
    ui.taskSubject = 'all';
    ui.taskPriority = 'all';
    ui.taskStatus = 'all';
    render();
  }

  function toast(title, text = '', iconName = 'check', warn = false) {
    const root = $('#toastRoot');
    if (!root) return;
    const el = document.createElement('div');
    el.className = `toast ${warn ? 'is-warn' : ''}`;
    el.innerHTML = `<span class="toast-ico">${icon(iconName)}</span><div><b>${escapeHTML(title)}</b>${text ? `<p>${text}</p>` : ''}</div>`;
    root.appendChild(el);
    setTimeout(() => { el.classList.add('is-out'); setTimeout(() => el.remove(), 260); }, 3600);
  }

  function confetti() {
    const root = $('#confettiLayer');
    if (!root) return;
    const colors = ['#71774B', '#85383E', '#D7CAB7', '#B88A4B', '#A6AE76'];
    for (let i = 0; i < 18; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti';
      piece.style.left = `${30 + Math.random() * 40}%`;
      piece.style.top = `${20 + Math.random() * 20}%`;
      piece.style.background = colors[i % colors.length];
      piece.style.setProperty('--dx', `${(Math.random() - .5) * 240}px`);
      piece.style.setProperty('--rot', `${Math.random() * 720}deg`);
      piece.style.animationDelay = `${Math.random() * .15}s`;
      root.appendChild(piece);
      setTimeout(() => piece.remove(), 1500);
    }
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `studyflow-backup-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Резервная копия', 'Файл JSON сохранён на устройство.', 'download');
  }

  function importData(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!parsed || !Array.isArray(parsed.tasks) || !Array.isArray(parsed.subjects)) throw new Error('Неверный формат');
        state = {
          ...defaultState(),
          ...parsed,
          profile: { ...defaultState().profile, ...(parsed.profile || {}) },
          settings: { ...defaultState().settings, ...(parsed.settings || {}) },
          progress: { ...defaultState().progress, ...(parsed.progress || {}) }
        };
        save();
        applyTheme(state.settings.theme || 'light', false);
        render();
        toast('Данные загружены', 'Задачи, предметы и заметки восстановлены.', 'upload');
      } catch (error) {
        toast('Не удалось импортировать', 'Проверьте, что выбран файл резервной копии STUDYFLOW.', 'alert', true);
      }
    };
    reader.readAsText(file);
  }

  function enableNotifications() {
    if (!('Notification' in window)) {
      toast('Уведомления недоступны', 'Браузер не поддерживает системные уведомления. Напоминания будут показываться внутри приложения.', 'alert', true);
      return;
    }
    if (Notification.permission === 'granted') {
      state.settings.notifications = true; save(); render();
      toast('Напоминания включены', 'Мы сообщим о ближайших дедлайнах.', 'bell');
      return;
    }
    Notification.requestPermission().then(permission => {
      state.settings.notifications = permission === 'granted'; save(); render();
      if (permission === 'granted') toast('Напоминания включены', 'Разрешение получено.', 'bell');
      else toast('Напоминания отключены', 'Можно включить позже в настройках браузера.', 'bell', true);
    });
  }

  function testReminder() {
    const task = state.tasks.filter(t => !t.done).sort((a, b) => new Date(a.due || 0) - new Date(b.due || 0))[0];
    if (!task) { toast('Нет активных задач', 'Добавьте задачу с дедлайном.', 'bell'); return; }
    const text = `«${task.title}» — ${dueLabel(task)}.`;
    toast('Напоминание о дедлайне', text, 'bell', true);
    if (state.settings.notifications && 'Notification' in window && Notification.permission === 'granted') {
      try { new Notification('STUDYFLOW · дедлайн', { body: text }); } catch (e) { /* noop */ }
    }
  }

  function checkUpcomingReminders() {
    const urgent = state.tasks.filter(t => !t.done && t.due && (isOverdue(t) || daysUntil(t.due) === 0));
    if (!urgent.length) return;
    const first = urgent.sort((a, b) => new Date(a.due) - new Date(b.due))[0];
    setTimeout(() => {
      toast('Не забудьте про дедлайн', `«${first.title}» — ${dueLabel(first)}.`, 'bell', true);
    }, 1600);
  }

  /* ---------------- Pomodoro ---------------- */
  function togglePomodoro() {
    pomodoro.running = !pomodoro.running;
    if (pomodoro.running) {
      pomodoro.timer = setInterval(() => {
        if (pomodoro.remaining > 0) {
          pomodoro.remaining--;
          updatePomodoroView();
        } else {
          clearInterval(pomodoro.timer);
          pomodoro.running = false;
          pomodoro.timer = null;
          toast('Помидор завершён', pomodoro.mode === 'work' ? 'Сделайте короткий перерыв.' : 'Можно возвращаться к учёбе.', 'timer');
          pomodoro.mode = pomodoro.mode === 'work' ? 'break' : 'work';
          pomodoro.total = (pomodoro.mode === 'work' ? 25 : 5) * 60;
          pomodoro.remaining = pomodoro.total;
          updatePomodoroView();
        }
      }, 1000);
    } else {
      clearInterval(pomodoro.timer);
      pomodoro.timer = null;
    }
    updatePomodoroView();
  }

  function resetPomodoro() {
    clearInterval(pomodoro.timer);
    pomodoro.running = false;
    pomodoro.timer = null;
    pomodoro.total = (pomodoro.mode === 'work' ? 25 : 5) * 60;
    pomodoro.remaining = pomodoro.total;
    updatePomodoroView();
  }

  function updatePomodoroView() {
    const time = $('#pomoTime');
    if (time) time.textContent = formatTimer(pomodoro.remaining);
    const bar = $('#pomoBar');
    if (bar) bar.style.width = `${Math.round(((pomodoro.total - pomodoro.remaining) / pomodoro.total) * 100)}%`;
    const mode = $('#pomoMode');
    if (mode) mode.textContent = pomodoro.mode === 'work' ? 'учёба 25 мин' : 'перерыв 5 мин';
    const btn = $('[data-action="pomo-toggle"]');
    if (btn) btn.innerHTML = `${icon(pomodoro.running ? 'pause' : 'play')} ${pomodoro.running ? 'Пауза' : 'Старт'}`;
  }

  /* ---------------- Search ---------------- */
  function renderSearchResults(query) {
    const pop = $('#searchPopover');
    if (!pop) return;
    const q = query.trim().toLowerCase();
    if (!q) { pop.classList.remove('is-open'); pop.innerHTML = ''; return; }
    const tasks = state.tasks.filter(t => [t.title, t.description, subjectName(t.subject)].join(' ').toLowerCase().includes(q)).slice(0, 4);
    const subjects = state.subjects.filter(s => s.name.toLowerCase().includes(q)).slice(0, 2);
    const notes = state.notes.filter(n => `${n.title} ${n.text}`.toLowerCase().includes(q)).slice(0, 2);
    const html = `
      ${tasks.length ? `<div class="filter-label" style="padding:4px 9px 2px">Задачи</div>${tasks.map(t => `<button class="search-result" data-action="search-go" data-type="task" data-id="${t.id}"><span class="result-ico">${icon('tasks')}</span><span><b>${escapeHTML(t.title)}</b><small>${escapeHTML(subjectName(t.subject))} · ${dueLabel(t)}</small></span></button>`).join('')}` : ''}
      ${subjects.length ? `<div class="filter-label" style="padding:4px 9px 2px">Предметы</div>${subjects.map(s => `<button class="search-result" data-action="search-go" data-type="subject" data-id="${s.id}"><span class="result-ico">${icon('book')}</span><span><b>${escapeHTML(s.name)}</b><small>${escapeHTML(s.teacher || '')}</small></span></button>`).join('')}` : ''}
      ${notes.length ? `<div class="filter-label" style="padding:4px 9px 2px">Заметки</div>${notes.map(n => `<button class="search-result" data-action="search-go" data-type="note" data-id="${n.id}"><span class="result-ico">${icon('note')}</span><span><b>${escapeHTML(n.title)}</b><small>${escapeHTML(n.text.slice(0, 45))}</small></span></button>`).join('')}` : ''}
      ${!tasks.length && !subjects.length && !notes.length ? '<div class="search-empty">Ничего не найдено. Попробуйте другой запрос.</div>' : ''}
    `;
    pop.innerHTML = html;
    pop.classList.add('is-open');
  }

  /* ---------------- Events ---------------- */
  document.addEventListener('click', event => {
    const nav = event.target.closest('[data-nav]');
    if (nav) {
      event.preventDefault();
      ui.page = nav.dataset.nav;
      if (location.hash !== `#${ui.page}`) history.replaceState(null, '', `#${ui.page}`);
      $('#sidebar')?.classList.remove('is-open');
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const actionEl = event.target.closest('[data-action]');
    if (!actionEl) {
      if (!event.target.closest('.topbar-search')) $('#searchPopover')?.classList.remove('is-open');
      return;
    }
    const action = actionEl.dataset.action;
    const id = actionEl.dataset.id;

    if (action === 'add-task') { event.preventDefault(); openTaskModal(null, actionEl.dataset.date || null); return; }
    if (action === 'edit-task') { event.preventDefault(); openTaskModal(id); return; }
    if (action === 'toggle-task') { event.preventDefault(); toggleTask(id); return; }
    if (action === 'delete-task') { event.preventDefault(); deleteTask(id); return; }
    if (action === 'confirm-delete-task') { event.preventDefault(); openDeleteTask(id); return; }
    if (action === 'close-modal') { event.preventDefault(); closeModal(); return; }
    if (action === 'pick-priority') {
      event.preventDefault();
      const form = actionEl.closest('form');
      if (form) {
        form.querySelector('#taskPriority').value = actionEl.dataset.value;
        $$('.priority-option', form).forEach(el => el.classList.toggle('is-active', el === actionEl));
      }
      return;
    }
    if (action === 'pick-color') {
      event.preventDefault();
      const form = actionEl.closest('form');
      if (form) {
        form.querySelector('#subjectColor').value = actionEl.dataset.value;
        $$('.color-dot', form).forEach(el => el.classList.toggle('is-active', el === actionEl));
      }
      return;
    }
    if (action === 'pick-note-color') {
      event.preventDefault();
      const form = actionEl.closest('form');
      if (form) {
        form.querySelector('#noteColor').value = actionEl.dataset.value;
        $$('.color-dot', form).forEach(el => el.classList.toggle('is-active', el === actionEl));
      }
      return;
    }
    if (action === 'add-subject') { event.preventDefault(); openSubjectModal(); return; }
    if (action === 'edit-subject') { event.preventDefault(); openSubjectModal(id); return; }
    if (action === 'delete-subject') { event.preventDefault(); deleteSubject(id); return; }
    if (action === 'confirm-delete-subject') { event.preventDefault(); openDeleteSubject(id); return; }
    if (action === 'subject-filter') { event.preventDefault(); ui.taskSubject = id; ui.page = 'tasks'; ui.taskStatus = 'all'; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (action === 'filter-status') { event.preventDefault(); ui.taskStatus = actionEl.dataset.value; render(); return; }
    if (action === 'clear-filters') { event.preventDefault(); clearFilters(); return; }
    if (action === 'cal-prev') { event.preventDefault(); ui.calMonth = new Date(ui.calMonth.getFullYear(), ui.calMonth.getMonth() - 1, 1); render(); return; }
    if (action === 'cal-next') { event.preventDefault(); ui.calMonth = new Date(ui.calMonth.getFullYear(), ui.calMonth.getMonth() + 1, 1); render(); return; }
    if (action === 'cal-today') { event.preventDefault(); ui.calMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1); ui.calSelected = todayISO(); render(); return; }
    if (action === 'cal-select') {
      event.preventDefault();
      ui.calSelected = actionEl.dataset.date;
      const d = parseDay(ui.calSelected);
      if (d) ui.calMonth = new Date(d.getFullYear(), d.getMonth(), 1);
      render();
      return;
    }
    if (action === 'add-note') { event.preventDefault(); openNoteModal(); return; }
    if (action === 'edit-note') { event.preventDefault(); openNoteModal(id); return; }
    if (action === 'delete-note') { event.preventDefault(); deleteNote(id); return; }
    if (action === 'confirm-delete-note') { event.preventDefault(); openDeleteNote(id); return; }
    if (action === 'add-lesson') { event.preventDefault(); openLessonModal(null, new Date().getDay() === 0 ? 0 : new Date().getDay() - 1); return; }
    if (action === 'edit-lesson') { event.preventDefault(); openLessonModal(id); return; }
    if (action === 'delete-lesson') { event.preventDefault(); event.stopPropagation(); deleteLesson(id); return; }
    if (action === 'confirm-delete-lesson') { event.preventDefault(); openDeleteLesson(id); return; }
    if (action === 'set-theme') { event.preventDefault(); applyTheme(actionEl.dataset.themeChoice); render(); return; }
    if (action === 'toggle-theme') { event.preventDefault(); applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); render(); return; }
    if (action === 'pomo-toggle') { event.preventDefault(); togglePomodoro(); return; }
    if (action === 'pomo-reset') { event.preventDefault(); resetPomodoro(); return; }
    if (action === 'export-data') { event.preventDefault(); exportData(); return; }
    if (action === 'import-data') { event.preventDefault(); $('#importFile')?.click(); return; }
    if (action === 'enable-notifications') { event.preventDefault(); enableNotifications(); return; }
    if (action === 'test-reminder') { event.preventDefault(); testReminder(); return; }
    if (action === 'reset-data') {
      event.preventDefault();
      openConfirm({ title: 'Сбросить все данные?', text: 'Демонстрационные задачи, предметы и заметки будут восстановлены. Это действие нельзя отменить.', confirmLabel: 'Сбросить', action: 'confirm-reset', danger: true });
      return;
    }
    if (action === 'confirm-reset') {
      event.preventDefault();
      state = defaultState();
      save();
      applyTheme(state.settings.theme || 'light', false);
      ui.page = 'dashboard';
      closeModal(); render();
      toast('Данные сброшены', 'Восстановлены демонстрационные записи.', 'reset');
      return;
    }
    if (action === 'search-go') {
      event.preventDefault();
      const type = actionEl.dataset.type;
      $('#searchPopover')?.classList.remove('is-open');
      if (type === 'task') openTaskModal(id);
      if (type === 'subject') { ui.taskSubject = id; ui.page = 'tasks'; render(); }
      if (type === 'note') openNoteModal(id);
      return;
    }
  });

  document.addEventListener('submit', event => {
    const form = event.target;
    if (form.id === 'taskForm') {
      event.preventDefault();
      const data = new FormData(form);
      const id = form.dataset.id;
      const title = String(data.get('title') || '').trim();
      if (!title) return;
      const dueDate = String(data.get('date') || todayISO());
      const dueTime = String(data.get('time') || '23:59');
      const payload = {
        title,
        subject: String(data.get('subject') || ''),
        priority: String(data.get('priority') || 'mid'),
        due: `${dueDate}T${dueTime}`,
        description: String(data.get('description') || '').trim(),
        important: data.get('important') === 'on'
      };
      if (id) {
        const task = taskById(id);
        if (task) Object.assign(task, payload);
        toast('Задача обновлена', 'Изменения сохранены.', 'check');
      } else {
        state.tasks.unshift({ id: uid('t'), ...payload, done: false, createdAt: new Date().toISOString() });
        toast('Задача добавлена', 'Она появилась в вашем списке.', 'plus');
      }
      save(); closeModal(); render();
      return;
    }
    if (form.id === 'subjectForm') {
      event.preventDefault();
      const data = new FormData(form);
      const id = form.dataset.id;
      const name = String(data.get('name') || '').trim();
      if (!name) return;
      const payload = {
        name,
        teacher: String(data.get('teacher') || '').trim(),
        room: String(data.get('room') || '').trim(),
        short: String(data.get('short') || '').trim() || name.slice(0, 2).toUpperCase(),
        color: String(data.get('color') || '#71774B')
      };
      if (id) {
        const s = subjectById(id); if (s) Object.assign(s, payload);
        toast('Предмет обновлён', 'Данные сохранены.', 'book');
      } else {
        state.subjects.push({ id: uid('s'), ...payload });
        toast('Предмет добавлен', 'Теперь можно привязывать к нему задачи.', 'book');
      }
      save(); closeModal(); render();
      return;
    }
    if (form.id === 'noteForm') {
      event.preventDefault();
      const data = new FormData(form);
      const id = form.dataset.id;
      const title = String(data.get('title') || '').trim();
      const text = String(data.get('text') || '').trim();
      if (!title || !text) return;
      const palette = { '#EBDFC7': '#B88A4B', '#DDE1C8': '#71774B', '#F0D8D8': '#85383E', '#D8E1D5': '#5F6B5A', '#EFE4D6': '#8A6C4F' };
      const color = String(data.get('color') || '#EBDFC7');
      const payload = { title, text, color, accent: palette[color] || '#71774B', updatedAt: todayISO() };
      if (id) {
        const n = noteById(id); if (n) Object.assign(n, payload);
        toast('Заметка обновлена', 'Текст сохранён.', 'note');
      } else {
        state.notes.unshift({ id: uid('n'), ...payload });
        toast('Заметка добавлена', 'Мысль не потеряется.', 'note');
      }
      save(); closeModal(); render();
      return;
    }
    if (form.id === 'lessonForm') {
      event.preventDefault();
      const data = new FormData(form);
      const id = form.dataset.id;
      const payload = {
        day: Number(data.get('day') || 0),
        subject: String(data.get('subject') || ''),
        start: String(data.get('start') || '08:30'),
        end: String(data.get('end') || '10:00'),
        type: String(data.get('type') || 'Лекция'),
        room: String(data.get('room') || '').trim()
      };
      if (id) {
        const l = lessonById(id); if (l) Object.assign(l, payload);
        toast('Пара обновлена', 'Расписание сохранено.', 'clock');
      } else {
        state.schedule.push({ id: uid('l'), ...payload });
        toast('Пара добавлена', 'Она появилась в расписании.', 'clock');
      }
      save(); closeModal(); render();
      return;
    }
    if (form.id === 'profileForm') {
      event.preventDefault();
      const data = new FormData(form);
      state.profile.name = String(data.get('name') || 'Студент').trim() || 'Студент';
      state.profile.group = String(data.get('group') || '').trim();
      state.profile.fullName = String(data.get('fullName') || state.profile.fullName).trim();
      state.profile.goal = Math.max(1, Math.min(12, Number(data.get('goal')) || 3));
      save(); render();
      toast('Профиль сохранён', 'Данные обновлены на главной странице.', 'check');
    }
  });

  document.addEventListener('input', event => {
    const el = event.target;
    if (el.matches('[data-filter="search"]')) setTaskFilter('search', el.value);
    if (el.matches('[data-filter="note-search"]')) setTaskFilter('note-search', el.value);
    if (el.id === 'globalSearch') renderSearchResults(el.value);
  });

  document.addEventListener('change', event => {
    const el = event.target;
    if (el.matches('[data-filter="subject"]')) setTaskFilter('subject', el.value);
    if (el.matches('[data-filter="priority"]')) setTaskFilter('priority', el.value);
    if (el.matches('[data-filter="sort"]')) setTaskFilter('sort', el.value);
    if (el.id === 'importFile' && el.files?.[0]) importData(el.files[0]);
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeModal();
      $('#searchPopover')?.classList.remove('is-open');
      $('#sidebar')?.classList.remove('is-open');
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      $('#globalSearch')?.focus();
    }
  });

  // Клик по фону модального окна
  document.addEventListener('mousedown', event => {
    if (event.target.matches('[data-overlay]')) {
      // не закрываем, если клик начался внутри окна
      if (!event.target.closest('.modal')) closeModal();
    }
  });

  // Мобильное меню и клик вне его
  $('#menuBtn')?.addEventListener('click', event => {
    event.stopPropagation();
    $('#sidebar')?.classList.toggle('is-open');
  });
  document.addEventListener('click', event => {
    const sidebar = $('#sidebar');
    if (!sidebar?.classList.contains('is-open')) return;
    if (event.target.closest('#sidebar') || event.target.closest('#menuBtn')) return;
    sidebar.classList.remove('is-open');
  });

  $('#themeBtn')?.addEventListener('click', () => {
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
    render();
  });
  $('#reminderBtn')?.addEventListener('click', testReminder);

  // Инициализация
  function init() {
    const pages = ['dashboard', 'tasks', 'calendar', 'subjects', 'schedule', 'stats', 'notes', 'settings'];
    const hashPage = location.hash.replace('#', '');
    if (pages.includes(hashPage)) ui.page = hashPage;
    const savedTheme = state.settings.theme || 'light';
    applyTheme(savedTheme, false);
    render();
    checkUpcomingReminders();
    window.addEventListener('hashchange', () => {
      const next = location.hash.replace('#', '');
      if (pages.includes(next) && next !== ui.page) {
        ui.page = next;
        render();
        window.scrollTo({ top: 0 });
      }
    });
    setInterval(() => {
      if (state.tasks.some(t => isOverdue(t))) updateChrome();
    }, 60000);
  }

  init();
})();

const todayKey = `siuu-hq-${new Date().toISOString().slice(0, 10)}`;
const defaultTasks = [
  { title: 'Morning mobility and 20 pushups', category: 'Fitness', done: false },
  { title: 'Drink water before phone scrolling', category: 'Fitness', done: false },
  { title: 'One 25-minute study sprint', category: 'Study', done: false },
  { title: 'Revise yesterday\'s weak topic', category: 'Study', done: false },
  { title: 'Finish the most important task first', category: 'Productivity', done: false },
  { title: '10-minute room/reset cleanup', category: 'Productivity', done: false },
  { title: 'Night review: win, lesson, promise', category: 'Mindset', done: false }
];
const quotes = [
  'Talent opens the door. Discipline keeps you inside.',
  'Make the next rep clean. Make the next choice elite.',
  'You do not need motivation when your standard is non-negotiable.',
  'Small daily wins become a champion identity.',
  'Rest like a pro, study like a pro, train like a pro.'
];
const state = JSON.parse(localStorage.getItem(todayKey)) || { tasks: defaultTasks, fields: {}, focusSeconds: 25 * 60 };
const $ = (id) => document.getElementById(id);
const save = () => localStorage.setItem(todayKey, JSON.stringify(state));
function renderTasks() {
  const list = $('taskList');
  list.innerHTML = '';
  state.tasks.forEach((task, index) => {
    const node = $('taskTemplate').content.cloneNode(true);
    const item = node.querySelector('.task-item');
    const checkbox = node.querySelector('input');
    checkbox.checked = task.done;
    item.classList.toggle('done', task.done);
    node.querySelector('.task-title').textContent = task.title;
    node.querySelector('.task-category').textContent = task.category;
    checkbox.addEventListener('change', () => { state.tasks[index].done = checkbox.checked; save(); render(); });
    list.appendChild(node);
  });
}
function renderScores() {
  const total = state.tasks.length;
  const done = state.tasks.filter((task) => task.done).length;
  const percent = total ? Math.round((done / total) * 100) : 0;
  $('championScore').textContent = `${percent}%`;
  $('scoreBar').style.width = `${percent}%`;
  ['Fitness', 'Study', 'Productivity'].forEach((category) => {
    const tasks = state.tasks.filter((task) => task.category === category);
    const complete = tasks.filter((task) => task.done).length;
    $(`${category.toLowerCase()}Score`).textContent = `${complete}/${tasks.length}`;
  });
}
function renderTimer() {
  const minutes = Math.floor(state.focusSeconds / 60).toString().padStart(2, '0');
  const seconds = (state.focusSeconds % 60).toString().padStart(2, '0');
  $('timerDisplay').textContent = `${minutes}:${seconds}`;
}
function renderFields() {
  document.querySelectorAll('input[id], textarea[id]').forEach((field) => {
    if (field.type !== 'checkbox') field.value = state.fields[field.id] || '';
  });
}
function render() { renderTasks(); renderScores(); renderTimer(); }
let timer;
$('startTimer').addEventListener('click', () => {
  clearInterval(timer);
  timer = setInterval(() => {
    state.focusSeconds = Math.max(0, state.focusSeconds - 1);
    if (state.focusSeconds === 0) clearInterval(timer);
    save(); renderTimer();
  }, 1000);
});
$('pauseTimer').addEventListener('click', () => clearInterval(timer));
$('resetTimer').addEventListener('click', () => { clearInterval(timer); state.focusSeconds = 25 * 60; save(); renderTimer(); });
$('coachTalk').addEventListener('click', () => { $('coachQuote').textContent = quotes[Math.floor(Math.random() * quotes.length)]; });
$('addTask').addEventListener('click', () => {
  const title = prompt('What mission should the coach add?');
  if (!title) return;
  const category = prompt('Category: Fitness, Study, Productivity, or Mindset?', 'Productivity') || 'Productivity';
  state.tasks.push({ title, category, done: false });
  save(); render();
});
$('resetDay').addEventListener('click', () => {
  if (!confirm('Reset all missions and logs for today?')) return;
  localStorage.removeItem(todayKey);
  location.reload();
});
document.querySelectorAll('input[id], textarea[id]').forEach((field) => {
  if (field.type !== 'checkbox') field.addEventListener('input', () => { state.fields[field.id] = field.value; save(); });
});
renderFields();
render();

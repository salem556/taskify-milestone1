// ---------- Types ----------
type Priority = 'low' | 'medium' | 'high';
interface Task {
  name: string;
  date: string; // yyyy-mm-dd
  time: string; // hh:mm
  priority: Priority;
}

// ---------- Small DOM helpers ----------
function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Element #${id} not found`);
  return el as T;
}

function optById<T extends HTMLElement>(id: string): T | null {
  return (document.getElementById(id) as T | null) ?? null;
}

// ---------- Session helpers ----------
function getCurrentUser(): string | null { return sessionStorage.getItem('currentUser'); }
function setCurrentUser(email: string): void { sessionStorage.setItem('currentUser', email); }
function clearCurrentUser(): void { sessionStorage.removeItem('currentUser'); }

// ---------- Task storage ----------
function taskKey(email: string): string { return `tasks:${email}`; }

function loadTasks(email: string): Task[] {
  const raw = localStorage.getItem(taskKey(email));
  try { return raw ? (JSON.parse(raw) as Task[]) : []; } catch { return []; }
}

function saveTasks(email: string, tasks: Task[]): void {
  localStorage.setItem(taskKey(email), JSON.stringify(tasks));
}

function renderTasks(tasks: Task[]): void {
  const ul = optById<HTMLUListElement>('taskList');
  if (!ul) return;
  ul.innerHTML = '';
  tasks.forEach((t, i) => {
    const li = document.createElement('li');
    li.textContent = `${t.name} - ${t.date} @ ${t.time} [${t.priority}]`;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'Delete';
    btn.style.marginLeft = '8px';
    btn.dataset.index = String(i);
    btn.classList.add('deleteTask');

    li.appendChild(btn);
    ul.appendChild(li);
  });
}

// ---------- On load ----------
document.addEventListener('DOMContentLoaded', () => {
  // Focus email if present
  optById<HTMLInputElement>('email')?.focus();

  // If already logged in this session, show tasks
  const user = getCurrentUser();
  const loginFormEl = optById<HTMLFormElement>('loginForm');
  const taskSectionEl = optById<HTMLElement>('taskSection');

  if (user && loginFormEl && taskSectionEl) {
    loginFormEl.style.display = 'none';
    taskSectionEl.style.display = 'block';
    renderTasks(loadTasks(user));
    optById<HTMLInputElement>('taskName')?.focus();
  }
});

// ---------- Login ----------
const loginForm = optById<HTMLFormElement>('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', (event: SubmitEvent) => {
    event.preventDefault();

    const email = byId<HTMLInputElement>('email').value.trim();
    const password = byId<HTMLInputElement>('password').value;
    const loginError = byId<HTMLElement>('loginerror');

    if (!email || !password) {
      loginError.textContent = 'Please fill in both fields.';
      return;
    }

    if (localStorage.getItem(email) === password) {
      setCurrentUser(email);
      loginForm.style.display = 'none';
      const taskSection = byId<HTMLElement>('taskSection');
      taskSection.style.display = 'block';
      renderTasks(loadTasks(email));
      byId<HTMLInputElement>('taskName').focus();
    } else {
      loginError.textContent = 'Invalid email or password.';
    }
  });
}

// ---------- Task add ----------
const taskForm = optById<HTMLFormElement>('taskForm');
if (taskForm) {
  taskForm.addEventListener('submit', (event: SubmitEvent) => {
    event.preventDefault();

    const name = byId<HTMLInputElement>('taskName').value.trim();
    const date = byId<HTMLInputElement>('taskDate').value;
    const time = byId<HTMLInputElement>('taskTime').value;
    const priority = byId<HTMLSelectElement>('taskPriority').value as Priority;

    if (!name || !date || !time) {
      alert('Please complete all fields before submitting.');
      return;
    }

    const user = getCurrentUser();
    if (!user) return;

    const tasks = loadTasks(user);
    tasks.push({ name, date, time, priority });
    saveTasks(user, tasks);
    renderTasks(tasks);

    taskForm.reset();
    byId<HTMLInputElement>('taskName').focus();
  });
}

// ---------- Task delete (event delegation) ----------
const taskListEl = optById<HTMLUListElement>('taskList');
if (taskListEl) {
  taskListEl.addEventListener('click', (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    if (!target.classList.contains('deleteTask')) return;

    const user = getCurrentUser();
    if (!user) return;

    const idxStr = (target as HTMLButtonElement).dataset.index;
    const idx = idxStr ? Number(idxStr) : NaN;
    if (Number.isNaN(idx)) return;

    const tasks = loadTasks(user);
    tasks.splice(idx, 1);
    saveTasks(user, tasks);
    renderTasks(tasks);
  });
}

// ---------- Optional logout ----------
const logoutBtn = optById<HTMLButtonElement>('logoutBtn');
if (logoutBtn) {
  logoutBtn.addEventListener('click', () => {
    clearCurrentUser();
    optById<HTMLElement>('taskSection')?.style.setProperty('display', 'none');
    optById<HTMLFormElement>('loginForm')?.style.setProperty('display', 'block');
    optById<HTMLInputElement>('email')?.focus();
  });
}

// ---------- Small DOM helpers ----------
function byId(id) {
    var el = document.getElementById(id);
    if (!el)
        throw new Error("Element #".concat(id, " not found"));
    return el;
}
function optById(id) {
    var _a;
    return (_a = document.getElementById(id)) !== null && _a !== void 0 ? _a : null;
}
// ---------- Session helpers ----------
function getCurrentUser() { return sessionStorage.getItem('currentUser'); }
function setCurrentUser(email) { sessionStorage.setItem('currentUser', email); }
function clearCurrentUser() { sessionStorage.removeItem('currentUser'); }
// ---------- Task storage ----------
function taskKey(email) { return "tasks:".concat(email); }
function loadTasks(email) {
    var raw = localStorage.getItem(taskKey(email));
    try {
        return raw ? JSON.parse(raw) : [];
    }
    catch (_a) {
        return [];
    }
}
function saveTasks(email, tasks) {
    localStorage.setItem(taskKey(email), JSON.stringify(tasks));
}
function renderTasks(tasks) {
    var ul = optById('taskList');
    if (!ul)
        return;
    ul.innerHTML = '';
    tasks.forEach(function (t, i) {
        var li = document.createElement('li');
        li.textContent = "".concat(t.name, " - ").concat(t.date, " @ ").concat(t.time, " [").concat(t.priority, "]");
        var btn = document.createElement('button');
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
document.addEventListener('DOMContentLoaded', function () {
    var _a, _b;
    // Focus email if present
    (_a = optById('email')) === null || _a === void 0 ? void 0 : _a.focus();
    // If already logged in this session, show tasks
    var user = getCurrentUser();
    var loginFormEl = optById('loginForm');
    var taskSectionEl = optById('taskSection');
    if (user && loginFormEl && taskSectionEl) {
        loginFormEl.style.display = 'none';
        taskSectionEl.style.display = 'block';
        renderTasks(loadTasks(user));
        (_b = optById('taskName')) === null || _b === void 0 ? void 0 : _b.focus();
    }
});
// ---------- Login ----------
var loginForm = optById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var email = byId('email').value.trim();
        var password = byId('password').value;
        var loginError = byId('loginerror');
        if (!email || !password) {
            loginError.textContent = 'Please fill in both fields.';
            return;
        }
        if (localStorage.getItem(email) === password) {
            setCurrentUser(email);
            loginForm.style.display = 'none';
            var taskSection = byId('taskSection');
            taskSection.style.display = 'block';
            renderTasks(loadTasks(email));
            byId('taskName').focus();
        }
        else {
            loginError.textContent = 'Invalid email or password.';
        }
    });
}
// ---------- Task add ----------
var taskForm = optById('taskForm');
if (taskForm) {
    taskForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var name = byId('taskName').value.trim();
        var date = byId('taskDate').value;
        var time = byId('taskTime').value;
        var priority = byId('taskPriority').value;
        if (!name || !date || !time) {
            alert('Please complete all fields before submitting.');
            return;
        }
        var user = getCurrentUser();
        if (!user)
            return;
        var tasks = loadTasks(user);
        tasks.push({ name: name, date: date, time: time, priority: priority });
        saveTasks(user, tasks);
        renderTasks(tasks);
        taskForm.reset();
        byId('taskName').focus();
    });
}
// ---------- Task delete (event delegation) ----------
var taskListEl = optById('taskList');
if (taskListEl) {
    taskListEl.addEventListener('click', function (e) {
        var target = e.target;
        if (!target)
            return;
        if (!target.classList.contains('deleteTask'))
            return;
        var user = getCurrentUser();
        if (!user)
            return;
        var idxStr = target.dataset.index;
        var idx = idxStr ? Number(idxStr) : NaN;
        if (Number.isNaN(idx))
            return;
        var tasks = loadTasks(user);
        tasks.splice(idx, 1);
        saveTasks(user, tasks);
        renderTasks(tasks);
    });
}
// ---------- Optional logout ----------
var logoutBtn = optById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', function () {
        var _a, _b, _c;
        clearCurrentUser();
        (_a = optById('taskSection')) === null || _a === void 0 ? void 0 : _a.style.setProperty('display', 'none');
        (_b = optById('loginForm')) === null || _b === void 0 ? void 0 : _b.style.setProperty('display', 'block');
        (_c = optById('email')) === null || _c === void 0 ? void 0 : _c.focus();
    });
}

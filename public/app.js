import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';

const elements = {
  configBanner: document.getElementById('config-banner'),
  errorBanner: document.getElementById('error-banner'),
  userBar: document.getElementById('user-bar'),
  userEmail: document.getElementById('user-email'),
  signOutBtn: document.getElementById('signout-btn'),
  authSection: document.getElementById('auth-section'),
  authHeading: document.getElementById('auth-heading'),
  googleSignInBtn: document.getElementById('google-signin-btn'),
  emailAuthForm: document.getElementById('email-auth-form'),
  authEmailInput: document.getElementById('auth-email'),
  authPasswordInput: document.getElementById('auth-password'),
  emailSubmitBtn: document.getElementById('email-submit-btn'),
  authSwitchText: document.getElementById('auth-switch-text'),
  authToggleBtn: document.getElementById('auth-toggle-btn'),
  todoSection: document.getElementById('todo-section'),
  addTodoForm: document.getElementById('add-todo-form'),
  todoTitleInput: document.getElementById('todo-title-input'),
  todoDeadlineInput: document.getElementById('todo-deadline-input'),
  todoList: document.getElementById('todo-list'),
  emptyState: document.getElementById('empty-state'),
  filterButtons: document.querySelectorAll('.filter-btn'),
  countAll: document.getElementById('count-all'),
  countActive: document.getElementById('count-active'),
  countCompleted: document.getElementById('count-completed'),
  countOverdue: document.getElementById('count-overdue'),
};

const state = {
  auth: null,
  currentUser: null,
  isSignUpMode: false,
  todos: [],
  filter: 'all',
  editingId: null,
};

function showError(message) {
  if (!message) {
    elements.errorBanner.classList.add('hidden');
    elements.errorBanner.textContent = '';
    return;
  }
  elements.errorBanner.textContent = message;
  elements.errorBanner.classList.remove('hidden');
}

function isTodoOverdue(todo) {
  return Boolean(!todo.completed && todo.deadline && new Date(todo.deadline) < new Date());
}

function toLocalDateTimeInputValue(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  const offsetMs = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

function formatDeadline(isoString) {
  if (!isoString) return '';
  return new Date(isoString).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

async function apiFetch(path, options = {}) {
  if (!state.currentUser) {
    throw new Error('You must be signed in.');
  }
  const token = await state.currentUser.getIdToken();
  const response = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

async function loadTodos() {
  showError('');
  try {
    const data = await apiFetch('/api/todos');
    state.todos = data.todos || [];
    renderTodos();
  } catch (err) {
    showError(err.message);
  }
}

function updateCounts() {
  const all = state.todos.length;
  const completed = state.todos.filter((t) => t.completed).length;
  const active = all - completed;
  const overdue = state.todos.filter(isTodoOverdue).length;

  elements.countAll.textContent = all;
  elements.countActive.textContent = active;
  elements.countCompleted.textContent = completed;
  elements.countOverdue.textContent = overdue;
}

function getFilteredTodos() {
  switch (state.filter) {
    case 'active':
      return state.todos.filter((t) => !t.completed);
    case 'completed':
      return state.todos.filter((t) => t.completed);
    case 'overdue':
      return state.todos.filter(isTodoOverdue);
    default:
      return state.todos;
  }
}

function renderTodos() {
  updateCounts();
  const visible = getFilteredTodos();
  elements.todoList.innerHTML = '';

  if (visible.length === 0) {
    elements.emptyState.classList.remove('hidden');
    return;
  }
  elements.emptyState.classList.add('hidden');

  for (const todo of visible) {
    const overdue = isTodoOverdue(todo);
    const li = document.createElement('li');
    li.className = 'todo-item';
    if (todo.completed) li.classList.add('completed');
    if (overdue) li.classList.add('overdue');

    if (state.editingId === todo.id) {
      li.appendChild(renderEditMode(todo));
    } else {
      li.appendChild(renderReadMode(todo, overdue));
    }

    elements.todoList.appendChild(li);
  }
}

function renderReadMode(todo, overdue) {
  const fragment = document.createDocumentFragment();

  const main = document.createElement('div');
  main.className = 'todo-main';

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'todo-checkbox';
  checkbox.checked = todo.completed;
  checkbox.setAttribute('aria-label', `Mark "${todo.title}" as complete`);
  checkbox.addEventListener('change', () => toggleComplete(todo));

  const content = document.createElement('div');
  content.className = 'todo-content';

  const titleEl = document.createElement('div');
  titleEl.className = 'todo-title';
  titleEl.textContent = todo.title;
  content.appendChild(titleEl);

  if (todo.deadline) {
    const meta = document.createElement('div');
    meta.className = 'todo-meta';
    const timeText = document.createElement('span');
    timeText.textContent = `Due: ${formatDeadline(todo.deadline)}`;
    meta.appendChild(timeText);

    if (overdue) {
      const badge = document.createElement('span');
      badge.className = 'badge-overdue';
      badge.textContent = 'Overdue';
      meta.appendChild(badge);
    }
    content.appendChild(meta);
  }

  main.append(checkbox, content);

  const actions = document.createElement('div');
  actions.className = 'todo-actions';

  const editBtn = document.createElement('button');
  editBtn.type = 'button';
  editBtn.className = 'btn btn-ghost';
  editBtn.textContent = 'Edit';
  editBtn.addEventListener('click', () => {
    state.editingId = todo.id;
    renderTodos();
  });

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'btn btn-danger-ghost';
  deleteBtn.textContent = 'Delete';
  deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

  actions.append(editBtn, deleteBtn);
  fragment.append(main, actions);
  return fragment;
}

function renderEditMode(todo) {
  const form = document.createElement('form');
  form.className = 'todo-content';

  const row = document.createElement('div');
  row.className = 'edit-row';

  const titleInput = document.createElement('input');
  titleInput.type = 'text';
  titleInput.required = true;
  titleInput.maxLength = 200;
  titleInput.value = todo.title;

  const deadlineInput = document.createElement('input');
  deadlineInput.type = 'datetime-local';
  deadlineInput.value = toLocalDateTimeInputValue(todo.deadline);

  row.append(titleInput, deadlineInput);

  const actions = document.createElement('div');
  actions.className = 'edit-actions';

  const saveBtn = document.createElement('button');
  saveBtn.type = 'submit';
  saveBtn.className = 'btn btn-primary';
  saveBtn.textContent = 'Save';

  const cancelBtn = document.createElement('button');
  cancelBtn.type = 'button';
  cancelBtn.className = 'btn btn-secondary';
  cancelBtn.textContent = 'Cancel';
  cancelBtn.addEventListener('click', () => {
    state.editingId = null;
    renderTodos();
  });

  actions.append(saveBtn, cancelBtn);
  form.append(row, actions);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const deadlineVal = deadlineInput.value ? new Date(deadlineInput.value).toISOString() : null;
    await updateTodo(todo.id, {
      title: titleInput.value,
      deadline: deadlineVal,
    });
  });

  return form;
}

async function addTodo(title, deadlineLocalValue) {
  showError('');
  try {
    const deadline = deadlineLocalValue ? new Date(deadlineLocalValue).toISOString() : null;
    await apiFetch('/api/todos', {
      method: 'POST',
      body: JSON.stringify({ title, deadline }),
    });
    elements.addTodoForm.reset();
    await loadTodos();
  } catch (err) {
    showError(err.message);
  }
}

async function toggleComplete(todo) {
  showError('');
  try {
    await apiFetch(`/api/todos/${encodeURIComponent(todo.id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ completed: !todo.completed }),
    });
    await loadTodos();
  } catch (err) {
    showError(err.message);
  }
}

async function updateTodo(id, patch) {
  showError('');
  try {
    await apiFetch(`/api/todos/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    state.editingId = null;
    await loadTodos();
  } catch (err) {
    showError(err.message);
  }
}

async function deleteTodo(id) {
  showError('');
  try {
    await apiFetch(`/api/todos/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    await loadTodos();
  } catch (err) {
    showError(err.message);
  }
}

function updateAuthModeUI() {
  if (state.isSignUpMode) {
    elements.authHeading.textContent = 'Create your account';
    elements.emailSubmitBtn.textContent = 'Create Account';
    elements.authSwitchText.textContent = 'Already have an account?';
    elements.authToggleBtn.textContent = 'Sign in';
  } else {
    elements.authHeading.textContent = 'Sign in to your account';
    elements.emailSubmitBtn.textContent = 'Sign In';
    elements.authSwitchText.textContent = "Don't have an account?";
    elements.authToggleBtn.textContent = 'Create one';
  }
}

function bindEvents() {
  elements.authToggleBtn.addEventListener('click', () => {
    state.isSignUpMode = !state.isSignUpMode;
    showError('');
    updateAuthModeUI();
  });

  elements.googleSignInBtn.addEventListener('click', async () => {
    if (!state.auth) return;
    showError('');
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(state.auth, provider);
    } catch (err) {
      showError(err.message);
    }
  });

  elements.emailAuthForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!state.auth) return;
    showError('');
    const email = elements.authEmailInput.value.trim();
    const password = elements.authPasswordInput.value;

    try {
      if (state.isSignUpMode) {
        await createUserWithEmailAndPassword(state.auth, email, password);
      } else {
        await signInWithEmailAndPassword(state.auth, email, password);
      }
    } catch (err) {
      showError(err.message);
    }
  });

  elements.signOutBtn.addEventListener('click', async () => {
    if (!state.auth) return;
    await signOut(state.auth);
  });

  elements.addTodoForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    await addTodo(elements.todoTitleInput.value, elements.todoDeadlineInput.value);
  });

  elements.filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.filter = btn.dataset.filter;
      elements.filterButtons.forEach((b) => b.classList.toggle('active', b === btn));
      renderTodos();
    });
  });
}

async function init() {
  bindEvents();

  const res = await fetch('/api/config');
  const { firebase, isConfigured } = await res.json();

  if (!isConfigured) {
    elements.configBanner.classList.remove('hidden');
    elements.authSection.classList.remove('hidden');
    return;
  }

  const firebaseApp = initializeApp(firebase);
  state.auth = getAuth(firebaseApp);

  onAuthStateChanged(state.auth, (user) => {
    state.currentUser = user;
    state.editingId = null;
    showError('');

    if (user) {
      elements.userEmail.textContent = user.email || user.displayName || 'Signed in';
      elements.userBar.classList.remove('hidden');
      elements.authSection.classList.add('hidden');
      elements.todoSection.classList.remove('hidden');
      loadTodos();
    } else {
      state.todos = [];
      elements.userBar.classList.add('hidden');
      elements.todoSection.classList.add('hidden');
      elements.authSection.classList.remove('hidden');
    }
  });
}

init().catch((err) => showError(err.message));

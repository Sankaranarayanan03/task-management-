// ============================================================
// TaskFlow — Task List Application Logic (Vanilla JavaScript)
// ============================================================

// Key used to store and retrieve tasks in browser Local Storage
const STORAGE_KEY = 'taskflow_tasks';
const VALID_PRIORITIES = ['low', 'medium', 'high'];

// Application state: array of task objects { id, text, priority, completed, createdAt }
let tasks = [];
let currentFilter = 'all';
let searchQuery = '';
let toastTimer = null;

// DOM Elements
const currentDateEl = document.getElementById('currentDate');
const totalTasksEl = document.getElementById('totalTasks');
const completedTasksEl = document.getElementById('completedTasks');
const pendingTasksEl = document.getElementById('pendingTasks');
const taskCountPillEl = document.getElementById('taskCountPill');

const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const taskPriority = document.getElementById('taskPriority');
const validationMessageEl = document.getElementById('validationMessage');

const taskListEl = document.getElementById('taskList');
const emptyStateEl = document.getElementById('emptyState');
const emptyTitleEl = document.getElementById('emptyTitle');
const emptyDescriptionEl = document.getElementById('emptyDescription');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const clearAllBtn = document.getElementById('clearAllBtn');
const progressBarFillEl = document.getElementById('progressBarFill');
const progressTextEl = document.getElementById('progressText');
const searchInput = document.getElementById('searchInput');
const filterButtons = document.querySelectorAll('.filter-btn');

const toastEl = document.getElementById('toast');
const confirmModal = document.getElementById('confirmModal');
const cancelClearBtn = document.getElementById('cancelClearBtn');
const confirmClearBtn = document.getElementById('confirmClearBtn');

/**
 * Formats and displays today's date in the header.
 */
function displayCurrentDate() {
  const today = new Date();
  const options = {
    weekday: 'long',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  };
  currentDateEl.textContent = today.toLocaleDateString('en-US', options);
}

/**
 * Loads saved tasks safely from Local Storage using JSON.parse().
 * Returns an empty array if no data exists or if stored data is invalid.
 */
function loadTasksFromStorage() {
  try {
    const rawData = localStorage.getItem(STORAGE_KEY);
    if (!rawData) {
      return [];
    }

    const parsedData = JSON.parse(rawData);
    if (!Array.isArray(parsedData)) {
      return [];
    }

    // Keep only valid task objects and ensure a safe default priority
    return parsedData
      .filter(
        (item) =>
          item &&
          typeof item.id === 'string' &&
          typeof item.text === 'string' &&
          item.text.trim() !== '' &&
          typeof item.completed === 'boolean'
      )
      .map((item) => ({
        ...item,
        priority: VALID_PRIORITIES.includes(item.priority) ? item.priority : 'medium',
      }));
  } catch (error) {
    console.error('Could not read tasks from Local Storage:', error);
    return [];
  }
}

/**
 * Saves the current tasks array to Local Storage using JSON.stringify().
 */
function saveTasksToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error('Could not save tasks to Local Storage:', error);
    showToast('Unable to save tasks to Local Storage.', 'error');
  }
}

/**
 * Displays a friendly toast notification at the bottom of the screen.
 */
function showToast(message, type = 'info') {
  toastEl.textContent = message;
  toastEl.className = 'toast show';

  if (type === 'error') {
    toastEl.classList.add('toast-error');
  } else if (type === 'success') {
    toastEl.classList.add('toast-success');
  }

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('show');
  }, 2600);
}

/**
 * Shows an inline validation error message below the input field.
 */
function showValidationError(message) {
  validationMessageEl.textContent = message;
  validationMessageEl.classList.add('visible');
  taskInput.classList.add('input-error');
}

/**
 * Clears the inline validation error message.
 */
function clearValidationError() {
  validationMessageEl.textContent = '';
  validationMessageEl.classList.remove('visible');
  taskInput.classList.remove('input-error');
}

/**
 * Updates the Total, Completed, and Pending task counters on the dashboard.
 */
function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const pending = total - completed;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  totalTasksEl.textContent = total;
  completedTasksEl.textContent = completed;
  pendingTasksEl.textContent = pending;

  taskCountPillEl.textContent = total === 1 ? '1 item' : `${total} items`;
  clearAllBtn.disabled = total === 0;
  clearCompletedBtn.disabled = completed === 0;
  progressBarFillEl.style.width = `${percent}%`;
  progressTextEl.textContent = `${percent}%`;
}

/**
 * Builds and returns a single DOM <li> card element for a task object.
 */
function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = `task-card${task.completed ? ' completed' : ''}`;
  li.dataset.id = task.id;

  // Left side: checkbox + task text wrapped in a <label> for easy clicking
  const label = document.createElement('label');
  label.className = 'task-main';

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'task-checkbox';
  checkbox.checked = task.completed;
  checkbox.setAttribute('aria-label', `Mark "${task.text}" as completed`);

  const customBox = document.createElement('span');
  customBox.className = 'checkbox-custom';
  customBox.setAttribute('aria-hidden', 'true');
  customBox.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';

  const textSpan = document.createElement('span');
  textSpan.className = 'task-text';
  textSpan.textContent = task.text;

  label.appendChild(checkbox);
  label.appendChild(customBox);
  label.appendChild(textSpan);

  // Right side: priority badge, completed badge, edit button, delete button
  const actionsDiv = document.createElement('div');
  actionsDiv.className = 'task-actions';

  const priority = VALID_PRIORITIES.includes(task.priority) ? task.priority : 'medium';
  const priorityBadge = document.createElement('span');
  priorityBadge.className = `priority-badge priority-${priority}`;
  priorityBadge.textContent = priority;

  const statusBadge = document.createElement('span');
  statusBadge.className = 'status-badge';
  statusBadge.textContent = 'Completed';

  const editBtn = document.createElement('button');
  editBtn.type = 'button';
  editBtn.className = 'btn-edit';
  editBtn.setAttribute('aria-label', `Edit task "${task.text}"`);
  editBtn.title = 'Edit task';
  editBtn.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>';

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'btn-delete';
  deleteBtn.setAttribute('aria-label', `Delete task "${task.text}"`);
  deleteBtn.title = 'Delete task';
  deleteBtn.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path></svg>';

  actionsDiv.appendChild(priorityBadge);
  actionsDiv.appendChild(statusBadge);
  actionsDiv.appendChild(editBtn);
  actionsDiv.appendChild(deleteBtn);

  li.appendChild(label);
  li.appendChild(actionsDiv);

  // Event listeners for completing, editing, and deleting this task
  checkbox.addEventListener('change', () => toggleTaskComplete(task.id));
  editBtn.addEventListener('click', () => startEditingTask(task.id, label, textSpan));
  deleteBtn.addEventListener('click', () => deleteTask(task.id, li));

  return li;
}

/**
 * Switches a task card into inline edit mode so the user can rename the task.
 */
function startEditingTask(taskId, labelEl, textSpan) {
  const targetTask = tasks.find((task) => task.id === taskId);
  if (!targetTask || labelEl.querySelector('.task-edit-input')) {
    return;
  }

  const editInput = document.createElement('input');
  editInput.type = 'text';
  editInput.className = 'task-edit-input';
  editInput.value = targetTask.text;
  editInput.maxLength = 140;
  editInput.setAttribute('aria-label', 'Edit task name');

  textSpan.replaceWith(editInput);
  editInput.focus();
  editInput.select();

  let finished = false;
  const finishEdit = (shouldSave) => {
    if (finished) {
      return;
    }
    finished = true;

    const updatedText = editInput.value.trim();
    if (shouldSave && updatedText && updatedText !== targetTask.text) {
      targetTask.text = updatedText;
      saveTasksToStorage();
      showToast('Task updated!', 'success');
    } else if (shouldSave && !updatedText) {
      showToast('Task name cannot be empty.', 'error');
    }

    renderTasks();
  };

  editInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      finishEdit(true);
    } else if (event.key === 'Escape') {
      finishEdit(false);
    }
  });

  editInput.addEventListener('blur', () => finishEdit(true));
}

/**
 * Returns tasks filtered by the active tab (all/pending/completed) and search query.
 */
function getFilteredTasks() {
  return tasks.filter((task) => {
    if (currentFilter === 'pending' && task.completed) {
      return false;
    }
    if (currentFilter === 'completed' && !task.completed) {
      return false;
    }
    if (searchQuery && !task.text.toLowerCase().includes(searchQuery)) {
      return false;
    }
    return true;
  });
}

/**
 * Renders filtered tasks in the list and toggles the empty state message.
 */
function renderTasks() {
  taskListEl.innerHTML = '';
  const visibleTasks = getFilteredTasks();

  if (visibleTasks.length === 0) {
    if (tasks.length === 0) {
      emptyTitleEl.textContent = 'No tasks yet!';
      emptyDescriptionEl.textContent = 'Add your first task and start being productive.';
    } else {
      emptyTitleEl.textContent = 'No matching tasks';
      emptyDescriptionEl.textContent = 'Try clearing your search or switching the filter tab.';
    }
    emptyStateEl.classList.add('visible');
  } else {
    emptyStateEl.classList.remove('visible');
    visibleTasks.forEach((task) => {
      const taskElement = createTaskElement(task);
      taskListEl.appendChild(taskElement);
    });
  }

  updateStats();
}

/**
 * Updates the active filter tab and re-renders the task list.
 */
function setFilter(filterName) {
  currentFilter = filterName;
  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === filterName;
    button.classList.toggle('active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
  renderTasks();
}

/**
 * Validates input and adds a new task to the list and Local Storage.
 */
function addTask(rawText) {
  const cleanText = rawText.trim();

  // Prevent empty tasks or spaces-only input
  if (!cleanText) {
    showValidationError('Please enter a task before clicking Add Task.');
    showToast('Task cannot be empty.', 'error');
    taskInput.focus();
    return;
  }

  clearValidationError();

  const selectedPriority = VALID_PRIORITIES.includes(taskPriority.value)
    ? taskPriority.value
    : 'medium';

  const newTask = {
    id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    text: cleanText,
    priority: selectedPriority,
    completed: false,
    createdAt: new Date().toISOString(),
  };

  // Add newest task to the top of the list
  tasks.unshift(newTask);
  saveTasksToStorage();
  renderTasks();

  taskInput.value = '';
  taskInput.focus();
  showToast('Task added successfully!', 'success');
}

/**
 * Toggles a task's completed status and updates Local Storage.
 */
function toggleTaskComplete(taskId) {
  const targetTask = tasks.find((task) => task.id === taskId);
  if (!targetTask) {
    return;
  }

  targetTask.completed = !targetTask.completed;
  saveTasksToStorage();
  renderTasks();

  showToast(
    targetTask.completed ? 'Great job! Task marked as completed.' : 'Task marked as pending.',
    'success'
  );
}

/**
 * Deletes a single task with a smooth exit animation and updates Local Storage.
 */
function deleteTask(taskId, cardElement) {
  const removeAndRefresh = () => {
    tasks = tasks.filter((task) => task.id !== taskId);
    saveTasksToStorage();
    renderTasks();
    showToast('Task deleted.', 'info');
  };

  if (cardElement) {
    cardElement.classList.add('removing');
    setTimeout(removeAndRefresh, 200);
  } else {
    removeAndRefresh();
  }
}

/**
 * Opens the confirmation modal before clearing all tasks.
 */
function openClearModal() {
  if (tasks.length === 0) {
    return;
  }
  confirmModal.hidden = false;
  confirmClearBtn.focus();
}

/**
 * Closes the confirmation modal.
 */
function closeClearModal() {
  confirmModal.hidden = true;
}

/**
 * Removes all completed tasks while keeping pending tasks intact.
 */
function clearCompletedTasks() {
  const completedCount = tasks.filter((task) => task.completed).length;
  if (completedCount === 0) {
    return;
  }

  tasks = tasks.filter((task) => !task.completed);
  saveTasksToStorage();
  renderTasks();
  showToast('Completed tasks cleared.', 'info');
}

/**
 * Removes all tasks from the app and clears Local Storage.
 */
function clearAllTasks() {
  tasks = [];
  saveTasksToStorage();
  renderTasks();
  closeClearModal();
  showToast('All tasks have been cleared.', 'info');
}

// ==================== EVENT LISTENERS ====================

// Handle form submission (supports both Add Task button click and Enter key)
taskForm.addEventListener('submit', (event) => {
  event.preventDefault();
  addTask(taskInput.value);
});

// Clear validation error as soon as the user starts typing
taskInput.addEventListener('input', () => {
  if (taskInput.value.trim() !== '') {
    clearValidationError();
  }
});

// Search and filter controls
searchInput.addEventListener('input', () => {
  searchQuery = searchInput.value.trim().toLowerCase();
  renderTasks();
});

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    setFilter(button.dataset.filter);
  });
});

// Clear Completed and Clear All confirmation modal events
clearCompletedBtn.addEventListener('click', clearCompletedTasks);
clearAllBtn.addEventListener('click', openClearModal);
cancelClearBtn.addEventListener('click', closeClearModal);
confirmClearBtn.addEventListener('click', clearAllTasks);

// Close modal when clicking outside the modal card or pressing Escape
confirmModal.addEventListener('click', (event) => {
  if (event.target === confirmModal) {
    closeClearModal();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !confirmModal.hidden) {
    closeClearModal();
  }
});

// Initialize the application when the page loads
document.addEventListener('DOMContentLoaded', () => {
  displayCurrentDate();
  tasks = loadTasksFromStorage();
  renderTasks();
});

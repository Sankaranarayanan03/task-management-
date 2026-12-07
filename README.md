# TaskFlow — Personal Task Manager

**Internship:** EdBytes Full Stack Development Internship  
**Milestone:** 3 — Small Task List Web Application

---

## Project Description

**TaskFlow** is a responsive, beginner-friendly Task List Web Application built using **HTML5**, **CSS3**, and **Vanilla JavaScript**. It provides a **Charcoal Black (`#171717`) & Electric Lavender (`#A66BFF`)** dashboard where users can add tasks, mark tasks as completed, delete tasks, and persist all task data in the browser using **Local Storage** so nothing is lost on page refresh.

---

## Features

### Core Requirements
- **Add New Tasks:** Add tasks by clicking the **Add Task** button or pressing the **Enter** key.
- **Input Validation:** Blocks empty or spaces-only tasks and displays a friendly validation message.
- **Complete Tasks:** Toggle completion with a checkbox; completed tasks show a line-through style, muted text, and a `Completed` badge.
- **Delete Tasks:** Remove individual tasks with a smooth exit animation.
- **Local Storage Persistence:** Saves tasks under the key `taskflow_tasks` and restores them automatically when the browser refreshes or reopens.

### Additional Features
- **Live Task Counters & Progress Bar:** Automatically updates **Total Tasks**, **Completed Tasks**, **Pending Tasks**, and a visual completion percentage bar.
- **Task Priority Levels:** Choose **Low**, **Medium**, or **High** priority when adding a task, displayed as color-coded badges.
- **Inline Task Editing:** Click the edit (pencil) icon on any task to rename it inline (`Enter` to save, `Escape` to cancel).
- **Search & Filter Tabs:** Filter by **All**, **Pending**, or **Completed**, and search tasks in real time by keyword.
- **Clear Completed & Clear All:** Remove only finished tasks with **Clear Completed**, or remove everything with **Clear All** (with confirmation dialog).
- **Friendly Notifications:** Toast notifications confirm actions such as adding, updating, completing, deleting, or clearing tasks.
- **Empty State:** Displays a clean illustration and `"No tasks yet!"` prompt when the list is empty (or `"No matching tasks"` when a filter/search has no matches).
- **Responsive Design:** Adapts cleanly to desktop, laptop, tablet, and mobile screens without horizontal scrolling.
- **Offline Ready:** Uses inline SVG icons and system font fallbacks so all features work without an internet connection.

---

## Technologies Used

- **HTML5:** Semantic structure (`header`, `main`, `section`, `article`, `footer`), accessible form inputs, and inline SVG icons.
- **CSS3:** CSS variables, Flexbox, CSS Grid, glassmorphism (`backdrop-filter`), gradients, keyframe animations, and media queries.
- **Vanilla JavaScript (ES6+):** DOM manipulation, event handling, input validation, and state updates.
- **Browser Local Storage:** Client-side persistence using `localStorage.getItem()`, `localStorage.setItem()`, `JSON.stringify()`, and `JSON.parse()`.

---

## Folder Structure

```text
EdBytes-Milestone-3/
│
├── index.html   # Page structure, dashboard layout, empty state, and modal
├── style.css    # Dark navy theme, electric blue accents, animations, responsive styles
├── script.js    # Task management, counters, validation, and Local Storage logic
└── README.md    # Project documentation
```

---

## How to Run the Application

1. Download or open the `EdBytes-Milestone-3` folder.
2. Double-click `index.html` to open it directly in any modern web browser (Chrome, Edge, Firefox, Safari).
3. *(Optional)* Serve it with a local static server from inside `EdBytes-Milestone-3`:
   ```bash
   python -m http.server 4173
   ```
   Then open `http://localhost:4173` in your browser.

---

## How Local Storage Works in TaskFlow

TaskFlow stores all tasks in the browser's `localStorage` under the key **`taskflow_tasks`**:

1. **Saving Tasks (`saveTasksToStorage`)**  
   Whenever a task is added, completed, deleted, or cleared, the JavaScript `tasks` array is converted into a JSON string using `JSON.stringify(tasks)` and saved via `localStorage.setItem('taskflow_tasks', ...)`.
2. **Loading Tasks (`loadTasksFromStorage`)**  
   When the page loads (`DOMContentLoaded`), TaskFlow reads `localStorage.getItem('taskflow_tasks')`, parses it back into an array with `JSON.parse()`, and verifies that each item is a valid task object inside a `try/catch` block. If storage is empty or corrupted, it safely falls back to an empty array `[]`.
3. **Persistence Across Refresh**  
   Because `localStorage` lives in the browser rather than in memory, refreshing or reopening the page restores your saved tasks immediately.

---

## Testing Results

### Automated Logic & Persistence Verification (Node.js DOM + Storage Harness)
All JavaScript syntax (`node --check script.js`) and functional scenarios were verified via automated assertions against `script.js` and `index.html`:

| Test # | Scenario | Expected Result | Status |
| :--- | :--- | :--- | :--- |
| TEST 1 | Add Task (`"Complete internship task"`) | Task appears immediately, input clears, counters update | Pass |
| TEST 2 | Delete Task | Selected task is removed and counters/storage update | Pass |
| TEST 3 | Local Storage | Tasks saved as JSON under `taskflow_tasks` | Pass |
| TEST 4 | Refresh Page | Saved tasks and completed status persist on reload | Pass |
| TEST 5 | Empty / Spaces-Only Input | Empty task is blocked and validation message appears | Pass |
| TEST 6 | Complete Task | Task gets `completed` state and Completed counter increments | Pass |
| TEST 7 | Clear All | Confirmation modal opens; confirming sets `taskflow_tasks` to `[]` | Pass |
| Extra | Corrupted Storage Safety | Invalid JSON in `taskflow_tasks` falls back safely to `[]` | Pass |

> **Note:** Live Chrome DevTools rendering was unavailable in the build environment because Chrome remote debugging was not active. Please open `index.html` in your browser to inspect the visual layout, hover animations, and mobile responsive view directly.

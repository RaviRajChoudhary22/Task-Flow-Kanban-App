const STORAGE_KEY = "taskflow_tasks_v1";
const THEME_KEY = "taskflow_theme_v1";

const DEFAULT_TASKS = [
  {
    id: "seed-1",
    title: "Build Responsive Landing Section",
    description: "Ensure flexbox and CSS grid adapt smoothly across mobile and desktop screens.",
    priority: "high",
    status: "todo",
    dueDate: "2027-01-10"
  },
  {
    id: "seed-2",
    title: "Implement Drag-and-Drop Board",
    description: "Allow users to move cards between To Do, In Progress, and Completed columns.",
    priority: "medium",
    status: "in-progress",
    dueDate: "2027-01-12"
  },
  {
    id: "seed-3",
    title: "Configure LocalStorage Persistence",
    description: "Save tasks and theme settings locally so user data survives browser refreshes.",
    priority: "low",
    status: "done",
    dueDate: "2027-01-05"
  }
];

let tasks = loadTasks();
let draggedTaskId = null;

// DOM Elements
const searchInput = document.getElementById("searchInput");
const priorityFilter = document.getElementById("priorityFilter");
const themeToggle = document.getElementById("themeToggle");
const openModalBtn = document.getElementById("openModalBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelModalBtn = document.getElementById("cancelModalBtn");
const taskModal = document.getElementById("taskModal");
const modalTitle = document.getElementById("modalTitle");
const taskForm = document.getElementById("taskForm");

const taskIdInput = document.getElementById("taskId");
const taskTitleInput = document.getElementById("taskTitle");
const taskDescInput = document.getElementById("taskDesc");
const taskPriorityInput = document.getElementById("taskPriority");
const taskStatusInput = document.getElementById("taskStatus");
const taskDueInput = document.getElementById("taskDue");

const columns = {
  todo: document.getElementById("col-todo"),
  "in-progress": document.getElementById("col-in-progress"),
  done: document.getElementById("col-done")
};

function loadTasks() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === null) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_TASKS));
    return [...DEFAULT_TASKS];
  }
  try {
    return JSON.parse(saved);
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str || "";
  return div.innerHTML;
}

function initTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === "dark") {
    document.body.classList.add("dark");
    themeToggle.textContent = "☀️ Light";
  }
}

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
  themeToggle.textContent = isDark ? "☀️ Light" : "🌙 Dark";
});

function openModal(task = null) {
  taskModal.classList.remove("hidden");
  if (task) {
    modalTitle.textContent = "Edit Task";
    taskIdInput.value = task.id;
    taskTitleInput.value = task.title;
    taskDescInput.value = task.description;
    taskPriorityInput.value = task.priority;
    taskStatusInput.value = task.status;
    taskDueInput.value = task.dueDate || "";
  } else {
    modalTitle.textContent = "Create New Task";
    taskForm.reset();
    taskIdInput.value = "";
  }
  taskTitleInput.focus();
}

function closeModal() {
  taskModal.classList.add("hidden");
}

openModalBtn.addEventListener("click", () => openModal());
closeModalBtn.addEventListener("click", closeModal);
cancelModalBtn.addEventListener("click", closeModal);
taskModal.addEventListener("click", (e) => {
  if (e.target === taskModal) closeModal();
});

taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = taskTitleInput.value.trim();
  if (!title) return;

  const taskData = {
    id: taskIdInput.value || "task-" + Date.now(),
    title,
    description: taskDescInput.value.trim(),
    priority: taskPriorityInput.value,
    status: taskStatusInput.value,
    dueDate: taskDueInput.value
  };

  if (taskIdInput.value) {
    tasks = tasks.map((t) => (t.id === taskData.id ? taskData : t));
  } else {
    tasks.unshift(taskData);
  }

  saveTasks();
  renderBoard();
  closeModal();
});

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  renderBoard();
}

function moveTask(id, newStatus) {
  tasks = tasks.map((t) => (t.id === id ? { ...t, status: newStatus } : t));
  saveTasks();
  renderBoard();
}

function cycleStatus(task, direction) {
  const order = ["todo", "in-progress", "done"];
  const idx = order.indexOf(task.status);
  const nextIdx = idx + direction;
  if (nextIdx >= 0 && nextIdx < order.length) {
    moveTask(task.id, order[nextIdx]);
  }
}

function createTaskElement(task) {
  const card = document.createElement("article");
  card.className = "task-card";
  card.draggable = true;
  card.dataset.id = task.id;

  const dueDisplay = task.dueDate ? `Due: ${escapeHTML(task.dueDate)}` : "No due date";

  card.innerHTML = `
    <div class="task-top">
      <span class="priority-tag priority-${escapeHTML(task.priority)}">${escapeHTML(task.priority)}</span>
      <div class="task-actions">
        ${task.status !== "todo" ? '<button class="card-btn move-left" title="Move Left">&larr;</button>' : ""}
        ${task.status !== "done" ? '<button class="card-btn move-right" title="Move Right">&rarr;</button>' : ""}
        <button class="card-btn edit" title="Edit Task">Edit</button>
        <button class="card-btn delete" title="Delete Task">Del</button>
      </div>
    </div>
    <h3 class="task-title">${escapeHTML(task.title)}</h3>
    ${task.description ? `<p class="task-desc">${escapeHTML(task.description)}</p>` : ""}
    <div class="task-footer">
      <span>${dueDisplay}</span>
      <span>Drag to move</span>
    </div>
  `;

  card.addEventListener("dragstart", () => {
    draggedTaskId = task.id;
    card.classList.add("dragging");
  });

  card.addEventListener("dragend", () => {
    draggedTaskId = null;
    card.classList.remove("dragging");
  });

  card.querySelector(".edit").addEventListener("click", () => openModal(task));
  card.querySelector(".delete").addEventListener("click", () => deleteTask(task.id));

  const leftBtn = card.querySelector(".move-left");
  if (leftBtn) leftBtn.addEventListener("click", () => cycleStatus(task, -1));

  const rightBtn = card.querySelector(".move-right");
  if (rightBtn) rightBtn.addEventListener("click", () => cycleStatus(task, 1));

  return card;
}

function renderBoard() {
  const query = searchInput.value.trim().toLowerCase();
  const priority = priorityFilter.value;

  const filtered = tasks.filter((t) => {
    const matchesQuery =
      t.title.toLowerCase().includes(query) ||
      (t.description && t.description.toLowerCase().includes(query));
    const matchesPriority = priority === "all" || t.priority === priority;
    return matchesQuery && matchesPriority;
  });

  Object.values(columns).forEach((col) => (col.innerHTML = ""));

  const counts = { todo: 0, "in-progress": 0, done: 0 };

  filtered.forEach((task) => {
    if (columns[task.status]) {
      columns[task.status].appendChild(createTaskElement(task));
      counts[task.status]++;
    }
  });

  Object.entries(columns).forEach(([status, colEl]) => {
    if (counts[status] === 0) {
      colEl.innerHTML = `<div class="empty-state">No tasks in this column</div>`;
    }
    document.getElementById(`count-${status}`).textContent = counts[status];
  });

  // Update overall stats
  document.getElementById("statTotal").textContent = tasks.length;
  document.getElementById("statTodo").textContent = tasks.filter((t) => t.status === "todo").length;
  document.getElementById("statProgress").textContent = tasks.filter((t) => t.status === "in-progress").length;
  document.getElementById("statDone").textContent = tasks.filter((t) => t.status === "done").length;
}

// Drag & Drop Column Listeners
Object.values(columns).forEach((colEl) => {
  colEl.addEventListener("dragover", (e) => {
    e.preventDefault();
    colEl.classList.add("drag-over");
  });

  colEl.addEventListener("dragleave", () => {
    colEl.classList.remove("drag-over");
  });

  colEl.addEventListener("drop", (e) => {
    e.preventDefault();
    colEl.classList.remove("drag-over");
    if (draggedTaskId) {
      moveTask(draggedTaskId, colEl.dataset.status);
    }
  });
});

searchInput.addEventListener("input", renderBoard);
priorityFilter.addEventListener("change", renderBoard);

initTheme();
renderBoard();
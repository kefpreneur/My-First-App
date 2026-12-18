/* ==========================================================================
   TaskVero Application Logic
   Beginner-friendly vanilla JavaScript with localStorage persistence.
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEY = "task_manager_tasks_v1";
  const SVG_NS = "http://www.w3.org/2000/svg";

  // Application state
  const state = {
    tasks: [],
    filter: "all", // "all" | "pending" | "completed"
  };

  // DOM references
  const totalTasksEl = document.getElementById("total-tasks-count");
  const pendingTasksEl = document.getElementById("pending-tasks-count");
  const completedTasksEl = document.getElementById("completed-tasks-count");
  const progressBadgeEl = document.getElementById("progress-badge");

  const progressTextEl = document.getElementById("progress-text");
  const progressTrackEl = document.getElementById("progress-bar-track");
  const progressFillEl = document.getElementById("progress-bar-fill");

  const taskFormEl = document.getElementById("task-form");
  const taskInputEl = document.getElementById("task-input");
  const formErrorEl = document.getElementById("form-error");

  const filterButtons = document.querySelectorAll(".filter-btn");
  const filterCountAllEl = document.querySelector('[data-count="all"]');
  const filterCountPendingEl = document.querySelector('[data-count="pending"]');
  const filterCountCompletedEl = document.querySelector('[data-count="completed"]');
  const visibleCountLabelEl = document.getElementById("visible-count-label");

  const navLinks = document.querySelectorAll(".nav-link");

  const taskListEl = document.getElementById("task-list");
  const emptyStateEl = document.getElementById("empty-state");
  const emptyTitleEl = document.getElementById("empty-title");
  const emptySubtitleEl = document.getElementById("empty-subtitle");

  /**
   * Generate a unique ID for each task.
   */
  function generateId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return `task_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  /**
   * Create a crisp inline SVG icon safely without innerHTML.
   */
  function createIcon(paths, size = 16, strokeWidth = 2.1) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", String(strokeWidth));
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    for (const def of paths) {
      const el = document.createElementNS(SVG_NS, def.tag);
      for (const [attr, val] of Object.entries(def.attrs)) {
        el.setAttribute(attr, String(val));
      }
      svg.appendChild(el);
    }

    return svg;
  }

  /**
   * Load tasks safely from localStorage.
   */
  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];

      return parsed.filter(
        (item) =>
          item &&
          typeof item.id === "string" &&
          typeof item.title === "string" &&
          typeof item.completed === "boolean"
      );
    } catch (error) {
      console.warn("Could not read tasks from localStorage:", error);
      return [];
    }
  }

  /**
   * Save the current task list to localStorage.
   */
  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
    } catch (error) {
      console.warn("Could not save tasks to localStorage:", error);
    }
  }

  /**
   * Add a new task to the top of the list.
   */
  function addTask(title) {
    const newTask = {
      id: generateId(),
      title: title.trim(),
      completed: false,
      createdAt: Date.now(),
    };

    state.tasks.unshift(newTask);
    if (state.filter === "completed") {
      state.filter = "all";
    }
    saveTasks();
    render();
  }

  /**
   * Toggle a task's completed state by ID.
   */
  function toggleTask(taskId) {
    state.tasks = state.tasks.map((task) =>
      task.id === taskId ? { ...task, completed: !task.completed } : task
    );
    saveTasks();
    render();
  }

  /**
   * Remove a task by ID.
   */
  function deleteTask(taskId) {
    state.tasks = state.tasks.filter((task) => task.id !== taskId);
    saveTasks();
    render();
  }

  /**
   * Return tasks matching the active filter.
   */
  function getFilteredTasks() {
    if (state.filter === "pending") {
      return state.tasks.filter((task) => !task.completed);
    }
    if (state.filter === "completed") {
      return state.tasks.filter((task) => task.completed);
    }
    return state.tasks;
  }

  /**
   * Update dashboard counters, filter counts, and completion progress bar.
   */
  function renderDashboard() {
    const total = state.tasks.length;
    const completed = state.tasks.filter((task) => task.completed).length;
    const pending = total - completed;
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

    totalTasksEl.textContent = String(total);
    pendingTasksEl.textContent = String(pending);
    completedTasksEl.textContent = String(completed);

    if (progressBadgeEl) {
      progressBadgeEl.textContent = `${percentage}% Done`;
    }

    if (filterCountAllEl) filterCountAllEl.textContent = String(total);
    if (filterCountPendingEl) filterCountPendingEl.textContent = String(pending);
    if (filterCountCompletedEl) filterCountCompletedEl.textContent = String(completed);

    const taskWord = total === 1 ? "task" : "tasks";
    progressTextEl.textContent = `${completed} of ${total} ${taskWord} completed (${percentage}%)`;
    progressFillEl.style.width = `${percentage}%`;
    progressTrackEl.setAttribute("aria-valuenow", String(percentage));
  }

  /**
   * Update empty state messaging based on current tasks and active filter.
   */
  function renderEmptyState(filteredCount) {
    if (filteredCount > 0) {
      emptyStateEl.hidden = true;
      return;
    }

    emptyStateEl.hidden = false;

    if (state.tasks.length === 0) {
      emptyTitleEl.textContent = "No tasks yet";
      emptySubtitleEl.textContent = "Add your first task above to get started.";
    } else if (state.filter === "pending") {
      emptyTitleEl.textContent = "No pending tasks";
      emptySubtitleEl.textContent = "Nice work! Everything on your list is completed.";
    } else if (state.filter === "completed") {
      emptyTitleEl.textContent = "No completed tasks yet";
      emptySubtitleEl.textContent = "Mark a task as complete to see it here.";
    } else {
      emptyTitleEl.textContent = "No tasks to display";
      emptySubtitleEl.textContent = "Add a new task to begin.";
    }
  }

  /**
   * Build a single task list item element safely using DOM methods.
   */
  function createTaskElement(task) {
    const li = document.createElement("li");
    li.className = task.completed ? "task-item is-completed" : "task-item";
    li.dataset.id = task.id;

    const content = document.createElement("div");
    content.className = "task-content";

    // Left visual status indicator
    const indicator = document.createElement("span");
    indicator.className = "task-indicator";
    indicator.setAttribute("aria-hidden", "true");
    if (task.completed) {
      indicator.appendChild(
        createIcon([{ tag: "polyline", attrs: { points: "20 6 9 17 4 12" } }], 14, 2.8)
      );
    }

    // Text & status badge wrapper
    const details = document.createElement("div");
    details.className = "task-details";

    const title = document.createElement("p");
    title.className = "task-title";
    title.textContent = task.title;

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const statusBadge = document.createElement("span");
    statusBadge.className = task.completed
      ? "status-badge status-badge--completed"
      : "status-badge status-badge--pending";
    statusBadge.textContent = task.completed ? "Completed" : "Pending";

    meta.appendChild(statusBadge);
    details.append(title, meta);
    content.append(indicator, details);

    // Card action buttons
    const actions = document.createElement("div");
    actions.className = "task-actions";

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "btn btn-sm btn-toggle";
    toggleBtn.dataset.action = "toggle";
    toggleBtn.setAttribute("aria-pressed", String(task.completed));

    if (task.completed) {
      toggleBtn.appendChild(
        createIcon(
          [
            { tag: "path", attrs: { d: "M3 12a9 9 0 1 0 3-6.7L3 8" } },
            { tag: "path", attrs: { d: "M3 3v5h5" } },
          ],
          15,
          2.1
        )
      );
    } else {
      toggleBtn.appendChild(
        createIcon([{ tag: "polyline", attrs: { points: "20 6 9 17 4 12" } }], 15, 2.3)
      );
    }

    const toggleText = document.createElement("span");
    toggleText.textContent = task.completed ? "Mark Incomplete" : "Mark Complete";
    toggleBtn.appendChild(toggleText);

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn btn-sm btn-delete";
    deleteBtn.dataset.action = "delete";
    deleteBtn.setAttribute("aria-label", `Delete task: ${task.title}`);
    deleteBtn.appendChild(
      createIcon(
        [
          { tag: "polyline", attrs: { points: "3 6 5 6 21 6" } },
          { tag: "path", attrs: { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" } },
        ],
        15,
        2
      )
    );

    const deleteText = document.createElement("span");
    deleteText.textContent = "Delete";
    deleteBtn.appendChild(deleteText);

    actions.append(toggleBtn, deleteBtn);
    li.append(content, actions);

    return li;
  }

  /**
   * Render the filtered task list.
   */
  function renderTasks() {
    const filteredTasks = getFilteredTasks();
    taskListEl.innerHTML = "";

    const fragment = document.createDocumentFragment();
    for (const task of filteredTasks) {
      fragment.appendChild(createTaskElement(task));
    }

    taskListEl.appendChild(fragment);
    renderEmptyState(filteredTasks.length);

    if (visibleCountLabelEl) {
      const filterNames = {
        all: "all tasks",
        pending: "pending tasks",
        completed: "completed tasks",
      };
      const count = filteredTasks.length;
      const word = count === 1 ? "task" : "tasks";
      visibleCountLabelEl.textContent =
        state.filter === "all"
          ? `Showing ${count} ${word}`
          : `Showing ${count} ${filterNames[state.filter]}`;
    }
  }

  /**
   * Update active styling on filter buttons.
   */
  function renderFilters() {
    filterButtons.forEach((button) => {
      const isActive = button.dataset.filter === state.filter;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
  }

  /**
   * Re-render the entire UI from state.
   */
  function render() {
    renderDashboard();
    renderFilters();
    renderTasks();
  }

  // Handle new task submission
  taskFormEl.addEventListener("submit", (event) => {
    event.preventDefault();

    const value = taskInputEl.value.trim();
    if (!value) {
      formErrorEl.textContent = "Please enter a task title before adding.";
      taskInputEl.focus();
      return;
    }

    formErrorEl.textContent = "";
    addTask(value);
    taskInputEl.value = "";
    taskInputEl.focus();
  });

  // Clear validation message as soon as the user types
  taskInputEl.addEventListener("input", () => {
    if (formErrorEl.textContent && taskInputEl.value.trim()) {
      formErrorEl.textContent = "";
    }
  });

  // Handle complete/incomplete and delete clicks via event delegation
  taskListEl.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const taskItem = button.closest(".task-item");
    if (!taskItem) return;

    const taskId = taskItem.dataset.id;
    const action = button.dataset.action;

    if (action === "toggle") {
      toggleTask(taskId);
    } else if (action === "delete") {
      deleteTask(taskId);
    }
  });

  // Handle filter selection
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const nextFilter = button.dataset.filter;
      if (!nextFilter || nextFilter === state.filter) return;

      state.filter = nextFilter;
      render();
    });
  });

  // Highlight clicked navigation link
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.forEach((item) => item.classList.remove("is-active"));
      link.classList.add("is-active");
    });
  });

  // Initialize application on page load
  document.addEventListener("DOMContentLoaded", () => {
    state.tasks = loadTasks();
    render();
  });
})();

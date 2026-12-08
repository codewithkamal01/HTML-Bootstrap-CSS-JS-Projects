// 1. SELECT HTML ELEMENTS

// Form Elements
const taskForm = document.getElementById("taskForm");
const taskId = document.getElementById("taskId");
const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskPriority = document.getElementById("taskPriority");
const taskDate = document.getElementById("taskDate");

// Buttons
const addTaskBtn = document.getElementById("addTaskBtn");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");

// Search and Filter
const searchInput = document.getElementById("searchInput");
const filterSelect = document.getElementById("filterSelect");
const sortSelect = document.getElementById("sortSelect");

// Task Container
const taskList = document.getElementById("taskList");

// Statistics
const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");

// Modal
const modalTitle = document.getElementById("modalTitle");

const taskModal = new bootstrap.Modal(document.getElementById("taskModal"));

// 2. LOCAL STORAGE

const STORAGE_KEY = "taskflow_tasks";

// Load tasks from localStorage
function loadTasks() {
  try {
    const savedTasks = localStorage.getItem(STORAGE_KEY);

    return savedTasks ? JSON.parse(savedTasks) : [];
  } catch (error) {
    console.error("Error loading tasks:", error);

    return [];
  }
}

// Save tasks to localStorage
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// 3. INITIALIZE TASK ARRAY
let tasks = loadTasks();

// 4. CREATE TASK CARD
function createTaskCard(task) {
  // Main Column
  const column = document.createElement("div");

  column.className = "col-12 col-md-6 col-lg-4";

  // Task Card
  const card = document.createElement("div");

  card.className = "task-card";

  if (task.completed) {
    card.classList.add("completed");
  }

  // Header
  const header = document.createElement("div");

  header.className = "d-flex justify-content-between align-items-start mb-3";

  // Title
  const title = document.createElement("h5");

  title.className = "task-title";

  title.textContent = task.title;

  // Priority
  const priority = document.createElement("span");

  priority.className = `priority ${task.priority}`;

  priority.textContent = task.priority.toUpperCase();

  header.append(title, priority);

  // Description
  const description = document.createElement("p");

  description.className = "text-muted";

  description.textContent = task.description || "No description provided.";

  // Due Date
  const date = document.createElement("p");

  date.className = "small text-secondary";

  date.textContent = task.dueDate ? `Due: ${task.dueDate}` : "No due date";

  // Task Actions
  const actions = document.createElement("div");

  actions.className = "task-actions d-flex gap-2 flex-wrap";

  // Complete Button
  const completeBtn = document.createElement("button");

  completeBtn.className = "btn btn-sm btn-success";

  completeBtn.dataset.action = "complete";

  completeBtn.dataset.id = task.id;

  completeBtn.textContent = task.completed ? "Mark Pending" : "Complete";

  // Edit Button
  const editBtn = document.createElement("button");

  editBtn.className = "btn btn-sm btn-primary";

  editBtn.dataset.action = "edit";

  editBtn.dataset.id = task.id;

  editBtn.textContent = "Edit";

  // Delete Button
  const deleteBtn = document.createElement("button");

  deleteBtn.className = "btn btn-sm btn-danger";

  deleteBtn.dataset.action = "delete";

  deleteBtn.dataset.id = task.id;

  deleteBtn.textContent = "Delete";

  // Append Actions
  actions.append(completeBtn, editBtn, deleteBtn);

  // Build Card
  card.append(header, description, date, actions);

  column.appendChild(card);

  return column;
}

// 5. UPDATE STATISTICS

function updateStats() {
  const total = tasks.length;

  const completed = tasks.filter(function (task) {
    return task.completed;
  }).length;

  const pending = total - completed;

  totalTasks.textContent = total;

  completedTasks.textContent = completed;

  pendingTasks.textContent = pending;
}


// 6. RENDER TASKS

function renderTasks() {
  // Clear Previous Cards
  taskList.innerHTML = "";

  // Search
  const searchTerm = searchInput.value.trim().toLowerCase();

  let filteredTasks = tasks.filter(function (task) {
    return (
      task.title.toLowerCase().includes(searchTerm) ||
      (task.description || "").toLowerCase().includes(searchTerm)
    );
  });

  // Filter by Status
  const filterValue = filterSelect.value;

  if (filterValue === "pending") {
    filteredTasks = filteredTasks.filter(function (task) {
      return !task.completed;
    });
  } else if (filterValue === "completed") {
    filteredTasks = filteredTasks.filter(function (task) {
      return task.completed;
    });
  }

  // Sorting
  const sortValue = sortSelect.value;

  if (sortValue === "newest") {
    filteredTasks.sort(function (a, b) {
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  } else if (sortValue === "oldest") {
    filteredTasks.sort(function (a, b) {
      return new Date(a.createdAt) - new Date(b.createdAt);
    });
  } else if (sortValue === "priority") {
    const priorityOrder = {
      high: 3,
      medium: 2,
      low: 1,
    };

    filteredTasks.sort(function (a, b) {
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }

  // Empty State
  if (filteredTasks.length === 0) {
    const emptyMessage = document.createElement("div");

    emptyMessage.className = "col-12 empty-state";

    emptyMessage.textContent = "No tasks found. Add a new task!";

    taskList.appendChild(emptyMessage);
  }

  // Display Tasks
  filteredTasks.forEach(function (task) {
    const taskCard = createTaskCard(task);

    taskList.appendChild(taskCard);
  });

  // Update Statistics
  updateStats();
}


// 7. OPEN ADD TASK MODAL

addTaskBtn.addEventListener("click", function () {
  taskForm.reset();

  taskId.value = "";

  modalTitle.textContent = "Add New Task";

  taskModal.show();
});


// 8. ADD AND EDIT TASKS

taskForm.addEventListener("submit", function (event) {
  event.preventDefault();

  // Get Form Values
  const title = taskTitle.value.trim();

  const description = taskDescription.value.trim();

  const priority = taskPriority.value;

  const dueDate = taskDate.value;

  // Validation
  if (!title) {
    alert("Please enter a task title!");

    return;
  }

  // Check Existing Task ID
  const existingId = taskId.value;

  if (existingId) {
    // Find Existing Task
    const selectedTask = tasks.find(function (task) {
      return task.id === existingId;
    });

    // Update Task
    if (selectedTask) {
      selectedTask.title = title;

      selectedTask.description = description;

      selectedTask.priority = priority;

      selectedTask.dueDate = dueDate;
    }
  } else {
    // Create New Task
    const newTask = {
      id: crypto.randomUUID(),

      title: title,

      description: description,

      priority: priority,

      dueDate: dueDate,

      completed: false,

      createdAt: new Date().toISOString(),
    };

    // Add Task to Array
    tasks.push(newTask);
  }

  // Save and Update
  saveTasks();

  renderTasks();

  // Close Modal
  taskModal.hide();

  // Reset Form
  taskForm.reset();

  taskId.value = "";
});


// 9. COMPLETE, EDIT AND DELETE TASKS
// EVENT DELEGATION

taskList.addEventListener("click", function (event) {
  // Find Clicked Button
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  // Get Button Data
  const id = button.dataset.id;

  const action = button.dataset.action;

  // Find Selected Task
  const selectedTask = tasks.find(function (task) {
    return task.id === id;
  });

  if (!selectedTask) return;

  // COMPLETE TASK
  if (action === "complete") {
    selectedTask.completed = !selectedTask.completed;

    saveTasks();

    renderTasks();
  }

  // EDIT TASK
  else if (action === "edit") {
    taskId.value = selectedTask.id;

    taskTitle.value = selectedTask.title;

    taskDescription.value = selectedTask.description;

    taskPriority.value = selectedTask.priority;

    taskDate.value = selectedTask.dueDate;

    modalTitle.textContent = "Edit Task";

    taskModal.show();
  }

  // DELETE TASK
  else if (action === "delete") {
    const confirmDelete = confirm("Are you sure you want to delete this task?");

    if (confirmDelete) {
      tasks = tasks.filter(function (task) {
        return task.id !== id;
      });

      saveTasks();

      renderTasks();
    }
  }
});

// 10. SEARCH TASKS

searchInput.addEventListener("input", function () {
  renderTasks();
});

// 11. FILTER TASKS

filterSelect.addEventListener("change", function () {
  renderTasks();
});


// 12. SORT TASKS

sortSelect.addEventListener("change", function () {
  renderTasks();
});


// 13. CLEAR COMPLETED TASKS

clearCompletedBtn.addEventListener("click", function () {
  // Check Completed Tasks
  const hasCompletedTasks = tasks.some(function (task) {
    return task.completed;
  });

  if (!hasCompletedTasks) {
    alert("There are no completed tasks!");

    return;
  }

  // Confirmation
  const confirmClear = confirm(
    "Are you sure you want to clear all completed tasks?",
  );

  if (confirmClear) {
    // Keep Only Pending Tasks
    tasks = tasks.filter(function (task) {
      return !task.completed;
    });

    saveTasks();

    renderTasks();
  }
});


// 14. INITIAL APPLICATION RENDER
renderTasks();

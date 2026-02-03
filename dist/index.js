// "use strict";
// Object.defineProperty(exports, "__esModule", { value: true });
// ================= ELEMENTS =================
const tasktitle = document.querySelector("#form-control");
const Priority = document.querySelector("#form-select");
const duedate = document.querySelector("#form-date");
const description = document.querySelector("#form-area");
const deleetbtn = document.getElementById("cancelBtn");
const savebtn = document.getElementById("saveBtn");
const taskForm = document.getElementById("taskForm");
const titleError = document.getElementById("title-error");
const dateError = document.getElementById("date-error");
const charCount = document.getElementById("char-count");
const bootstrapModal = new bootstrap.Modal(document.getElementById("taskModal"));
// ================= STATE =================
let tasks = {
    todo: [],
    "in-progress": [],
    completed: [],
};
// ================= EVENTS =================
deleetbtn.addEventListener("click", () => {
    bootstrapModal.hide();
    clearInputs();
});
savebtn.addEventListener("click", (e) => {
    e.preventDefault();
    let isValid = true;
    if (tasktitle.value.trim().length < 3) {
        titleError.classList.remove("d-none");
        tasktitle.classList.add("is-invalid");
        isValid = false;
    }
    if (!duedate.value || !isTodayOrFuture(duedate.value)) {
        dateError.classList.remove("d-none");
        duedate.classList.add("is-invalid");
        isValid = false;
    }
    if (!isValid)
        return;
    if (editingTaskId) {
        updateTask();
    }
    else {
        addTask();
    }
});
// tasktitle.addEventListener("input", () => {
//   if (tasktitle.value.trim().length >= 3) {
//     titleError.classList.add("d-none");
//     tasktitle.classList.remove("is-invalid");
//   }
// });
description.addEventListener("input", (e) => {
    charCount.textContent = `${e.currentTarget.value.length} / 500`;
});
// ================= FUNCTIONS =================
function addTask() {
    const task = {
        id: Date.now(),
        title: tasktitle.value,
        description: description.value,
        priority: Priority.value,
        date: duedate.value,
    };
    tasks.todo.push(task);
    save();
    load();
    render();
    taskForm.reset();
    bootstrapModal.hide();
}
function save() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}
function load() {
    const data = localStorage.getItem("tasks");
    if (data) {
        tasks = JSON.parse(data);
    }
}
function render() {
    ["todo", "in-progress", "completed"].forEach((col) => {
        const container = document.getElementById(`tasks-${col}`);
        const count = document.getElementById(col === "todo"
            ? "taskTodoCount"
            : col === "in-progress"
                ? "taskInProgressCount"
                : "taskCompleteCount");
        container.innerHTML = "";
        if (count)
            count.textContent = `${tasks[col].length} Tasks`;
        tasks[col].forEach((task) => {
            container.innerHTML += `
        <div class="task-card card p-3 shadow-sm border mb-3">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <div class="d-flex align-items-center gap-2">
              <span class="dot bg-secondary"></span>
              <span class="task-id text-uppercase">${task.id}</span>
            </div>

            <div class="task-actions">
              <button class="btn btn-sm btn-light"  onclick="openEditTask('${col}', ${task.id})">
                <i class="fa-solid fa-pen small"></i>
              </button>
              <button class="btn btn-sm btn-light text-danger"
                onclick="deleteTask('${col}', ${task.id})">
                <i class="fa-solid fa-trash-can small"></i>
              </button>
            </div>
          </div>

          <h6 class="fw-semibold mb-2">${task.title}</h6>
          <p class="text-secondary mb-2">${task.description}</p>

          <div class="d-flex gap-2 mb-3">
            <span class="badge bg-info-subtle text-primary">${task.priority}</span>
          </div>

          <div class="d-flex gap-2">
            ${col !== "todo"
                ? `<button class="btn btn-sm btn-light"
                    onclick="moveTask('${col}','todo',${task.id})">
                    To Do
                  </button>`
                : ""}

            ${col !== "in-progress"
                ? `<button class="btn btn-sm btn-warning"
                    onclick="moveTask('${col}','in-progress',${task.id})">
                    Start
                  </button>`
                : ""}

            ${col !== "completed"
                ? `<button class="btn btn-sm btn-success"
                    onclick="moveTask('${col}','completed',${task.id})">
                    Complete
                  </button>`
                : ""}
          </div>
        </div>
      `;
        });
    });
}
function moveTask(from, to, id) {
    const task = tasks[from].find((t) => t.id === id);
    if (!task)
        return;
    tasks[from] = tasks[from].filter((t) => t.id !== id);
    tasks[to].push(task);
    save();
    load();
    render();
}
function deleteTask(column, id) {
    const taskIndex = tasks[column].findIndex(t => t.id == id);
    if (taskIndex === -1)
        return;
    tasks[column].splice(taskIndex, 1);
    save();
    load();
    render();
}
// make functions global for HTML onclick
window.deleteTask = deleteTask;
function clearInputs() {
    tasktitle.value = "";
    description.value = "";
    Priority.value = "Medium";
    duedate.value = "";
    titleError.classList.add("d-none");
    tasktitle.classList.remove("is-invalid");
    charCount.textContent = "0/500";
}
let editingTaskId = null;
let editingColumn = null;
function openEditTask(col, id) {
    const task = tasks[col].find(t => t.id === id);
    if (!task)
        return;
    editingTaskId = id;
    editingColumn = col;
    tasktitle.value = task.title;
    description.value = task.description;
    Priority.value = task.priority;
    duedate.value = task.date;
    bootstrapModal.show();
}
function updateTask() {
    if (editingTaskId === null || editingColumn === null)
        return;
    const task = tasks[editingColumn].find(t => t.id === editingTaskId);
    if (!task)
        return;
    task.title = tasktitle.value;
    task.description = description.value;
    task.priority = Priority.value;
    task.date = duedate.value;
    save();
    render();
    editingTaskId = null;
    editingColumn = null;
    taskForm.reset();
    bootstrapModal.hide();
}
// duedate.addEventListener("change", () => {
//   if (duedate.value && isTodayOrFuture(duedate.value)) {
//     dateError.classList.add("d-none");
//     duedate.classList.remove("is-invalid");
//   }
// });
function isTodayOrFuture(dateString) {
    const today = new Date();
    const selected = new Date(dateString);
    selected.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    return selected.getTime() >= today.getTime();
}
//# sourceMappingURL=index.js.map
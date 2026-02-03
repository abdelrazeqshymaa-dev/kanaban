// ================= ELEMENTS =================
const tasktitle = document.querySelector("#form-control") as HTMLInputElement;
const Priority = document.querySelector("#form-select") as HTMLSelectElement;
const duedate = document.querySelector("#form-date") as HTMLInputElement;
const description = document.querySelector("#form-area") as HTMLTextAreaElement;

const deleetbtn = document.getElementById("cancelBtn") as HTMLButtonElement;
const savebtn = document.getElementById("saveBtn") as HTMLButtonElement;
const taskForm = document.getElementById("taskForm") as HTMLFormElement;

const titleError = document.getElementById("title-error") as HTMLElement;
const dateError = document.getElementById("date-error") as HTMLElement;
const charCount = document.getElementById("char-count") as HTMLElement;

declare var bootstrap: any;
const bootstrapModal = new bootstrap.Modal(
  document.getElementById("taskModal")
);

// ================= TYPES =================
type column = "todo" | "in-progress" | "completed";

interface Task {
  id: number;
  title: string;
  description: string;
  priority:string;
  date: string;
}

interface Tasks {
  todo: Task[];
  "in-progress": Task[];
  completed: Task[];
}

// ================= STATE =================
let tasks: Tasks = {
  todo: [],
  "in-progress": [],
  completed: [],
};

// ================= EVENTS =================
deleetbtn.addEventListener("click", () => {
  bootstrapModal.hide();
  clearInputs()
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

  if (!isValid) return;


   if (editingTaskId) {
    updateTask();
  } else {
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
  charCount.textContent = `${(e.currentTarget as HTMLTextAreaElement).value.length} / 500`;
});

// ================= FUNCTIONS =================
function addTask(): void {
  const task: Task = {
    id:Date.now(),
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

function save(): void {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}
function load(): void {
  const data = localStorage.getItem("tasks");
  if (data) {
    tasks = JSON.parse(data);
  }
}

function render(): void {
  (["todo", "in-progress", "completed"] as column[]).forEach((col) => {
    const container = document.getElementById(`tasks-${col}`) as HTMLElement;
    
    const count = document.getElementById(
  col === "todo"
    ? "taskTodoCount"
    : col === "in-progress"
    ? "taskInProgressCount"
    : "taskCompleteCount"
);


    container.innerHTML = "";
    if (count) count.textContent = `${tasks[col].length} Tasks`;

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
            ${
              col !== "todo"
                ? `<button class="btn btn-sm btn-light"
                    onclick="moveTask('${col}','todo',${task.id})">
                    To Do
                  </button>`
                : ""
            }

            ${
              col !== "in-progress"
                ? `<button class="btn btn-sm btn-warning"
                    onclick="moveTask('${col}','in-progress',${task.id})">
                    Start
                  </button>`
                : ""
            }

            ${
              col !== "completed"
                ? `<button class="btn btn-sm btn-success"
                    onclick="moveTask('${col}','completed',${task.id})">
                    Complete
                  </button>`
                : ""
            }
          </div>
        </div>
      `;
    });
  });
}

function moveTask(from: column, to: column, id: number): void {
  const task = tasks[from].find((t) => t.id === id);
  if (!task) return;

  tasks[from] = tasks[from].filter((t) => t.id !== id);
  tasks[to].push(task);

  save();
  load();
  render();
}

function deleteTask(column:column,id:number):void{
  const taskIndex=tasks[column].findIndex(t=>t.id==id);
  if(taskIndex===-1)return;
  tasks[column].splice(taskIndex,1);
  save();
  load();
  render();
}
// make functions global for HTML onclick
(window as any).deleteTask = deleteTask;

function clearInputs() {
  

  tasktitle.value = "";
description.value = "";
  Priority.value = "Medium";
  duedate.value = "";

  titleError.classList.add("d-none");
  tasktitle.classList.remove("is-invalid");
  charCount.textContent = "0/500";
}
let editingTaskId: number | null = null;
let editingColumn: column | null = null;
function openEditTask(col: column, id: number): void {
  const task = tasks[col].find(t => t.id === id);
  if (!task) return;


  editingTaskId = id;
  editingColumn = col;

  
  tasktitle.value = task.title;
  description.value = task.description;
  Priority.value = task.priority;
  duedate.value = task.date;

  bootstrapModal.show();
}
function updateTask(): void {
  if (editingTaskId === null || editingColumn === null) return;

  const task = tasks[editingColumn].find(
    t => t.id === editingTaskId
  );
  if (!task) return;

  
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
function isTodayOrFuture(dateString: string): boolean {
  const today = new Date();
  const selected = new Date(dateString);
  selected.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  return selected.getTime() >= today.getTime();
}
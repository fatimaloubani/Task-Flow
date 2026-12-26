const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const priorityInput = document.getElementById("priorityInput");
const searchInput = document.getElementById("searchInput");
const filterInput = document.getElementById("filterInput");
const emptyMessage = document.getElementById("emptyMessage");
const themeBtn = document.getElementById("themeBtn");

let tasks = [];

try {
    const savedTasks = JSON.parse(localStorage.getItem("tasks")) || [];

    // Support tasks saved by the previous version
    tasks = savedTasks.map(task => {
        if (typeof task === "string") {
            return {
                id: Date.now() + Math.random(),
                text: task,
                priority: "Medium",
                completed: false
            };
        }

        return {
            id: task.id || Date.now() + Math.random(),
            text: task.text,
            priority: task.priority || "Medium",
            completed: Boolean(task.completed)
        };
    });
} catch {
    tasks = [];
}

let darkMode = localStorage.getItem("darkMode") === "true";

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const remaining = total - completed;

    const progress = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("remainingTasks").textContent = remaining;
    document.getElementById("progressText").textContent = progress + "%";
    document.getElementById("progressFill").style.width = progress + "%";
}

function displayTasks() {
    taskList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase();
    const filter = filterInput.value;

    const filteredTasks = tasks.filter(task => {
        const matchesSearch = task.text.toLowerCase().includes(searchText);

        const matchesFilter =
            filter === "All" ||
            (filter === "Active" && !task.completed) ||
            (filter === "Completed" && task.completed);

        return matchesSearch && matchesFilter;
    });

    emptyMessage.style.display =
        filteredTasks.length === 0 ? "block" : "none";

    filteredTasks.forEach(task => {
        const li = document.createElement("li");
        li.className = "task-item";

        const taskName = document.createElement("span");
        taskName.className = "task-text";

        if (task.completed) {
            taskName.classList.add("completed");
        }

        taskName.textContent = task.text;

        const priority = document.createElement("span");
        priority.className = "priority " + task.priority;
        priority.textContent = task.priority;

        const completeBtn = document.createElement("button");
        completeBtn.className = "action-btn";
        completeBtn.textContent = task.completed ? "Undo" : "Done";

        completeBtn.addEventListener("click", () => {
            task.completed = !task.completed;
            saveTasks();
            displayTasks();
        });

        const editBtn = document.createElement("button");
        editBtn.className = "action-btn edit-btn";
        editBtn.textContent = "Edit";

        editBtn.addEventListener("click", () => {
            const newText = prompt("Edit your task:", task.text);

            if (newText === null) return;

            if (newText.trim() === "") {
                alert("Task cannot be empty!");
                return;
            }

            task.text = newText.trim();
            saveTasks();
            displayTasks();
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "action-btn delete-btn";
        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", () => {
            tasks = tasks.filter(item => item.id !== task.id);
            saveTasks();
            displayTasks();
        });

        li.appendChild(taskName);
        li.appendChild(priority);
        li.appendChild(completeBtn);
        li.appendChild(editBtn);
        li.appendChild(deleteBtn);

        taskList.appendChild(li);
    });

    updateStats();
}

function addTask() {
    const text = taskInput.value.trim();

    if (text === "") {
        alert("Please enter a task!");
        return;
    }

    const newTask = {
        id: Date.now() + Math.random(),
        text: text,
        priority: priorityInput.value,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();
    displayTasks();

    taskInput.value = "";
    taskInput.focus();
}

addTaskBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        addTask();
    }
});

searchInput.addEventListener("input", displayTasks);
filterInput.addEventListener("change", displayTasks);

function applyTheme() {
    document.body.classList.toggle("dark", darkMode);
    themeBtn.textContent = darkMode ? "☀️ Light Mode" : "🌙 Dark Mode";
}

themeBtn.addEventListener("click", () => {
    darkMode = !darkMode;

    localStorage.setItem("darkMode", darkMode);
    applyTheme();
});

applyTheme();
displayTasks();
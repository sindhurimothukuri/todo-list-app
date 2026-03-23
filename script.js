// State Management
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';

// DOM Elements
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const itemsLeft = document.getElementById('items-left');
const clearCompleted = document.getElementById('clear-completed');
const filterBtns = document.querySelectorAll('.filter-btn');
const emptyState = document.getElementById('empty-state');
const toast = document.getElementById('toast');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateDate();
    renderTodos();
});

// Update Date
function updateDate() {
    const options = { weekday: 'long', month: 'short', day: 'numeric' };
    document.getElementById('current-date').innerText = new Date().toLocaleDateString('en-US', options);
}

// Add Todo
todoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = todoInput.value.trim();
    
    if (text !== "") {
        const newTodo = {
            id: Date.now(),
            text: text,
            completed: false
        };
        todos.push(newTodo);
        saveAndRender();
        todoInput.value = "";
        showToast("Task added!");
    } else {
        showToast("Please enter a task", "danger");
    }
});

// Render Todos
function renderTodos() {
    let filteredTodos = todos;
    if (currentFilter === 'pending') filteredTodos = todos.filter(t => !t.completed);
    if (currentFilter === 'completed') filteredTodos = todos.filter(t => t.completed);

    todoList.innerHTML = '';
    
    if (filteredTodos.length === 0) {
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.setAttribute('data-id', todo.id);
            li.innerHTML = `
                <div class="check-container" onclick="toggleTodo(${todo.id})">
                    <i class="${todo.completed ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle'}"></i>
                </div>
                <div class="todo-text" contenteditable="true" onblur="editTodo(${todo.id}, this)">${todo.text}</div>
                <div class="actions">
                    <button class="action-btn delete-btn" onclick="deleteTodo(${todo.id})">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
            `;
            todoList.appendChild(li);
        });
    }
    updateStats();
}

// Toggle Complete
window.toggleTodo = (id) => {
    todos = todos.map(todo => 
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    saveAndRender();
};

// Delete Todo
window.deleteTodo = (id) => {
    const item = document.querySelector(`[data-id="${id}"]`);
    item.style.transform = "translateX(50px)";
    item.style.opacity = "0";
    
    setTimeout(() => {
        todos = todos.filter(todo => todo.id !== id);
        saveAndRender();
        showToast("Task deleted", "danger");
    }, 300);
};

// Edit Todo
window.editTodo = (id, el) => {
    const newText = el.innerText.trim();
    todos = todos.map(todo => 
        todo.id === id ? { ...todo, text: newText } : todo
    );
    saveToLocal();
};

// Filters
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.getAttribute('data-filter');
        renderTodos();
    });
});

// Clear Completed
clearCompleted.addEventListener('click', () => {
    todos = todos.filter(todo => !todo.completed);
    saveAndRender();
});

// Helper Functions
function saveToLocal() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

function saveAndRender() {
    saveToLocal();
    renderTodos();
}

function updateStats() {
    const activeTodos = todos.filter(t => !t.completed).length;
    itemsLeft.innerText = `${activeTodos} item${activeTodos !== 1 ? 's' : ''} left`;
}

function showToast(message, type = "success") {
    toast.innerText = message;
    toast.style.background = type === "danger" ? "var(--danger)" : "var(--primary)";
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}
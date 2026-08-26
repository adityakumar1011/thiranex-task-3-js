// State Management
let todos = JSON.parse(localStorage.getItem('todos_state')) || [];
let currentFilter = 'all';

// DOM Selectors
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const filterButtons = document.querySelectorAll('.filter-btn');
const taskCounter = document.getElementById('task-counter');
const clearCompletedBtn = document.getElementById('clear-completed');

// Save to LocalStorage
const saveState = () => {
  localStorage.setItem('todos_state', JSON.stringify(todos));
};

// Render Tasks based on Filter
const renderTodos = () => {
  todoList.innerHTML = '';

  const filteredTodos = todos.filter((todo) => {
    if (currentFilter === 'active') return !todo.completed;
    if (currentFilter === 'completed') return todo.completed;
    return true;
  });

  filteredTodos.forEach((todo) => {
    const li = document.createElement('li');
    li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    li.dataset.id = todo.id;

    li.innerHTML = `
      <div class="todo-left">
        <input type="checkbox" class="toggle-check" ${todo.completed ? 'checked' : ''} aria-label="Mark task complete">
        <span class="todo-text">${escapeHTML(todo.text)}</span>
      </div>
      <div class="todo-actions">
        <button class="edit-btn" aria-label="Edit task">Edit</button>
        <button class="delete-btn" aria-label="Delete task">Delete</button>
      </div>
    `;

    todoList.appendChild(li);
  });

  updateMetrics();
};

// Helper: Sanitize HTML against XSS
const escapeHTML = (str) => {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
};

// Update active task count
const updateMetrics = () => {
  const activeCount = todos.filter(t => !t.completed).length;
  taskCounter.textContent = `${activeCount} ${activeCount === 1 ? 'item' : 'items'} left`;
};

// Create: Add Task
todoForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = todoInput.value.trim();
  if (!text) return;

  const newTodo = {
    id: Date.now().toString(),
    text: text,
    completed: false
  };

  todos.unshift(newTodo);
  saveState();
  renderTodos();
  todoInput.value = '';
});

// Event Delegation: Toggle, Edit, Delete
todoList.addEventListener('click', (e) => {
  const item = e.target.closest('.todo-item');
  if (!item) return;
  const id = item.dataset.id;

  // Toggle Complete
  if (e.target.classList.contains('toggle-check')) {
    todos = todos.map(todo => 
      todo.id === id ? { ...todo, completed: e.target.checked } : todo
    );
    saveState();
    renderTodos();
  }

  // Delete Task
  if (e.target.classList.contains('delete-btn')) {
    todos = todos.filter(todo => todo.id !== id);
    saveState();
    renderTodos();
  }

  // Edit Task
  if (e.target.classList.contains('edit-btn')) {
    const currentTodo = todos.find(todo => todo.id === id);
    const newText = prompt('Update your task:', currentTodo.text);
    if (newText !== null && newText.trim() !== '') {
      currentTodo.text = newText.trim();
      saveState();
      renderTodos();
    }
  }
});

// Filter Handlers
filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderTodos();
  });
});

// Clear Completed
clearCompletedBtn.addEventListener('click', () => {
  todos = todos.filter(todo => !todo.completed);
  saveState();
  renderTodos();
});

// Initial Render
renderTodos();
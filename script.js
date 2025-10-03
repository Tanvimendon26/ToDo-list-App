
        document.addEventListener('DOMContentLoaded', function() {
            // DOM Elements
            const modeToggle = document.getElementById('modeToggle');
            const todoInput = document.getElementById('todoInput');
            const addButton = document.getElementById('addButton');
            const todoList = document.getElementById('todoList');
            const searchInput = document.getElementById('searchInput');
            const emptyState = document.getElementById('emptyState');

            // App State
            let todos = JSON.parse(localStorage.getItem('todos')) || [];
            let editingId = null;

            // Event Listeners
            modeToggle.addEventListener('click', toggleDarkMode);
            addButton.addEventListener('click', addTodo);
            todoInput.addEventListener('keypress', e => {
                if (e.key === 'Enter') addTodo();
            });
            searchInput.addEventListener('input', filterTodos);

            // Initialize
            loadDarkModePreference();
            renderTodos();

            // Functions
            function toggleDarkMode() {
                const isDarkMode = document.body.classList.toggle('dark-mode');
                localStorage.setItem('darkMode', isDarkMode);
                modeToggle.textContent = isDarkMode ? '☀️' : '🌙';
            }

            function loadDarkModePreference() {
                const isDarkMode = localStorage.getItem('darkMode') === 'true';
                if (isDarkMode) {
                    document.body.classList.add('dark-mode');
                    modeToggle.textContent = '☀️';
                }
            }

            function addTodo() {
                const todoText = todoInput.value.trim();
                if (todoText === '') return;

                if (editingId !== null) {
                    // Update existing todo
                    const index = todos.findIndex(todo => todo.id === editingId);
                    if (index !== -1) {
                        todos[index].text = todoText;
                        editingId = null;
                        addButton.textContent = 'Add';
                    }
                } else {
                    // Add new todo
                    const newTodo = {
                        id: Date.now(),
                        text: todoText,
                        completed: false,
                        createdAt: new Date().toISOString()
                    };
                    todos.push(newTodo);
                }

                saveTodos();
                renderTodos();
                todoInput.value = '';
                todoInput.focus();
            }

            function deleteTodo(id) {
                todos = todos.filter(todo => todo.id !== id);
                
                if (editingId === id) {
                    editingId = null;
                    todoInput.value = '';
                    addButton.textContent = 'Add';
                }
                
                saveTodos();
                renderTodos();
            }

            function editTodo(id) {
                const todo = todos.find(todo => todo.id === id);
                if (todo) {
                    todoInput.value = todo.text;
                    todoInput.focus();
                    editingId = id;
                    addButton.textContent = 'Update';
                }
            }

            function toggleComplete(id) {
                const index = todos.findIndex(todo => todo.id === id);
                if (index !== -1) {
                    todos[index].completed = !todos[index].completed;
                    saveTodos();
                    renderTodos();
                }
            }

            function filterTodos() {
                const searchTerm = searchInput.value.toLowerCase();
                const filteredTodos = todos.filter(todo => 
                    todo.text.toLowerCase().includes(searchTerm)
                );
                renderTodoList(filteredTodos);
            }

            function saveTodos() {
                localStorage.setItem('todos', JSON.stringify(todos));
            }

            function renderTodos() {
                if (searchInput.value.trim() !== '') {
                    filterTodos();
                } else {
                    renderTodoList(todos);
                }
            }

            function renderTodoList(todosToRender) {
                todoList.innerHTML = '';
                
                if (todosToRender.length === 0) {
                    emptyState.style.display = 'block';
                } else {
                    emptyState.style.display = 'none';
                    
                    todosToRender.forEach(todo => {
                        const todoItem = document.createElement('li');
                        todoItem.className = `todo-item ${todo.completed ? 'completed' : ''}`;
                        
                        todoItem.innerHTML = `
                            <input type="checkbox" class="checkbox" ${todo.completed ? 'checked' : ''}>
                            <span class="todo-text">${escapeHtml(todo.text)}</span>
                            <div class="actions">
                                <button class="btn edit-btn">✏️</button>
                                <button class="btn delete-btn">🗑️</button>
                            </div>
                        `;
                        
                        const checkbox = todoItem.querySelector('.checkbox');
                        const editBtn = todoItem.querySelector('.edit-btn');
                        const deleteBtn = todoItem.querySelector('.delete-btn');
                        
                        checkbox.addEventListener('change', () => toggleComplete(todo.id));
                        editBtn.addEventListener('click', () => editTodo(todo.id));
                        deleteBtn.addEventListener('click', () => deleteTodo(todo.id));
                        
                        todoList.appendChild(todoItem);
                    });
                }
            }
            
            // Helper function to escape HTML
            function escapeHtml(text) {
                const div = document.createElement('div');
                div.textContent = text;
                return div.innerHTML;
            }
        });
    

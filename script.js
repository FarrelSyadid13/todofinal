const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addTaskButton');
const errorMsg = document.getElementById('errorMessage');
const taskList = document.getElementById('taskList');
const taskCounter = document.getElementById('taskCount');

const API_URL = '/api/todos';

function updateCounter() {
  const totalTasks = taskList.children.length;
  const completedTasks = document.querySelectorAll('#taskList li.completed').length;
  taskCounter.textContent = `${completedTasks} from ${totalTasks} tasks completed`;
}

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || 'Permintaan API gagal');
  }

  return result;
}


function createTaskElement(task) {
  const li = document.createElement('li');
  li.dataset.id = task.id;

  if (task.completed) {
    li.classList.add('completed');
  }

  const taskLeft = document.createElement('div');
  taskLeft.className = 'task-left';

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = task.completed;

  const span = document.createElement('span');
  span.className = 'task-text';
  span.textContent = task.text;

 
  checkbox.addEventListener('change', async function () {
    li.classList.toggle('completed', checkbox.checked);
    updateCounter();

    try {
      await apiRequest(`${API_URL}/${task.id}`, {
        method: 'PUT',
        body: JSON.stringify({ completed: checkbox.checked })
      });
    } catch (error) {
      checkbox.checked = !checkbox.checked;
      li.classList.toggle('completed', checkbox.checked);
      updateCounter();
      errorMsg.textContent = error.message;
      errorMsg.style.display = 'block';
    }
  });

  taskLeft.appendChild(checkbox);
  taskLeft.appendChild(span);


  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'delete-btn';
  deleteBtn.textContent = 'Delete';


  deleteBtn.addEventListener('click', async function () {
    try {
      await apiRequest(`${API_URL}/${task.id}`, { method: 'DELETE' });
      li.remove();
      updateCounter();
    } catch (error) {
      errorMsg.textContent = error.message;
      errorMsg.style.display = 'block';
    }
  });

  li.appendChild(taskLeft);
  li.appendChild(deleteBtn);
  taskList.appendChild(li);
}


async function addTask() {
  const taskText = taskInput.value.trim();

  if (taskText === '') {
    errorMsg.textContent = 'Task cannot be empty!';
    errorMsg.style.display = 'block';
    return;
  }

  errorMsg.style.display = 'none';

  try {
    const result = await apiRequest(API_URL, {
      method: 'POST',
      body: JSON.stringify({ text: taskText })
    });

    createTaskElement(result.data);
    taskInput.value = '';
    updateCounter();
  } catch (error) {
    errorMsg.textContent = error.message;
    errorMsg.style.display = 'block';
  }
}


async function loadTasks() {
  try {
    const result = await apiRequest(API_URL);
    taskList.replaceChildren();
    result.data.forEach(createTaskElement);
    updateCounter();
  } catch (error) {
    errorMsg.textContent = error.message;
    errorMsg.style.display = 'block';
  }
}


addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', function (e) {
  if (e.key === 'Enter') {
    addTask();
  }
});


loadTasks();
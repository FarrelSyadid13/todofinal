const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addTaskButton');
const errorMsg = document.getElementById('errorMessage');
const taskList = document.getElementById('taskList');
const taskCounter = document.getElementById('taskCount');

// Ganti dengan URL dan Anon Key dari Project Settings > API di Supabase
const SUPABASE_URL = 'https://ivxmtpenfdsodmvyokiq.supabase.co/rest/v1/todos';
const SUPABASE_KEY = 'sb_publishable_esaQuG6NOAGvnVkt2-XPmQ_GRL0YuCG';

function updateCounter() {
  const totalTasks = taskList.children.length;
  const completedTasks = document.querySelectorAll('#taskList li.completed').length;
  taskCounter.textContent = `${completedTasks} from ${totalTasks} tasks completed`;
}

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      'apikey': SUPABASE_KEY,
      'Authorization': `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });

  if (!response.ok) {
    throw new Error(`Permintaan API gagal (${response.status})`);
  }

  // Method DELETE/PATCH Supabase bisa mengembalikan body kosong (204 No Content)
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

function createTaskElement(task) {
  const li = document.createElement('li');
  li.dataset.id = task.id;
  if (task.completed) li.classList.add('completed');

  const taskLeft = document.createElement('div');
  taskLeft.className = 'task-left';

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = task.completed;

  const span = document.createElement('span');
  span.className = 'task-text';
  span.textContent = task.text;

  // UPDATE status (Supabase menggunakan PATCH dan filter ?id=eq.ID)
  checkbox.addEventListener('change', async function () {
    li.classList.toggle('completed', checkbox.checked);
    updateCounter();

    try {
      await apiRequest(`${SUPABASE_URL}?id=eq.${task.id}`, {
        method: 'PATCH',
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

  // DELETE data berdasarkan ID
  deleteBtn.addEventListener('click', async function () {
    try {
      await apiRequest(`${SUPABASE_URL}?id=eq.${task.id}`, {
        method: 'DELETE'
      });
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

// POST tambah data baru
async function addTask() {
  const taskText = taskInput.value.trim();
  if (taskText === '') {
    errorMsg.textContent = 'Task cannot be empty!';
    errorMsg.style.display = 'block';
    return;
  }
  errorMsg.style.display = 'none';

  try {
    const result = await apiRequest(SUPABASE_URL, {
      method: 'POST',
      headers: { 'Prefer': 'return=representation' }, // Agar Supabase mengembalikan data baru
      body: JSON.stringify({ text: taskText, completed: false })
    });

    createTaskElement(result[0]);
    taskInput.value = '';
    updateCounter();
  } catch (error) {
    errorMsg.textContent = error.message;
    errorMsg.style.display = 'block';
  }
}

// GET ambil semua data terurut berdasarkan ID
async function loadTasks() {
  try {
    const data = await apiRequest(`${SUPABASE_URL}?select=*&order=id.asc`);
    taskList.replaceChildren();
    data.forEach(createTaskElement);
    updateCounter();
  } catch (error) {
    errorMsg.textContent = error.message;
    errorMsg.style.display = 'block';
  }
}

addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') addTask();
});

loadTasks();
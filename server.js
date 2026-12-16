const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;


app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));


let todos = [
  { id: 1, text: "Nyuci baju", completed: false },
  { id: 2, text: "Mancing", completed: false },
  { id: 3, text: "Tidur", completed: true }
];


app.get('/api/todos', (req, res) => {
  res.status(200).json({
    success: true,
    message: "Data to-do berhasil diambil",
    data: todos
  });
});


app.post('/api/todos', (req, res) => {
  const { text } = req.body;


  if (!text || text.trim() === "") {
    return res.status(400).json({
      success: false,
      message: "Field 'text' tidak boleh kosong!"
    });
  }


  const newTodo = {
    id: todos.length > 0 ? todos[todos.length - 1].id + 1 : 1,
    text: text.trim(),
    completed: false
  };

 
  todos.push(newTodo);

 
  res.status(201).json({
    success: true,
    message: "To-do berhasil ditambahkan",
    data: newTodo
  });
});


app.put('/api/todos/:id', (req, res) => {
  const id = Number(req.params.id);
  const todo = todos.find((item) => item.id === id);

  if (!todo) {
    return res.status(404).json({
      success: false,
      message: "To-do tidak ditemukan"
    });
  }

  if (typeof req.body.completed !== 'boolean') {
    return res.status(400).json({
      success: false,
      message: "Field 'completed' harus berupa boolean"
    });
  }

  todo.completed = req.body.completed;

  res.status(200).json({
    success: true,
    message: "To-do berhasil diperbarui",
    data: todo
  });
});


app.delete('/api/todos/:id', (req, res) => {
  const id = Number(req.params.id);
  const todoIndex = todos.findIndex((item) => item.id === id);

  if (todoIndex === -1) {
    return res.status(404).json({
      success: false,
      message: "To-do tidak ditemukan"
    });
  }

  const deletedTodo = todos.splice(todoIndex, 1)[0];

  res.status(200).json({
    success: true,
    message: "To-do berhasil dihapus",
    data: deletedTodo
  });
});


app.listen(PORT, () => {
  console.log(`Server berjalan aktif di http://localhost:${PORT}`);
});

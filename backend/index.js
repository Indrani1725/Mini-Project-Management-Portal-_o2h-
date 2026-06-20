const express = require('express');
const cors = require('cors');
const tasksRoute = require('./routes/tasks');
const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());
app.use('/tasks', tasksRoute);

app.get('/', (req, res) => {
  res.json({ message: 'o2h Task Manager backend is running' });
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});

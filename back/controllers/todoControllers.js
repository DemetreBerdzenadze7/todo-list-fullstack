import Todo from "../models/todoModels.js";

const getTodos = async (req, res) => {
  const todos = await Todo.find({ userId: req.user.id });

  res.json(todos);
};

const createTodo = async (req, res) => {
  const { task } = req.body;

  if (!task || !task.trim())
    return res.status(400).json({ message: "Please fill the task field" });

  const newTodo = new Todo({
    task,
    userId: req.user.id,
  });

  await newTodo.save();

  res.status(201).json({ newTodo, message: "New task is added!" });
};

const updateTodo = async (req, res) => {
  const { task, completed } = req.body;

  // task is optional here (toggle sends only completed), but if it is sent it can't be empty
  if (task !== undefined && !task.trim())
    return res.status(400).json({ message: "Please fill the task field" });

  const todo = await Todo.findOneAndUpdate(
    {
      _id: req.params.id,
      userId: req.user.id,
    },
    { task, completed },
    { returnDocument: "after", runValidators: true },
  );

  if (!todo) return res.status(404).json({ message: "Todo not found!" });

  res.json({ todo, message: "Todo is updated!" });
};

const deleteTodo = async (req, res) => {
  const todo = await Todo.findOneAndDelete({
    _id: req.params.id,
    userId: req.user.id,
  });

  if (!todo) return res.status(404).json({ message: "Todo not found!" });

  res.json({ message: "Todo deleted!" });
};

export { getTodos, createTodo, updateTodo, deleteTodo };

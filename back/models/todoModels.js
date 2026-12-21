import mongoose from "mongoose";

const todosSchema = new mongoose.Schema({
  task: { type: String, required: [true, "Task title is required!"] },
  completed: { type: Boolean, required: true },
  userId: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now },
});

const Todo = mongoose.model("Todo", todosSchema);

export default Todo;

import express from "express";
import {
  createTodo,
  deleteTodo,
  getTodos,
  updateTodo,
} from "../controllers/todoControllers.js";
import auth from "../middlewares/auth.js";

const todosRoutes = express.Router();

todosRoutes.use(auth);

todosRoutes.route("/").get(getTodos).post(createTodo);
todosRoutes.route("/:id").patch(updateTodo).delete(deleteTodo);

export default todosRoutes;

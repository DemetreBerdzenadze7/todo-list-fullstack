import express from "express";
import morgan from "morgan";
import userRoutes from "./routes/userRoutes.js";
import todosRoutes from "./routes/todosRoutes.js";
import errorHandling from "./middlewares/errorHandling.js";

const app = express();

app.use(express.json());

if (process.env.NODE_ENV === "development") app.use(morgan("dev"));

app.use("/api/users", userRoutes);
app.use("/api/todos", todosRoutes);

app.use(errorHandling);

export default app;

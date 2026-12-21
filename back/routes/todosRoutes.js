import express from "express";

const todosRoutes = express.Router();

todosRoutes.route("/");
todosRoutes.route("/:id");

export default todosRoutes;

import express from "express";
import { signUp } from "../controllers/userControllers.js";

const userRoutes = express.Router();

userRoutes.route("/").post(signUp);
userRoutes.route("/:id");

export default userRoutes;

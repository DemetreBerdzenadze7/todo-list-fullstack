import express from "express";
import { signUp, signIn } from "../controllers/userControllers.js";

const userRoutes = express.Router();

userRoutes.route("/").post(signUp);
userRoutes.route("/signIn").post(signIn);

export default userRoutes;

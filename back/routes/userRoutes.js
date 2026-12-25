import express from "express";
import {
  signUp,
  signIn,
  forgotPassword,
  resetPassword,
} from "../controllers/userControllers.js";

const userRoutes = express.Router();

userRoutes.route("/").post(signUp);
userRoutes.route("/signIn").post(signIn);
userRoutes.route("/forgot-password").post(forgotPassword);
userRoutes.route("/reset-password").post(resetPassword);

export default userRoutes;

import User from "../models/userModels.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const signUp = async (req, res) => {
  const { name, email, password } = req.body;

  if (
    !name ||
    !name.trim() ||
    !email ||
    !email.trim() ||
    !password ||
    !password.trim()
  )
    return res.status(400).json({ message: "Please fill all inputs!" });

  if (password.length < 6)
    return res
      .status(400)
      .json({ message: "Password's minimum length must be 6" });

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = new User({
    name,
    email,
    password: hashedPassword,
  });

  await newUser.save();
  res.status(201).json({ message: "User created!" });
};

export { signUp };

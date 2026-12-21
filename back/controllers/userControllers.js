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

const signIn = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !email.trim() || !password || !password.trim())
    return res.status(400).json({ message: "Please fill all inputs!" });

  const user = await User.findOne({ email: email });

  if (!user) return res.status(404).json({ message: "User not found!" });

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid)
    return res.status(400).json({ message: "Password is incorrect!" });

  const token = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );

  const userObj = user.toObject();

  delete userObj.password;

  res.json({ token, user: userObj, message: "Logged in successfully!" });
};

export { signUp, signIn };

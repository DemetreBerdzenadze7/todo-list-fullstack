import User from "../models/userModels.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import OtpCodes from "../models/otpCodesModels.js";
import sendEmail from "../utils/emailServices.js";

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

const forgotPassword = async (req, res) => {
  const { email } = req.body;

  if (!email || !email.trim())
    return res.status(400).json({ message: "Please fill input!" });

  const user = await User.findOne({ email });

  if (!user) return res.status(404).json({ message: "User not found!" });

  const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
  const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

  await OtpCodes.deleteMany({ userId: user._id });
  await OtpCodes.create({ userId: user._id, otpCode, otpExpiry });

  await sendEmail(
    email,
    "Password Reset OTP Code",
    `<h1>Password Reset OTP Code</h1>
      <p>You requested a password reset. Use the following OTP code to reset your password:</p>
      <h2 style="color: #4CAF50; font-size: 32px; letter-spacing: 5px; text-align: center;">${otpCode}</h2>
      <p>This code will expire in 10 minutes.</p>
      <p>If you didn't request this, please ignore this email.</p>`,
  );

  res.json({ message: "OTP sent to your email" });
};

const resetPassword = async (req, res) => {
  const { email, otpCode, newPassword } = req.body;

  if (
    !email ||
    !email.trim() ||
    !otpCode ||
    !otpCode.trim() ||
    !newPassword ||
    !newPassword.trim()
  )
    return res.status(400).json({ message: "Please fill all inputs!" });

  const user = await User.findOne({ email });

  if (!user) return res.status(404).json({ message: "User not found!" });

  const code = await OtpCodes.findOne({ userId: user._id });

  if (!code) return res.status(404).json({ message: "OTP Code not found!" });

  if (code.otpCode !== otpCode || code.otpExpiry < new Date())
    return res.status(404).json({ message: "Invalid OTP code" });

  if (newPassword.length < 6)
    return res.status(400).json({ message: "Password min length is 6" });

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  await User.findOneAndUpdate(
    { email },
    { password: hashedPassword },
    { returnDocument: "after", runValidators: true },
  );

  await OtpCodes.deleteMany({ userId: user._id });

  res.json({ message: "Password updated!!" });
};

export { signUp, signIn, forgotPassword, resetPassword };

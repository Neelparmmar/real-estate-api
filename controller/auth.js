import { sendPasswordResetEmail, sendWelcomeEmail } from "../helper/email.js";
import validator from "email-validator";
import { User } from "../models/auth.js";
import { nanoid } from "nanoid";
import jwt from "jsonwebtoken";
import { comparePassword, hashPassword } from "../helper/auth.js";
export const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email?.trim()) {
    return res.status(400).json({ error: "email is required" });
  }
  if (!validator.validate(email)) {
    return res.status(400).json({ error: "Invalid email format" });
  }
  if (!password?.trim()) {
    return res.status(400).json({ error: "Password is required" });
  }
  if (password?.length < 6) {
    return res
      .status(400)
      .json({ error: "Password must be at least 6 characters long" });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      try {
        await sendWelcomeEmail(email);
        const hashedPassword = await hashPassword(password);
        const createdUser = await User.create({
          email,
          password: hashedPassword,
          username: nanoid(6),
        });
        const token = jwt.sign(
          { _id: createdUser._id },
          process.env.JWT_SECRET,
          {
            expiresIn: "7d",
          }
        );
        return res.json({
          user: createdUser,
          token,
        });
      } catch (error) {
        console.error("Error sending welcome email:", error);
        return res.status(400).json({
          error: `Invalid Email. Please Try Another Email.`,
        });
      }
    }
    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid password" });
    }
    const token = jwt.sign({ _id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });
    res.json({
      user,
      token,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Server error. Please try again." });
  }
};

export const forgotPassword = async (req, res) => {
  const { email } = req.body;

  if (!email?.trim()) {
    return res.status(400).json({ error: "email is required" });
  }
  const user = await User.findOne({ email });

  if (!user) {
    return res.status(400).json({ error: "No user found with that email" });
  }
  const newPassword = nanoid(6);
  user.password = await hashPassword(newPassword);
  await user.save();

  // Send new password via email
  try {
    await sendPasswordResetEmail(email, newPassword);
    return res.json({ message: "Password reset email sent successfully" });
  } catch (error) {
    console.error("error password reset email:", error);
    return res
      .status(500)
      .json({ error: "Failed to send password reset email" });
  }
};

export const currentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    res.json({ user });
  } catch (error) {
    console.log(error);
    res.json({ error: "Server error. Please try again." });
  }
};

export const updatePassword = async (req, res) => {
  let { password } = req.body;

  password = password?.trim();
  if (!password) {
    return res.status(400).json({ error: "Password is required" });
  }
  if (password.length < 6) {
    return res
      .status(400)
      .json({ error: "Password must be at least 6 characters long" });
  }
  const user = await User.findById(req.user._id);
  const hashedPassword = await hashPassword(password);

  await User.findByIdAndUpdate(
    req.user._id,
    {
      password: hashedPassword,
    },
    { new: true }
  );
  res.json({ ok: true });
};
export const updateUsername = async (req, res) => {
  try {
    let { username } = req.body;

    username = username?.trim();

    if (!username) {
      return res.status(400).json({ error: "Username is required" });
    }
    const existingUser = await User.findOne({ username: username });
    if (existingUser) {
      return res.status(400).json({ error: "Username is already taken" });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        username,
      },
      { new: true }
    );
    user.password = undefined;

    res.json({ user });
  } catch (error) {
    console.error("Error updating username:", error);
    res
      .status(500)
      .json({ error: "Username is already taken. try another one." });
  }
};

import jwt from "jsonwebtoken";
import { User } from "../models/auth.js";
export const requireSignIn = (req, res, next) => {
  try {
    const decoded = jwt.verify(
      req.headers.authorization,
      process.env.JWT_SECRET
    );
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ error: "Unauthorized. Please sign in." });
  }
};

export const checkRole = (role) => (req, res, next) => {
  if (req.user.role !== role) {
    return res.status(403).json({
      error: "You do not have the required role.",
    });
  }
  next();
};

export const isAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user.role.includes("Admin")) {
      return res.status(403).json({
        error: "Admin resource. Access denied.",
      });
    }
    next();
  } catch (error) {
    console.error("Admin Middleware Error:", error);
    return res.status(500).json({
      error,
    });
  }
};

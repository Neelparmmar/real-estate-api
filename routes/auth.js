// routes/auth.js
import express from "express";
import * as auth from "../controller/auth.js";
import { requireSignIn } from "../middleware/auth.js";

const router = express.Router();

// Route for login
router.post("/login", auth.login);
router.post("/forgot-password", auth.forgotPassword);
router.get("/current-user", requireSignIn, auth.currentUser);
router.put("/update-password", requireSignIn, auth.updatePassword);
router.post("/update-username", requireSignIn, auth.updateUsername);

export default router;

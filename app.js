import "dotenv/config";
import "./db.js";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import authRoutes from "./routes/auth.js";
import adRoutes from "./routes/ad.js";
import helmet from "helmet";
import compression from "compression";

import rateLimit from "express-rate-limit";
const app = express();

//middleware
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));
app.use(helmet());
app.use(compression());

//rate limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes)
  message: "Too many requests from this IP, please try again later.",
});
app.use(limiter);

//routes
app.use("/api", authRoutes);
app.use("/api/ad", adRoutes);

//global error handler middleware

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send("Something Went Wrong!");
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`server is running on port : ${PORT}`);
});

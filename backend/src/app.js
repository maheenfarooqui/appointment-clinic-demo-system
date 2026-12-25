import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";
import connectDb from "./db/db.js";
import authRoute from "./routes/auth.route.js";
import doctorRoute from "./routes/doctor.route.js";
import appointmentRoute from "./routes/appointment.route.js";
import adminRoute from "./routes/admin.route.js";

const app = express();

const corsOptions = {
  origin: [
    "https://mini-final-hackathone-c4is.vercel.app",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
  ],
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.set("trust proxy", 1);
app.use(cors(corsOptions));
app.use(helmet());
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

const rateLimitMessage = (message) => ({ success: false, message });

// Brute-force protection on login/register: 10 attempts per 15 minutes per IP.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: rateLimitMessage("Too many attempts. Please try again in 15 minutes."),
});

// General API limit: 300 requests per 15 minutes per IP.
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: rateLimitMessage("Too many requests. Please slow down."),
});

app.use("/api", apiLimiter);
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);

app.get("/", (req, res) => {
  return res.status(200).json({
    success: true,
    service: "You Care Clinic API",
    healthCheck: "/api/health",
  });
});

app.get("/api/health", async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      await connectDb();
    }
    return res.status(200).json({ success: true, database: "connected" });
  } catch (error) {
    console.error("Health check database connection failed:", error.name);
    return res.status(503).json({
      success: false,
      database: "disconnected",
      message: "Database connection failed.",
    });
  }
});

app.use(async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      await connectDb();
    }
    return next();
  } catch (error) {
    console.error("Database connection failed:", error);
    return res.status(500).json({
      success: false,
      message: "Database connection failed.",
    });
  }
});

app.use("/api/auth", authRoute);
app.use("/api/doctors", doctorRoute);
app.use("/api/appointments", appointmentRoute);
app.use("/api/admin", adminRoute);

app.use((req, res) => {
  return res.status(404).json({ success: false, message: "API endpoint not found." });
});

// Central error handler: bad JSON, oversized bodies, anything unexpected -> clean JSON, never a stack trace.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Invalid JSON in request body." });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ success: false, message: "Request body is too large." });
  }
  console.error("Unhandled error:", err);
  return res.status(err.status || 500).json({ success: false, message: "Something went wrong." });
});

export default app;

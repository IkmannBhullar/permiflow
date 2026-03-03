
// PermitFlow Backend API (Express)

import express from "express";

import cors from "cors";

// Import dotenv so we can read values from .env into process.env
import dotenv from "dotenv";
import app from "./app.js"; // Import the Express app from app.js
import authRoutes from "./routes/authRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import permitRoutes from "./routes/permitRoutes.js";
import inspectionRoutes from "./routes/inspectionRoutes.js";
import searchRoutes from "./routes/searchRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";

dotenv.config();

const app = express();

//CORS - The Local dev is running on http://localhost:5173
//Production will be process.env.CLIENT_URL 

const allowed = [
  "http://localhost:5173",
  process.env.CLIENT_URL, 
].filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    // Allow requests with no origin
    if (!origin) return cb(null, true);

    if (allowed.includes(origin)) return cb(null, true);

    return cb(new Error("Not allowed by CORS: " + origin));
  },
  credentials: true, // Allow credentials (cookies, authorization headers)
}));

// Allow Express to parse JSON request bodies
app.use(express.json());

// Health check route to see if server is running
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "PermitFlow API is running" });
});

// Register all the routes
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/permits", permitRoutes);
app.use("/api/inspections", inspectionRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/reports", reportRoutes);


const PORT = process.env.PORT || 4000; // Default to 4000 if PORT is not set in environment variables

app.listen(PORT, () => {
  console.log(`PermitFlow API running on http://localhost:${PORT}`);
});
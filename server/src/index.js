// server/src/index.js
// PermitFlow Backend API (Express)

// Import Express (web server framework)
import express from "express";

// Import CORS so the frontend can call this backend
import cors from "cors";

// Import dotenv so we can read values from .env into process.env
import dotenv from "dotenv";

// Load environment variables from the .env file
dotenv.config();

// Create the Express app
const app = express();

// Enable CORS for all routes (development-friendly)
app.use(cors());

// Allow Express to parse JSON request bodies
app.use(express.json());

// Health check route (used for local testing + Render checks)
app.get("/api/health", (req, res) => {
  // Send a JSON response so we know the API is running
  res.json({ status: "ok", message: "PermitFlow API is running" });
});

// Choose the port from .env, or default to 4000
const PORT = process.env.PORT || 4000;

// Start the server
app.listen(PORT, () => {
  console.log(`PermitFlow API running on http://localhost:${PORT}`);
});
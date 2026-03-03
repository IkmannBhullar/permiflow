import express from "express";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import permitRoutes from "./routes/permitRoutes.js";
import inspectionRoutes from "./routes/inspectionRoutes.js";
import searchRoutes from "./routes/searchRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";

const app = express(); // Create Express app instance

app.use(cors()); // Cors is enabled for all routes by default
app.use(express.json());

app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "PermitFlow API is running" }); //confirm API is up and running
});

app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/permits", permitRoutes);
app.use("/api/inspections", inspectionRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/reports", reportRoutes);

export default app;
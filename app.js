// app.js
const express = require("express");
const morgan = require("morgan");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const taskRoutes = require("./routes/taskRoutes");
const syncRoutes = require("./routes/syncRoutes");
const batchRoutes = require("./routes/batchRoutes");
const errorHandler = require("./middleware/errorHandler");

dotenv.config();
const app = express();

// Connect to DB
connectDB();

// Middleware
app.use(express.json());
app.use(morgan("dev"));

// Root route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to Task Sync API",
    status: "running",
    timestamp: new Date().toISOString(),
  });
});

// Health route
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.use("/api/tasks", taskRoutes);
app.use("/api", syncRoutes);
app.use("/api", batchRoutes);

// Error handler
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

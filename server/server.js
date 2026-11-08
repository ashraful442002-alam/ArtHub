const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./src/config/db");
const {
  notFound,
  errorHandler,
} = require("./src/middleware/error.middleware");

const authRoutes = require("./src/routes/auth.routes");
const artworkRoutes = require("./src/routes/artwork.routes");

const app = express();

const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
  })
);

app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/artworks", artworkRoutes);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "ArtHub Server is running!",
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "ArtHub API is healthy!",
  });
});

// 404 handler
app.use(notFound);

// Global error handler
app.use(errorHandler);

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`ArtHub server running on http://localhost:${PORT}`);
  });
};

startServer();
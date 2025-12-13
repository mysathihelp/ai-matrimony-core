const express = require("express");
const fs = require("fs");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 3000;

// Base test route
app.get("/", (req, res) => {
  res.json({ message: "✅ Hostinger test working fine" });
});

// Simple API test route
app.get("/api/profiles", (req, res) => {
  const dbPath = path.join(__dirname, "db", "profiles.json");
  if (!fs.existsSync(dbPath)) {
    return res.status(404).json({ error: "profiles.json not found", path: dbPath });
  }
  try {
    const data = JSON.parse(fs.readFileSync(dbPath, "utf8"));
    res.json({ status: "ok", count: data.length, data });
  } catch (err) {
    res.status(500).json({ error: "cannot read profiles", details: err.message });
  }
});

// 404 handler
app.get("*", (req, res) => {
  res.status(404).json({ error: "Route not found", path: req.path });
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`✅ Server is running on port ${PORT}`);
});

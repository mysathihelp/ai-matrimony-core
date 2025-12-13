const express = require("express");
const path = require("path");
const fs = require("fs");
const chokidar = require("chokidar");
const { processFileWithOCR } = require("./services/ocrService");
const { parseBiodataTextToProfile } = require("./services/aiParser");
const { saveProfileIfNotDuplicate } = require("./services/dbService");

const app = express();
const PORT = process.env.PORT || 3000;

import express from "express";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Base test route
app.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "AI Matrimony Core – Phase 1 running successfully!"
  });
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});


app.get("/", (req, res) => {
  res.json({ status: "ok", message: "AI Matrimony Core – Phase 1 running" });
});

app.get("/api/profiles", (req, res) => {
  try {
    const dbPath = path.join(__dirname, "db", "profiles.json");
    if (!fs.existsSync(dbPath)) return res.json([]);
    const data = JSON.parse(fs.readFileSync(dbPath, "utf-8") || "[]");
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "cannot read profiles" });
  }
});

async function handleSingleFile(filePath) {
  const text = await processFileWithOCR(filePath);
  const profile = await parseBiodataTextToProfile(text);
  const savedInfo = await saveProfileIfNotDuplicate(profile, filePath);
  return { file: path.basename(filePath), savedInfo };
}

function startFolderWatcher() {
  const uploadsDir = path.join(__dirname, "data", "uploads");
  const processedDir = path.join(__dirname, "data", "processed");
  if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
  if (!fs.existsSync(processedDir)) fs.mkdirSync(processedDir, { recursive: true });

  const watcher = chokidar.watch(uploadsDir, { persistent: true, ignoreInitial: false });

  watcher.on("add", async (filePath) => {
    try {
      const result = await handleSingleFile(filePath);
      const dest = path.join(processedDir, path.basename(filePath));
      fs.renameSync(filePath, dest);
      console.log("Processed & moved:", result.file);
    } catch (e) {
      console.error("Error processing file", filePath, e);
    }
  });
}

startFolderWatcher();

app.listen(PORT, () => {
  console.log(`AI Matrimony Core running on port ${PORT}`);
});

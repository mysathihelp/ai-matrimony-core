const express = require("express");
const fs = require("fs");
const path = require("path");
const OpenAI = require("openai");

const app = express();
const PORT = process.env.PORT || 3000; 

require("dotenv").config(); // <- .env फाइलमधले variables लोड होतील

console.log("OPENAI_API_KEY in runtime:", process.env.OPENAI_API_KEY ? "Loaded" : "Missing");

// Base test route
app.get("/", (req, res) => {
  res.json({ message: "✅ Hostinger test working fine" });
});
// /api/profiles route जसाच्या तसा ठेव
app.get("/api/profiles", (req, res) => {
  const dbPath = path.join(__dirname, "db", "profiles.json");
  if (!fs.existsSync(dbPath)) {
    return res
      .status(404)
      .json({ error: "profiles.json not found", path: dbPath });
  }
  try {
    const data = JSON.parse(fs.readFileSync(dbPath, "utf8"));
    res.json({ status: "ok", count: data.length, data });
  } catch (err) {
    res.status(500).json({ error: "cannot read profiles", details: err.message });
  }
});

// इथे client एकदाच तयार कर
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, // आता .env मधून येईल
});

app.get("/api/ai-test", async (req, res) => {
  try {
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: "AI test OK?" }],
    });

    res.json({
      status: "success",
      message: "✅ OpenAI API working fine",
      reply: response.choices[0].message.content,
    });
  } catch (error) {
    console.error("AI test error:", error);
    res.status(500).json({
      error: "OpenAI test failed",
      details: error.message,
    });
  }
});


// Simple API test route – profiles list
app.get("/api/profiles", (req, res) => {
  const dbPath = path.join(__dirname, "db", "profiles.json");

  if (!fs.existsSync(dbPath)) {
    return res.status(404).json({
      error: "profiles.json not found",
      path: dbPath,
    });
  }

  try {
    const data = JSON.parse(fs.readFileSync(dbPath, "utf8"));
    res.json({ status: "ok", count: data.length, data });
  } catch (err) {
    res.status(500).json({
      error: "cannot read profiles",
      details: err.message,
    });
  }
});

// ✅ OpenAI test route – हा 404 च्या वर असला पाहिजे
app.get("/api/ai-test", async (req, res) => {
  try {
    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: "AI test OK?" }],
    });

    res.json({
      status: "success",
      message: "✅ OpenAI API working fine",
      reply: response.choices[0].message.content,
    });
  } catch (error) {
    console.error("AI test error:", error);
    res.status(500).json({
      error: "OpenAI test failed",
      details: error.message,
    });
  }
});

// 404 handler शेवटी ठेव
app.get("*", (req, res) => {
  res.status(404).json({ error: "Route not found", path: req.path });
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`✅ Server is running on port ${PORT}`);
});

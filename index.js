// ===========================
// AI Matrimony Core - Main Server
// ===========================

const express = require("express");
const fs = require("fs");
const path = require("path");
const OpenAI = require("openai"); // ✅ OpenAI SDK import at top

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// ---------------------------------
// Base Test Route
// ---------------------------------
app.get("/", (req, res) => {
  res.json({ message: "✅ Hostinger test working fine" });
});

// ---------------------------------
// Profiles API Route
// ---------------------------------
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

// ---------------------------------
// ✅ OpenAI API Test Route (404 च्या आधी ठेवायचा)
// ---------------------------------
app.get("/api/ai-test", async (req, res) => {
  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    // छोटा टेस्ट मेसेज OpenAI कडे पाठवतो
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: "Say hello from AI Matrimony Core!" }],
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

// ---------------------------------
// 404 Handler (सर्वात शेवटी ठेवायचा)
// ---------------------------------
app.get("*", (req, res) => {
  res.status(404).json({ error: "Route not found", path: req.path });
});

// ---------------------------------
// Start Server
// ---------------------------------
app.listen(PORT, "0.0.0.0", () => {
  console.log(`✅ Server is running on port ${PORT}`);
});

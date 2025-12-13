// ===========================
// AI Matrimony Core - Stable Hostinger Version
// ===========================

const express = require("express");
const fs = require("fs");
const path = require("path");
const OpenAI = require("openai");

const app = express();
const PORT = process.env.PORT || 3000;

app.disable("x-powered-by");
app.use(express.json());

// -----------------------------
// ✅ Base route
// -----------------------------
app.get("/", (req, res) => {
  res.json({ message: "✅ Hostinger test working fine" });
});

// -----------------------------
// ✅ Profiles route
// -----------------------------
app.get("/api/profiles", (req, res) => {
  const dbPath = path.join(__dirname, "db", "profiles.json");

  if (!fs.existsSync(dbPath)) {
    return res.status(404).json({ error: "profiles.json not found" });
  }

  try {
    const data = JSON.parse(fs.readFileSync(dbPath, "utf8"));
    res.json({ status: "ok", count: data.length, data });
  } catch (error) {
    res.status(500).json({ error: "cannot read profiles", details: error.message });
  }
});

// -----------------------------
// ✅ OpenAI Test Route (404 च्या आधीच असला पाहिजे)
// -----------------------------
app.get("/api/ai-test", async (req, res) => {
  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: "Hello from AI Matrimony Core!" }],
    });

    res.json({
      status: "success",
      message: "✅ OpenAI API working fine",
      reply: completion.choices[0].message.content,
    });
  } catch (error) {
    console.error("AI test failed:", error);
    res.status(500).json({
      error: "OpenAI test failed",
      details: error.message,
    });
  }
});

// -----------------------------
// ❌ Universal 404 handler (must be last)
// -----------------------------
app.use((req, res) => {
  res.status(404).json({ error: "Route not found", path: req.path });
});

// -----------------------------
// ✅ Start server
// -----------------------------
app.listen(PORT, "0.0.0.0", () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});

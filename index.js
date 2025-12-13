// ===========================================
// AI Matrimony Core - Hostinger Stable Version
// ===========================================

require("dotenv").config(); // .env support (optional)
const express = require("express");
const fs = require("fs");
const path = require("path");
const OpenAI = require("openai");

const app = express();
const PORT = process.env.PORT || 3000;

app.disable("x-powered-by");
app.use(express.json());

// -------------------------------------------
// ✅ Base Test Route
// -------------------------------------------
app.get("/", (req, res) => {
  res.json({
    message: "✅ Hostinger test working fine",
    routes: ["/api/profiles", "/api/ai-test", "/api/env-check"],
  });
});

// -------------------------------------------
// ✅ Profiles Route
// -------------------------------------------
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
  } catch (error) {
    res
      .status(500)
      .json({ error: "cannot read profiles", details: error.message });
  }
});

// -------------------------------------------
// ✅ Environment Check Route (तपासणीसाठी)
// -------------------------------------------
app.get("/api/env-check", (req, res) => {
  res.json({
    PORT: process.env.PORT,
    NODE_ENV: process.env.NODE_ENV,
    OPENAI_KEY_PRESENT: !!process.env.OPENAI_API_KEY,
  });
});

// -------------------------------------------
// ✅ OpenAI Test Route (404 च्या आधी असला पाहिजे)
// -------------------------------------------
app.get("/api/ai-test", async (req, res) => {
  try {
    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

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

// -------------------------------------------
// ❌ 404 Handler (सर्वात शेवटी ठेवायचा)
// -------------------------------------------
app.use((req, res) => {
  res.status(404).json({ error: "Route not found", path: req.path });
});

// -------------------------------------------
// ✅ Start Server
// -------------------------------------------
app.listen(PORT, "0.0.0.0", () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});

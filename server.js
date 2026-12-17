import express from "express";
import dotenv from "dotenv";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();
const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3001;

app.use(helmet({ contentSecurityPolicy: false }));

// Allow the GitHub Pages frontend to call this API.
const allowedOrigin = "https://saarsgpt.github.io";
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin === allowedOrigin) {
    res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  }
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.use(express.json({ limit: "40kb" }));
app.use("/api/", rateLimit({ windowMs: 60 * 1000, limit: 20, standardHeaders: "draft-7", legacyHeaders: false }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, aiConfigured: Boolean(process.env.OPENAI_API_KEY) });
});

app.post("/api/chat", async (req, res) => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return res.status(503).json({ error: "AI is not configured yet. Add OPENAI_API_KEY in the Render environment settings." });
  const { instructions, messages } = req.body || {};
  if (typeof instructions !== "string" || !Array.isArray(messages) || messages.length === 0 || messages.length > 30) {
    return res.status(400).json({ error: "Invalid chat request." });
  }
  const cleanMessages = messages.map(m => ({
    role: m?.role === "assistant" ? "assistant" : "user",
    content: String(m?.content || "").slice(0, 5000)
  }));
  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        instructions: instructions.slice(0, 6000) + "\nKeep the conversation appropriate for a teenage audience. Do not provide explicit sexual content, graphic violence, or dangerous instructions.",
        input: cleanMessages,
        max_output_tokens: 700
      })
    });
    const data = await response.json();
    if (!response.ok) {
      console.error("AI provider error:", data?.error?.message || response.status);
      return res.status(502).json({ error: "The AI provider returned an error. Check your model setting and API account." });
    }
    const reply = data.output_text || (data.output || []).flatMap(x => x.content || []).filter(x => x.type === "output_text").map(x => x.text).join("\n");
    if (!reply) return res.status(502).json({ error: "The AI returned an empty response. Try again." });
    res.json({ reply });
  } catch (error) {
    console.error("Chat request failed:", error.message);
    res.status(500).json({ error: "Could not contact the AI service." });
  }
});

app.use(express.static(path.join(__dirname, "dist")));
app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "dist", "index.html"), err => {
    if (err) res.status(404).send("Build the frontend first with npm run build.");
  });
});

app.listen(PORT, "0.0.0.0", () => console.log(`SaarsGPT server running on port ${PORT}`));

import express from "express";
import dotenv from "dotenv";
import graph from "./graph.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(express.json());

// Allow cross-origin requests from local or hosted frontend origins via CORS_ORIGIN
app.use((req, res, next) => {
  const allowedOrigins = (process.env.CORS_ORIGIN || "*")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
  const requestOrigin = req.headers.origin;

  if (allowedOrigins.includes("*")) {
    res.header("Access-Control-Allow-Origin", "*");
  } else if (requestOrigin && allowedOrigins.includes(requestOrigin)) {
    res.header("Access-Control-Allow-Origin", requestOrigin);
    res.header("Vary", "Origin");
  }

  res.header("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

app.get("/health", (req, res) => {
  return res.json({ message: "healthy" });
});

app.post("/chat", async (req, res) => {
  try {
    const { query } = req.body || {};

    if (!query || typeof query !== "string" || !query.trim()) {
      return res.status(400).json({ error: "Query is required." });
    }

    const aiMsg = await graph.invoke({
      messages: [{ role: "user", content: query }],
    });

    const lastMessage = aiMsg.messages.at(-1);

    const response = Array.isArray(lastMessage?.content)
      ? lastMessage.content
          .filter((block) => block.type === "text" && block.thought !== true)
          .map((block) => block.text)
          .join("\n")
      : (lastMessage?.content ?? "");

    return res.json({ response });
  } catch (error) {
    console.error("Chat error:", error);
    return res.status(500).json({ error: "Internal server error." });
  }
});

app.listen(port, () => {
  console.log("Server started at", port);
});

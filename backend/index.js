import express from "express";
import dotenv from "dotenv";
import llm from "./config/llm.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(express.json());

app.get("/health", (req, res) => {
  return res.json({ message: "healthy" });
});

app.post("/chat", async (req, res) => {
  const { query } = req.body;
  const aiMsg = await llm.invoke([
    new SystemMessage("You are a helpful assistant"),
    new HumanMessage(query),
  ]);

  return res.json(aiMsg.content);
});

app.listen(port, () => {
  console.log("Server started at", port);
});

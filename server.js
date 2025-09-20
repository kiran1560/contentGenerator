import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import fetch from "node-fetch"; // For calling Gemini API

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const API_KEY = process.env.GEMINI_API_KEY;

// API endpoint
app.post("/api/ask", async (req, res) => {
  try {
    let userPrompt = req.body.prompt;

    // If summarization requested, enforce word limit
    if (userPrompt.toLowerCase().includes("summarize")) {
      userPrompt = `Summarize the following text in 150-250 words only:\n\n${userPrompt}`;
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: userPrompt }] }],
        }),
      }
    );

    const data = await response.json();
    const output =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No response from Gemini.";

    res.json({ reply: output });
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});

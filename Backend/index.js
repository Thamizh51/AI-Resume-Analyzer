const express = require("express");
const multer = require("multer");
const cors = require("cors");
const fs = require("fs");
const pdfParse = require("pdf-parse");
require("dotenv").config();

const Groq = require("groq-sdk");

const app = express();
const upload = multer({ dest: "uploads/" });

app.use(cors());

// Groq setup
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// Test route
app.get("/", (req, res) => {
  res.send("Server running with Groq 🚀");
});

// Upload + Analyze route
app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // 📄 Read PDF
    const dataBuffer = fs.readFileSync(file.path);
    const pdfData = await pdfParse(dataBuffer);
    const resumeText = pdfData.text.slice(0, 4000);

    if (!resumeText.trim()) {
      return res.status(400).json({ error: "Empty resume" });
    }

    // 🤖 Groq AI analysis
    const response = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant", // 🔥 better for structured output
      messages: [
        {
          role: "system",
          content: "You are a strict JSON generator. Always return valid JSON only.",
        },
        {
          role: "user",
          content: `
Return ONLY valid JSON. No explanation.

Format:
{
  "score": number(out of 100),
  "strengths": ["detailed point"],
  "weaknesses": ["detailed point"],
  "suggestions": ["detailed point"]
}

Rules:
- Minimum 4 points each
- Each point 2–3 lines
- No text outside JSON

Resume:
${resumeText}
          `,
        },
      ],
    });

    let text = response.choices[0].message.content;

    // 🧠 Extract JSON safely
    let analysis;

    try {
      const match = text.match(/\{[\s\S]*\}/);

      if (!match) {
        throw new Error("No JSON found");
      }

      analysis = JSON.parse(match[0]);
    } catch (err) {
      console.error("JSON Parse Failed 👉", err);

      // fallback (send raw text)
      analysis = {
        raw: text,
      };
    }

    // 🧹 delete uploaded file
    fs.unlinkSync(file.path);

    // ✅ Send structured response
    res.json({
      message: "Analysis complete",
      analysis,
    });

  } catch (error) {
    console.error("ERROR 👉", error);

    res.status(500).json({
      error: error.message,
    });
  }
});

// Start server
const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
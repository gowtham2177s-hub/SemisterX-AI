import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import fs from "fs";
import* as pdfParse from "pdf-parse";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("."));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const upload = multer({ dest: "uploads/" });

// Chat Route
app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: message,
    });

    res.json({
      reply: response.text,
    });
  } catch (error) {
    console.log(error);

    res.json({
      reply: "Error connecting AI",
    });
  }
});

// PDF Upload Route
app.post("/upload-pdf", upload.single("pdf"), async (req, res) => {
  try {
    const buffer = fs.readFileSync(req.file.path);

    const pdfData = await pdfParse.default(buffer);

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `
Summarize this PDF as study notes:

${pdfData.text}
      `,
    });

    res.json({
      summary: response.text,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      summary: "PDF processing failed",
    });
  }
});
app.post("/quiz", async (req, res) => {
  try {

    const { content } = req.body;

    const prompt = `
Create a study quiz from the content below.

Requirements:
- 5 MCQs
- 3 True/False
- 2 Short Answer Questions
- Provide answers at the end

CONTENT:
${content}
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    res.json({
      quiz: response.text,
    });

  } catch (error) {

    console.log(error);

    res.json({
      quiz: "Quiz generation failed",
    });

  }
});
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
app.post("/youtube-summary", async (req, res) => {
  try {
    const { url } = req.body;

    const prompt = `
    Summarize this YouTube video.

    Video URL:
    ${url}

    Give:
    1. Key points
    2. Important concepts
    3. Short summary
    `;

    const response =
      await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

    res.json({
      summary: response.text,
    });
  } catch (err) {
    console.log(err);

    res.json({
      summary: "Failed to summarize video",
    });
  }
});
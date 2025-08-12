// backend/routes/ai.js
import express from "express";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();
const router = express.Router();

// Gemini setup
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });

// ---------- Test Case Summary ----------
router.post("/summary", async (req, res) => {
  const { selectedFiles } = req.body;

  // Add debug logging
  console.log("📝 Received request with files:", selectedFiles);

  // Improved validation for repository names
  if (
    !selectedFiles ||
    !Array.isArray(selectedFiles) ||
    selectedFiles.length === 0
  ) {
    console.log("❌ Invalid or empty file selection");
    return res.status(400).json({
      error: "Invalid file selection",
      message:
        "Please ensure you have selected valid files from the repository",
    });
  }

  try {
    // Modify the prompt to be more specific
    const prompt = `
Generate test case summaries for these files: ${selectedFiles.join(", ")}

For each file, provide a JSON object with:
1. file: the filename
2. summary: specific test scenarios needed

Return ONLY a valid JSON array like this:
[
  {
    "file": "filename.ext",
    "summary": "Test scenarios description"
  }
]`.trim();

    console.log("🤖 Sending prompt to Gemini:", prompt);

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    console.log("🔍 Received response:", text);

    // Parse JSON with better error handling
    try {
      const data = JSON.parse(text);
      if (!Array.isArray(data)) {
        throw new Error("Response is not an array");
      }
      return res.json(data);
    } catch (parseError) {
      console.error("📊 JSON parsing error:", parseError);
      // Try to extract JSON from response
      const jsonStart = text.indexOf("[");
      const jsonEnd = text.lastIndexOf("]") + 1;
      if (jsonStart === -1 || jsonEnd === -1) {
        throw new Error("Could not find valid JSON in response");
      }
      const jsonStr = text.substring(jsonStart, jsonEnd);
      const data = JSON.parse(jsonStr);
      return res.json(data);
    }
  } catch (error) {
    console.error("❌ Gemini API error:", error);
    return res.status(500).json({
      error: "Failed to generate summary",
      message: error.message,
      details: error.stack,
    });
  }
}); // <-- This is the correct closing for the route handler

// ---------- Test Code Generation ----------
router.post("/generate-code", async (req, res) => {
  const { file, summary } = req.body;

  if (!file || !summary) {
    return res.status(400).json({ error: "Missing file or summary" });
  }

  try {
    const prompt = `
You are an expert software developer. Based on the following test case summary:

"${summary}"

Write a complete test case using a popular testing framework (e.g., Jest for JavaScript, PyTest for Python, etc.) for the source file: "${file}".

Only return the test code. Do not explain anything.`.trim();

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const code = response.text();

    res.json({ file, code });
  } catch (error) {
    console.error("Gemini code generation error:", error.message);
    res.status(500).json({ error: "Failed to generate test code" });
    console.error("Full Gemini error:", error); // ADD THIS
  }
});

export default router;

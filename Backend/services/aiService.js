const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const generateQuestions = async (topic) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `Generate 5 multiple-choice quiz questions about "${topic}". 
    Format the response STRICTLY as a JSON array of objects.
    
    IMPORTANT FORMATTING:
    1. Math: Use LaTeX enclosed in $$(e.g.$$E=mc^2$$). Escape backslashes (e.g. \\\\pi).
    2. Code: Use markdown code blocks.
    
    JSON Structure:
    [
      {
        "id": 1,
        "question": "Question text",
        "options": ["A", "B", "C", "D"],
        "correctAnswer": 0,
        "explanation": "Why it's correct"
      }
    ]
    RETURN ONLY JSON. NO MARKDOWN BLOCK MARKERS.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();
    
    // Cleanup potential markdown formatting from AI
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    return JSON.parse(text);
  } catch (error) {
    console.error("AI Gen Error:", error);
    // Fallback if AI fails
    return [
      {
        id: 1,
        question: "AI Service Unavailable. What is 2 + 2?",
        options: ["3", "4", "5", "6"],
        correctAnswer: 1,
        explanation: "Basic arithmetic."
      }
    ];
  }
};

module.exports = { generateQuestions };
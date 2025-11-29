export const generateQuestions = async (topic) => {
  const apiKey = "AIzaSyAcRlntiSPIce3YQ8k4c5lOadEJwHzbU8E"; 
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
  
  const prompt = `Generate 5 multiple-choice quiz questions about "${topic}". 
  Format the response STRICTLY as a JSON array of objects.
  
  IMPORTANT FORMATTING RULES:
  1. For Math/Science: Use LaTeX enclosed in $$for display equations (e.g.$$E=mc^2$$) or $ for inline equations (e.g. $\\pi$).
  2. For Programming: Use markdown code blocks (e.g. \`\`\`python ... \`\`\`) for code snippets or single backticks for inline code.
  
  CRITICAL JSON REQUIREMENT: 
  - You MUST escape backslashes in LaTeX strings. For example, to write \\pi, you must output "\\\\pi" in the JSON string. 
  - To write \\int, you must output "\\\\int".

  Each object must have: 
  "id" (number), "question" (string), "options" (array of 4 strings), 
  "correctAnswer" (index number 0-3), "explanation" (string).`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" }
      })
    });

    if (!response.ok) throw new Error('AI API Error');
    const data = await response.json();
    let text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (text) text = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(text);
  } catch (error) {
    console.error("AI Generation failed:", error);
    return []; // Return empty or fallback
  }
};

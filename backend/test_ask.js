require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testAsk() {
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ 
      model: "gemini-flash-latest",
      systemInstruction: 'You are a helpful tutor for students. Explain answers in a simple, clear, and beginner-friendly way.'
    });

    const result = await model.generateContent("Hello");
    const response = await result.response;
    const answer = await response.text();
    console.log("SUCCESS:", answer);
  } catch (error) {
    console.error("ERROR CAUGHT:", error);
  }
}

testAsk();

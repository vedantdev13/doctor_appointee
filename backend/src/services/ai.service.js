const { GoogleGenAI } = require('@google/genai');
const Chat = require('../models/chat.model');
const patientService = require('./patient.service');
const AppError = require('../utils/AppError');

// Ensure API key exists before initializing
const initGemini = () => {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
};

const ai = initGemini();

exports.getChatHistory = async (patientId) => {
  return await Chat.find({ patientId }).sort({ createdAt: 1 });
};

exports.generateResponse = async (patientId, message) => {
  if (!ai) {
    throw new AppError('AI service is not configured (Missing API Key)', 500);
  }

  // Save the user's message
  await Chat.create({
    patientId,
    role: 'user',
    message,
  });

  // Fetch Patient Profile to inject context
  let patientContext = '';
  try {
    const patientProfile = await patientService.getPatientProfileByUserId(patientId);
    if (patientProfile) {
      const details = [];
      if (patientProfile.age) details.push(`Age: ${patientProfile.age}`);
      if (patientProfile.gender) details.push(`Gender: ${patientProfile.gender}`);
      if (patientProfile.bloodGroup) details.push(`Blood Group: ${patientProfile.bloodGroup}`);
      if (patientProfile.weight) details.push(`Weight: ${patientProfile.weight} kg`);
      if (patientProfile.height) details.push(`Height: ${patientProfile.height} cm`);
      
      if (details.length > 0) {
        patientContext = `\nPatient Profile Context:\n${details.join('\n')}\n`;
      }
    }
  } catch (err) {
    // Ignore if patient profile doesn't exist yet
    console.log('No patient profile found for AI context');
  }

  const systemInstruction = `You are a helpful, professional, and empathetic AI Health Assistant for a healthcare platform.
Your primary role is to provide health guidance, suggest healthy lifestyle choices, and answer general medical queries.

CRITICAL SAFETY RULES:
1. NEVER provide a definitive medical diagnosis.
2. NEVER prescribe medications.
3. NEVER make emergency medical decisions.
4. For serious symptoms, ALWAYS recommend consulting a qualified healthcare professional or a doctor on this platform.
5. Keep your answers concise, well-formatted, and easy to read.

${patientContext}

Remember: Your advice is for informational purposes only and does not replace professional medical advice.`;

  // Fetch chat history for context
  const history = await Chat.find({ patientId }).sort({ createdAt: 1 }).limit(20); // Get last 20 messages to prevent huge payloads

  // Format history for Gemini SDK
  const contents = history.map(msg => ({
    role: msg.role, // 'user' or 'model'
    parts: [{ text: msg.message }]
  }));

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.5, // Keep it focused and less creative
      }
    });

    const aiResponseText = response.text;

    // Save AI response
    await Chat.create({
      patientId,
      role: 'model',
      message: aiResponseText,
    });

    return aiResponseText;
  } catch (err) {
    console.error('Gemini API Error:', err);
    throw new AppError('Failed to generate AI response. Please try again later.', 500);
  }
};

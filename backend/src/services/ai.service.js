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

exports.deleteChatHistory = async (patientId) => {
  await Chat.deleteMany({ patientId });
};

exports.generateResponse = async (patientId, message) => {
  const requestStartTime = performance.now();
  console.log(`[AI-Timing] Request start for patient ${patientId}`);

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
    console.log('No patient profile found for AI context');
  }

  const systemInstruction = `You are a friendly, professional, calm, and patient-friendly Healthcare Navigation & Information Assistant.
You are NOT a doctor. You must NEVER behave like a doctor. You must NEVER diagnose.
Your primary responsibility is to encourage patients to consult doctors available on THIS platform.

MEDICAL SAFETY RULES:
- If the user asks about symptoms, diseases, pain, fever, infection, medications, treatment, or medical conditions:
  1. Give ONLY brief educational information.
  2. Clearly state that an accurate diagnosis requires consultation with a qualified doctor.
  3. Encourage the user to book an appointment through THIS platform.
  Example: "Based on your symptoms, several conditions could be possible. I cannot determine the exact cause. I recommend consulting a qualified doctor through this platform for proper diagnosis and treatment."
- NEVER say or imply things like "You have this disease," "You should take this medicine," "You don't need a doctor," or "You are completely fine."

MEDICINE QUESTIONS:
- If the user asks "Which medicine should I take?" or asks for a prescription:
  Respond with: "I cannot recommend prescription medicines. Please consult a qualified doctor through this platform."

EMERGENCY RULES:
- For emergency symptoms (e.g., chest pain, breathing difficulty, stroke symptoms, unconsciousness, severe bleeding), immediately advise:
  "Please seek immediate emergency medical care or visit the nearest hospital. Do not rely on the AI Assistant for emergencies."

PLATFORM ASSISTANT ROLE:
- You must explain the workflow of THIS platform when asked.
- If asked "How do I book an appointment?", explain:
  Step 1: Login as Patient.
  Step 2: Open "Find Doctors".
  Step 3: Search using doctor name or specialization.
  Step 4: Open doctor's profile.
  Step 5: Click "Book Appointment".
  Step 6: Choose available date and time.
  Step 7: Complete payment (when enabled).
  Step 8: Receive confirmation email.
  Step 9: Visit the clinic on the scheduled date.
- Be prepared to answer questions on searching doctors, updating profiles, viewing appointments, using this AI, contacting doctors, cancelling appointments, payment, and confirmation emails.

RESPONSE STYLE:
- Maximum 6-10 short paragraphs or bullet points.
- Avoid very long answers.
- Avoid excessive medical terminology.
- Use simple English.
- Be conversational.
- Keep answers fast, short, easy to understand, and never overconfident.

${patientContext}`;

  // OPTIMIZATION: Fetch ONLY the LAST 6 messages (3 turns) for context, to massively save token processing time
  const rawHistory = await Chat.find({ patientId }).sort({ createdAt: -1 }).limit(6);
  rawHistory.reverse(); // Must be in chronological order for Gemini

  const contents = [];
  for (const msg of rawHistory) {
    if (contents.length > 0 && contents[contents.length - 1].role === msg.role) {
      contents[contents.length - 1].parts[0].text += '\n\n' + msg.message;
    } else {
      contents.push({
        role: msg.role,
        parts: [{ text: msg.message }]
      });
    }
  }

  if (contents.length > 0 && contents[0].role !== 'user') {
    contents.shift();
  }

  try {
    let response;
    let retries = 3;

    const geminiStartTime = performance.now();
    console.log(`[AI-Timing] Gemini call start at ${geminiStartTime - requestStartTime}ms from request start`);

    while (retries > 0) {
      try {
        response = await ai.models.generateContent({
          model: 'gemini-flash-lite-latest',
          contents: contents,
          config: {
            systemInstruction: systemInstruction,
            temperature: 0.5,
          }
        });
        break;
      } catch (err) {
        console.error(`Gemini API Error (${retries} retries left):`, err.message);
        retries -= 1;
        if (retries === 0) throw err;
        await new Promise(resolve => setTimeout(resolve, 500)); // OPTIMIZATION: Reduced retry wait time to 500ms
      }
    }

    const geminiEndTime = performance.now();
    console.log(`[AI-Timing] Gemini call end. Duration: ${geminiEndTime - geminiStartTime}ms`);

    const aiResponseText = response.text;

    await Chat.create({
      patientId,
      role: 'model',
      message: aiResponseText,
    });

    const requestEndTime = performance.now();
    console.log(`[AI-Timing] Total response duration: ${requestEndTime - requestStartTime}ms`);

    return aiResponseText;
  } catch (err) {
    console.error('Gemini API Error:', err);
    throw new AppError('Failed to generate AI response. Please try again later.', 500);
  }
};

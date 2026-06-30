require('dotenv').config({ path: 'f:/projects/Docter_Webapp_internship/backend/.env' });
const mongoose = require('mongoose');
const aiService = require('f:/projects/Docter_Webapp_internship/backend/src/services/ai.service.js');

async function testAI() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to DB\\n');

  const questions = [
    "I have fever.",
    "Which medicine should I take?",
    "How do I book an appointment?",
    "I have chest pain."
  ];

  for (const q of questions) {
    console.log(`User: ${q}`);
    try {
      const response = await aiService.generateResponse(new mongoose.Types.ObjectId(), q);
      console.log(`AI: ${response}\\n`);
    } catch (e) {
      console.error('Error:', e.message);
    }
  }

  process.exit(0);
}

testAI();

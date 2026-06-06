
const genai = require('@google/genai');
console.log('GoogleGenAI in genai:', 'GoogleGenAI' in genai);
console.log('Keys:', Object.keys(genai).filter(k => k.includes('GenAI')));

import { parentPort, workerData } from 'worker_threads';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../utils/config.js';

const { task, prompt, apiKey, history, intent } = workerData;

async function processGeminiRequest() {
  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: config.geminiModel });

    const contents = [];

    if (task === 'generate_response' && Array.isArray(history) && history.length > 0) {
      for (const msg of history) {
        contents.push({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.content }]
        });
      }
    }

    contents.push({ role: 'user', parts: [{ text: prompt }] });

    const response = await model.generateContent({
      contents,
      tools: [{ google_search: {} }]
    });

    const candidate = response.response.candidates?.[0];
    if (!candidate?.content?.parts?.[0]?.text) {
      throw new Error('No response from Gemini API');
    }

    const text = candidate.content.parts[0].text;
    const groundingMetadata = candidate.groundingMetadata || null;

    parentPort.postMessage({
      text,
      groundingMetadata,
      task,
      intent
    });

  } catch (error) {
    parentPort.postMessage({
      error: error.message || 'Unknown error in worker thread',
      task
    });
  }
}

processGeminiRequest();

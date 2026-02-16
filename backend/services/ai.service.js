import { Worker } from 'worker_threads';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { logError } from '../utils/logger.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const WORKER_PATH = join(__dirname, '..', 'workers', 'gemini.worker.js');

function createWorkerPromise(workerData) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(WORKER_PATH, { workerData });

    worker.on('message', (result) => {
      worker.terminate();
      if (result.error) {
        reject(new Error(result.error));
      } else {
        resolve(result);
      }
    });

    worker.on('error', (error) => {
      worker.terminate();
      logError('Worker thread error', error);
      reject(error);
    });

    worker.on('exit', (code) => {
      if (code !== 0) {
        reject(new Error(`Worker stopped with exit code ${code}`));
      }
    });
  });
}

export function detectIntent(intentPrompt, apiKey, userMessage, history = []) {
  return createWorkerPromise({
    task: 'detect_intent',
    prompt: intentPrompt,
    apiKey,
    userMessage,
    history
  });
}

export function processAIRequest(prompt, apiKey, history = [], intent = null) {
  return createWorkerPromise({
    task: 'generate_response',
    prompt,
    apiKey,
    history,
    intent
  });
}

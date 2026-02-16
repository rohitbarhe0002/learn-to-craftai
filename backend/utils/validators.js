import { sanitizeString, sanitizeInteger } from './sanitize.js';

const MAX_MESSAGE_LENGTH = 10000;
const MAX_NAME_LENGTH = 100;
const MAX_AGE = 150;

export function validateChatRequest(body) {
  const { disease, conversation_id, name, age, gender } = body;

  if (!disease || typeof disease !== 'string' || disease.trim().length === 0) {
    return { valid: false, error: 'Missing or invalid required field: disease' };
  }

  if (disease.length > MAX_MESSAGE_LENGTH) {
    return { valid: false, error: 'Message too long' };
  }

  if (conversation_id !== undefined && conversation_id !== null && typeof conversation_id !== 'string') {
    return { valid: false, error: 'conversation_id must be a string' };
  }

  if (name !== undefined && name !== null && typeof name !== 'string') {
    return { valid: false, error: 'name must be a string' };
  }

  if (age !== undefined && age !== null) {
    const ageNum = parseInt(age);
    if (isNaN(ageNum) || ageNum < 0 || ageNum > MAX_AGE) {
      return { valid: false, error: 'age must be a valid number between 0 and 150' };
    }
  }

  if (gender !== undefined && gender !== null && typeof gender !== 'string') {
    return { valid: false, error: 'gender must be a string' };
  }

  return { valid: true };
}

export function normalizeUserInput(body) {
  const rawMessage = body.message ?? body.disease ?? '';

  const result = {
    message: sanitizeString(rawMessage, MAX_MESSAGE_LENGTH),
    conversation_id: body.conversation_id || null,
    location: body.location || null,
  };

  if (!result.conversation_id && (body.name || body.age || body.gender)) {
    result.userDetails = {
      name: body.name ? sanitizeString(body.name, MAX_NAME_LENGTH) : null,
      age: body.age ? sanitizeInteger(body.age, 0, MAX_AGE) : null,
      gender: body.gender ? sanitizeString(body.gender, 20) : null,
    };
  }

  return result;
}

export function validateReportFile(file) {
  const ALLOWED_MIME_TYPES = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

  if (!file) {
    return { valid: false, error: 'No file uploaded. Please select a file to analyze.' };
  }

  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    return { valid: false, error: 'Invalid file type. Supported formats: PDF, JPG, PNG' };
  }

  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: 'File too large. Maximum size is 10MB.' };
  }

  return { valid: true };
}

export function validateReportQuestion(body) {
  const { question, reportContext } = body;

  if (!question || typeof question !== 'string' || question.trim().length === 0) {
    return { valid: false, error: 'Please provide a valid question.' };
  }

  if (!reportContext || typeof reportContext !== 'object') {
    return { valid: false, error: 'Report context is required. Please analyze a report first.' };
  }

  return { valid: true };
}
import { processChatRequest } from '../services/chat.service.js';
import { validateChatRequest, normalizeUserInput } from '../utils/validators.js';
import { config } from '../utils/config.js';
import { logInfo, logWarn } from '../utils/logger.js';
import { routeHandler, AppError, HttpStatus } from '../utils/errorHandler.js';
import { getAllConversations, getConversationWithMessages, deleteConversation } from '../db/database.js';

export const handleChatRequest = routeHandler(async (req, res) => {
  logInfo('Chat request received', { 
    method: req.method,
    hasConversationId: !!req.body.conversation_id 
  });

  if (!config.geminiApiKey) {
    throw new AppError('GEMINI_API_KEY environment variable is not set', HttpStatus.INTERNAL_ERROR, 'CONFIG_ERROR');
  }

  const validation = validateChatRequest(req.body);
  if (!validation.valid) {
    logWarn('Invalid chat request', { error: validation.error });
    throw new AppError(validation.error, HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR');
  }

  const { message, conversation_id, userDetails, location } = normalizeUserInput(req.body);
  const result = await processChatRequest(message, conversation_id, userDetails, location);

  logInfo('Chat request completed', { 
    conversationId: result.conversation_id,
    disease: result.response.disease 
  });

  res.json({
    success: true,
    conversation_id: result.conversation_id,
    response: result.response
  });
});

export const handleGetConversations = routeHandler(async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 50, 100);
  const conversations = await getAllConversations(limit);
  
  logInfo('Conversations fetched', { count: conversations.length });
  
  res.json({ success: true, conversations });
});

export const handleGetConversation = routeHandler(async (req, res) => {
  const { id } = req.params;
  
  if (!id) {
    throw new AppError('Conversation ID is required', HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR');
  }
  
  const conversation = await getConversationWithMessages(id);
  
  if (!conversation) {
    throw new AppError('Conversation not found', HttpStatus.NOT_FOUND, 'NOT_FOUND');
  }
  
  logInfo('Conversation fetched', { conversationId: id, messageCount: conversation.messages.length });
  
  res.json({ success: true, conversation });
});

export const handleDeleteConversation = routeHandler(async (req, res) => {
  const { id } = req.params;
  
  if (!id) {
    throw new AppError('Conversation ID is required', HttpStatus.BAD_REQUEST, 'VALIDATION_ERROR');
  }
  
  const deleted = await deleteConversation(id);
  
  if (!deleted) {
    throw new AppError('Conversation not found', HttpStatus.NOT_FOUND, 'NOT_FOUND');
  }
  
  logInfo('Conversation deleted', { conversationId: id });
  
  res.json({ success: true, message: 'Conversation deleted successfully' });
});

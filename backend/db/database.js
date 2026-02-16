import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { randomUUID } from 'crypto';
import { config } from '../utils/config.js';
import { logInfo, logError } from '../utils/logger.js';

const PROJECT_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let db = null;

const runQuery = (sql, params = []) => new Promise((resolve, reject) => {
  if (!db) return reject(new Error('Database not initialized'));
  db.run(sql, params, function(err) {
    if (err) reject(err);
    else resolve(this);
  });
});

const getOne = (sql, params = []) => new Promise((resolve, reject) => {
  if (!db) return reject(new Error('Database not initialized'));
  db.get(sql, params, (err, row) => err ? reject(err) : resolve(row));
});

const getAll = (sql, params = []) => new Promise((resolve, reject) => {
  if (!db) return reject(new Error('Database not initialized'));
  db.all(sql, params, (err, rows) => err ? reject(err) : resolve(rows || []));
});

export async function initDatabase() {
  return new Promise((resolve, reject) => {
    const dbPath = config.dbPath.startsWith('./') 
      ? join(PROJECT_ROOT, config.dbPath.replace('./', ''))
      : config.dbPath;
    
    const dbDir = dirname(dbPath);
    if (dbDir !== '.' && !existsSync(dbDir)) {
      try {
        mkdirSync(dbDir, { recursive: true });
      } catch (err) {
        logError('Failed to create database directory', err);
        return reject(err);
      }
    }
    
    db = new sqlite3.Database(dbPath, async (err) => {
      if (err) {
        logError('Failed to open database', err);
        return reject(err);
      }

      try {
        await runQuery(`
          CREATE TABLE IF NOT EXISTS conversations (
            id TEXT PRIMARY KEY,
            name TEXT,
            age INTEGER,
            gender TEXT,
            location TEXT,
            pending_intent TEXT,
            pending_resource_type TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `);

        await runQuery(`
          CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            conversation_id TEXT NOT NULL,
            role TEXT NOT NULL,
            content TEXT NOT NULL,
            intent TEXT,
            response_type TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (conversation_id) REFERENCES conversations(id)
          )
        `);

        await runQuery(`
          CREATE INDEX IF NOT EXISTS idx_messages_conversation 
          ON messages(conversation_id, created_at)
        `);

        // Migration for existing databases
        await runQuery(`ALTER TABLE conversations ADD COLUMN pending_intent TEXT`).catch(() => {});
        await runQuery(`ALTER TABLE conversations ADD COLUMN pending_resource_type TEXT`).catch(() => {});

        logInfo('Database initialized', { dbPath });
        resolve();
      } catch (err) {
        logError('Database initialization failed', err);
        reject(err);
      }
    });
  });
}

export async function createConversation(userDetails = null) {
  const id = randomUUID();
  const { name = null, age = null, gender = null } = userDetails || {};
  await runQuery(
    `INSERT OR IGNORE INTO conversations (id, name, age, gender) VALUES (?, ?, ?, ?)`,
    [id, name, age, gender]
  );
  return id;  
}

export async function ensureConversationExists(conversationId, userDetails = null) {
  const { name = null, age = null, gender = null } = userDetails || {};
  await runQuery(
    `INSERT OR IGNORE INTO conversations (id, name, age, gender) VALUES (?, ?, ?, ?)`,
    [conversationId, name, age, gender]
  );
}

export async function getConversationUserDetails(conversationId) {
  const row = await getOne(
    `SELECT name, age, gender FROM conversations WHERE id = ?`,
    [conversationId]
  );
  if (!row || (!row.name && !row.age && !row.gender)) return null;
  return { name: row.name, age: row.age, gender: row.gender };
}

export async function saveUserMessage(conversationId, content, intent = null) {
  await runQuery(
    `INSERT INTO messages (conversation_id, role, content, intent) VALUES (?, 'user', ?, ?)`,
    [conversationId, content, intent]
  );
}
  
export async function saveAssistantMessage(conversationId, content, responseType = null) {
  await runQuery(
    `INSERT INTO messages (conversation_id, role, content, response_type) VALUES (?, 'model', ?, ?)`,
    [conversationId, content, responseType]
  );
}

export async function getConversationHistory(conversationId, limit = 20) {
  return getAll(
    `SELECT role, content, intent, response_type FROM messages 
     WHERE conversation_id = ? ORDER BY created_at ASC LIMIT ?`,
    [conversationId, limit]
  );
}

export async function saveConversationLocation(conversationId, location) {
  await runQuery(
    `UPDATE conversations SET location = ? WHERE id = ?`,
    [JSON.stringify(location), conversationId]
  );
}

export async function getConversationLocation(conversationId) {
  const row = await getOne(
    `SELECT location FROM conversations WHERE id = ?`,
    [conversationId]
  );
  return row?.location ? JSON.parse(row.location) : null;
}

export async function savePendingIntent(conversationId, intent, resourceType) {
  await runQuery(
    `UPDATE conversations SET pending_intent = ?, pending_resource_type = ? WHERE id = ?`,
    [intent, resourceType, conversationId]
  );
}

export async function getPendingIntent(conversationId) {
  const row = await getOne(
    `SELECT pending_intent, pending_resource_type FROM conversations WHERE id = ?`,
    [conversationId]
  );
  if (!row?.pending_intent) return null;
  return { intent: row.pending_intent, resourceType: row.pending_resource_type || 'hospital' };
}

export async function clearPendingIntent(conversationId) {
  await runQuery(
    `UPDATE conversations SET pending_intent = NULL, pending_resource_type = NULL WHERE id = ?`,
    [conversationId]
  );
}

export async function getAllConversations(limit = 50) {
  const rows = await getAll(
    `SELECT c.id, c.created_at,
      (SELECT content FROM messages m WHERE m.conversation_id = c.id AND m.role = 'user' 
       ORDER BY m.created_at ASC LIMIT 1) as first_message
     FROM conversations c
     WHERE EXISTS (SELECT 1 FROM messages m WHERE m.conversation_id = c.id)
     ORDER BY c.created_at DESC LIMIT ?`,
    [limit]
  );
  
  return rows.map(row => ({
    id: row.id,
    title: row.first_message 
      ? (row.first_message.length > 50 ? row.first_message.substring(0, 50) + '...' : row.first_message)
      : 'New Conversation',
    created_at: row.created_at
  }));
}

export async function getConversationWithMessages(conversationId) {
  const conversation = await getOne(
    `SELECT id, name, age, gender, created_at FROM conversations WHERE id = ?`,
    [conversationId]
  );
  
  if (!conversation) return null;

  const messages = await getAll(
    `SELECT role, content, intent, response_type, created_at 
     FROM messages WHERE conversation_id = ? ORDER BY created_at ASC`,
    [conversationId]
  );
  
  return {
    id: conversation.id,
    userDetails: { name: conversation.name, age: conversation.age, gender: conversation.gender },
    messages,
    created_at: conversation.created_at
  };
}

export async function deleteConversation(conversationId) {
  await runQuery(`DELETE FROM messages WHERE conversation_id = ?`, [conversationId]);
  const result = await runQuery(`DELETE FROM conversations WHERE id = ?`, [conversationId]);
  return result.changes > 0;
}

// JSON DB version (no sqlite)
const fs = require('fs');
const path = require('path');
const uuid = require('uuid');

const dataDir = path.resolve(__dirname, '../../data');
const sessionsFile = path.join(dataDir, 'sessions.json');
const messagesFile = path.join(dataDir, 'messages.json');
const ticketsFile = path.join(dataDir, 'tickets.json');

function ensureDataDir() {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(sessionsFile)) fs.writeFileSync(sessionsFile, JSON.stringify({}), 'utf8');
  if (!fs.existsSync(messagesFile)) fs.writeFileSync(messagesFile, JSON.stringify({}), 'utf8');
  if (!fs.existsSync(ticketsFile)) fs.writeFileSync(ticketsFile, JSON.stringify({}), 'utf8');
}

function readJSON(file) {
  ensureDataDir();
  try { return JSON.parse(fs.readFileSync(file, 'utf8') || '{}'); } catch (e) { return {}; }
}
function writeJSON(file, obj) { fs.writeFileSync(file, JSON.stringify(obj, null, 2), 'utf8'); }

async function ensureSession(sessionId) {
  const sessions = readJSON(sessionsFile);
  if (sessionId && sessions[sessionId]) return sessions[sessionId];
  const id = uuid.v4();
  const now = Date.now();
  sessions[id] = { id, status: 'open', created_at: now };
  writeJSON(sessionsFile, sessions);
  return sessions[id];
}

async function saveMessage(sessionId, role, text, metadata = {}) {
  const messages = readJSON(messagesFile);
  const id = uuid.v4();
  const ts = Date.now();
  if (!messages[sessionId]) messages[sessionId] = [];
  messages[sessionId].push({ id, role, text, timestamp: ts, metadata });
  writeJSON(messagesFile, messages);
  return id;
}

async function getHistory(sessionId) {
  const messages = readJSON(messagesFile);
  return messages[sessionId] || [];
}

async function markEscalated(sessionId, reason) {
  const sessions = readJSON(sessionsFile);
  if (sessions[sessionId]) sessions[sessionId].status = 'escalated';
  writeJSON(sessionsFile, sessions);
  await createTicket(sessionId, reason);
}

async function createTicket(sessionId, reason) {
  const tickets = readJSON(ticketsFile);
  const id = 'TCK-' + uuid.v4().slice(0, 8);
  tickets[id] = { id, session_id: sessionId, reason, created_at: Date.now() };
  writeJSON(ticketsFile, tickets);
  return id;
}

module.exports = { ensureSession, saveMessage, getHistory, markEscalated, createTicket };

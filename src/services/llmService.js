const sessionService = require('./sessionService');

const ESCALATION_KEYWORDS = /(refund|lawyer|account compromised|delete account|security breach|legal|sue|chargeback)/i;

async function getReply(session, userMessage) {
  const history = await sessionService.getHistory(session.id);
  const historyText = history.map(h => `${h.role.toUpperCase()}: ${h.text}`).join('\n');

  const systemPrompt = `You are a helpful customer support assistant.`;
  let text = `I understood your message: "${userMessage}". Please provide more details.`;

  const escalate = ESCALATION_KEYWORDS.test(userMessage);
  const metadata = { escalate, reason: escalate ? 'keyword_detected' : undefined };

  if (escalate) text = "I don't know — I'll escalate this to a human.";

  return { text, metadata };
}

module.exports = { getReply };

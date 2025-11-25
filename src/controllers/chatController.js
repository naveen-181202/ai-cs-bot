const llmService = require('../services/llmService');
const sessionService = require('../services/sessionService');

exports.chat = async (req, res) => {
  try {
    console.log('=== /api/chat request body ===', req.body);
    const { session_id, message } = req.body;
    if (!message || message.trim() === '') return res.status(400).json({ error: 'message required' });

    const session = await sessionService.ensureSession(session_id);
    await sessionService.saveMessage(session.id, 'user', message);

    const replyObj = await llmService.getReply(session, message);
    await sessionService.saveMessage(session.id, 'assistant', replyObj.text, replyObj.metadata || {});

    if (replyObj.metadata && replyObj.metadata.escalate) {
      await sessionService.markEscalated(session.id, replyObj.metadata.reason || 'LLM recommended escalation');
    }

    res.json({ session_id: session.id, reply: replyObj.text, metadata: replyObj.metadata || {} });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal_error' });
  }
};

exports.escalate = async (req, res) => {
  try {
    const { session_id, reason } = req.body;
    if (!session_id) return res.status(400).json({ error: 'session_id required' });
    const ticketId = await sessionService.createTicket(session_id, reason || 'User requested escalation');
    res.json({ ok: true, ticket_id: ticketId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal_error' });
  }
};

exports.getSession = async (req, res) => {
  try {
    const sessionId = req.params.id;
    const history = await sessionService.getHistory(sessionId);
    if (!history) return res.status(404).json({ error: 'not_found' });
    res.json({ session_id: sessionId, messages: history });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal_error' });
  }
};

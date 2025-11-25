// backend/public/main.js
let sessionId = null;
const messagesEl = document.getElementById('messages');
const messageInput = document.getElementById('message');
const sendBtn = document.getElementById('send');

function append(role, text){
  const d = document.createElement('div');
  d.className = 'msg ' + (role==='user' ? 'user':'bot');
  d.textContent = text;
  messagesEl.appendChild(d);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

async function sendMessage(){
  const text = messageInput.value.trim();
  if (!text) return;
  append('user', text);
  messageInput.value = '';
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ session_id: sessionId, message: text })
    });
    const data = await res.json();
    sessionId = data.session_id || sessionId;
    append('bot', data.reply || JSON.stringify(data));
  } catch (e) {
    append('bot', 'Error contacting server: ' + e.message);
  }
}

sendBtn.addEventListener('click', sendMessage);
messageInput.addEventListener('keydown', (e)=>{ if (e.key==='Enter') sendMessage(); });

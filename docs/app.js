
const API_URL = 'https://bito-helper-api.spikebrawlstars8391.workers.dev/chat';

const askBtn = document.getElementById('askBtn');
const customizeBtn = document.getElementById('customizeBtn');
const chatPanel = document.getElementById('chatPanel');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const messages = document.getElementById('messages');
const closeBtn = document.getElementById('closeBtn');

let busy = false;
const history = [];

function addBubble(text, who) {
  const bubble = document.createElement('div');
  bubble.className = 'bubble ' + who;
  bubble.style.marginTop = '8px';
  bubble.textContent = text;
  messages.appendChild(bubble);
  messages.scrollTop = messages.scrollHeight;
  return bubble;
}

function setInputEnabled(enabled) {
  chatInput.disabled = !enabled;
  const submitButton = chatForm.querySelector('button[type="submit"]');
  if (submitButton) submitButton.disabled = !enabled;
}

askBtn.addEventListener('click', () => {
  chatPanel.hidden = false;
  chatInput.focus();
});

closeBtn.addEventListener('click', () => {
  chatPanel.hidden = true;
});

customizeBtn.addEventListener('click', () => {
  alert('La personalización de Bito llegará en una próxima versión.');
});

chatForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const value = chatInput.value.trim();
  if (!value || busy) return;

  addBubble(value, 'user');
  chatInput.value = '';

  busy = true;
  setInputEnabled(false);

  const statusBubble = addBubble('Bito está pensando...', 'bot');

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message: value,
        history: history.slice(-12)
      })
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.error || data.message || `Error HTTP ${response.status}`
      );
    }

    const answer = data.answer || data.response || data.text;

    if (typeof answer !== 'string' || !answer.trim()) {
      throw new Error('La API no devolvió una respuesta válida.');
    }

    statusBubble.textContent = answer;

    history.push(
      { role: 'user', content: value },
      { role: 'assistant', content: answer }
    );

    try {
      localStorage.setItem(
        'bito-chat-history',
        JSON.stringify(history.slice(-20))
      );
    } catch (storageError) {
      console.warn('No se pudo guardar el historial:', storageError);
    }
  } catch (error) {
    console.error('Bito API error:', error);

    statusBubble.textContent =
      'No he podido conectar con Bito: ' +
      (error.message || 'Error desconocido') +
      '. Comprueba la conexión e inténtalo de nuevo.';
  } finally {
    busy = false;
    setInputEnabled(true);
    chatInput.focus();
  }
});

// Restaurar el historial guardado en este navegador.
try {
  const saved = JSON.parse(
    localStorage.getItem('bito-chat-history') || '[]'
  );

  if (Array.isArray(saved)) {
    saved.slice(-20).forEach((item) => {
      if (
        !item ||
        !['user', 'assistant'].includes(item.role) ||
        typeof item.content !== 'string'
      ) {
        return;
      }

      history.push(item);

      addBubble(
        item.content,
        item.role === 'user' ? 'user' : 'bot'
      );
    });
  }
} catch (error) {
  console.warn('No se pudo restaurar el historial:', error);
}


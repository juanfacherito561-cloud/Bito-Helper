const askBtn = document.getElementById('askBtn');
const customizeBtn = document.getElementById('customizeBtn');
const chatPanel = document.getElementById('chatPanel');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const messages = document.getElementById('messages');

let generator = null;
let loadingModel = false;
let busy = false;
const history = [];

askBtn.addEventListener('click', () => {
  chatPanel.hidden = false;
  chatInput.focus();
});
document.getElementById('closeBtn').addEventListener('click', () => {
  chatPanel.hidden = true;
});
customizeBtn.addEventListener('click', () => {
  alert('La personalización de Bito llegará en una próxima versión.');
});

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
  chatForm.querySelector('button[type="submit"]').disabled = !enabled;
}

async function loadModel(statusBubble) {
  if (generator) return generator;
  if (loadingModel) {
    statusBubble.textContent = 'Estoy preparando el modelo. Un momento...';
    while (loadingModel && !generator) await new Promise(resolve => setTimeout(resolve, 300));
    if (generator) return generator;
    throw new Error('No se pudo iniciar el modelo.');
  }
  loadingModel = true;
  statusBubble.textContent = 'Descargando mi IA por primera vez... Puede tardar y ocupar espacio.';
  try {
    const { pipeline, env } = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2');
    env.allowLocalModels = false;
    env.useBrowserCache = true;
    generator = await pipeline(
      'text-generation',
      'onnx-community/Qwen2.5-0.5B-Instruct',
      { dtype: 'q4', device: 'wasm' }
    );
    return generator;
  } finally {
    loadingModel = false;
  }
}

chatForm.addEventListener('submit', async event => {
  event.preventDefault();
  const value = chatInput.value.trim();
  if (!value || busy) return;

  addBubble(value, 'user');
  chatInput.value = '';
  busy = true;
  setInputEnabled(false);
  const statusBubble = addBubble('Bito está pensando...', 'bot');

  try {
    const model = await loadModel(statusBubble);
    statusBubble.textContent = 'Estoy pensando...';
    const recent = history.slice(-6);
    const prompt = [
      '<|im_start|>system\nEres Bito, un asistente amable, útil y claro. Responde en español salvo que te pidan otro idioma. Sé honesto si no sabes algo.\n<|im_end|>',
      ...recent.map(item => '<|im_start|>' + item.role + '\n' + item.content + '\n<|im_end|>'),
      '<|im_start|>user\n' + value + '\n<|im_end|>',
      '<|im_start|>assistant\n'
    ].join('\n');

    const result = await model(prompt, {
      max_new_tokens: 160,
      do_sample: true,
      temperature: 0.7,
      return_full_text: false
    });
    let answer = result?.[0]?.generated_text;
    if (Array.isArray(answer)) answer = answer.map(part => part?.text || '').join('');
    answer = String(answer || '').split('<|im_end|>')[0].trim();
    if (!answer) answer = 'No he podido generar una respuesta. Prueba otra vez.';
    statusBubble.textContent = answer;
    history.push({ role: 'user', content: value }, { role: 'assistant', content: answer });
    try { localStorage.setItem('bito-chat-history', JSON.stringify(history.slice(-20))); } catch (_) {}
  } catch (error) {
    console.error('Bito AI error:', error);
    const detail = error && error.message ? error.message : String(error);\n    statusBubble.textContent = 'Error de Bito: ' + detail + ' (Abre la consola con Ctrl+Shift+J si necesitas más detalles).';
  } finally {
    busy = false;
    setInputEnabled(true);
    chatInput.focus();
  }
});

// Restore recent local conversation. It never leaves this browser.
try {
  const saved = JSON.parse(localStorage.getItem('bito-chat-history') || '[]');
  if (Array.isArray(saved)) {
    saved.slice(-20).forEach(item => {
      if (!item || !['user', 'assistant'].includes(item.role) || typeof item.content !== 'string') return;
      history.push(item);
      addBubble(item.content, item.role === 'user' ? 'user' : 'bot');
    });
  }
} catch (_) {}

const askBtn = document.getElementById('askBtn');
const customizeBtn = document.getElementById('customizeBtn');
const chatPanel = document.getElementById('chatPanel');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const messages = document.getElementById('messages');

askBtn.addEventListener('click', () => {
  chatPanel.hidden = false;
  chatInput.focus();
});
document.getElementById('closeBtn').addEventListener('click', () => {
  chatPanel.hidden = true;
});
customizeBtn.addEventListener('click', () => {
  alert('La personalización de Bito llegará en la próxima versión.');
});
chatForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const value = chatInput.value.trim();
  if (!value) return;
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.style.marginTop = '8px';
  bubble.textContent = value;
  messages.appendChild(bubble);
  chatInput.value = '';
  messages.scrollTop = messages.scrollHeight;
});
document.getElementById('platform').textContent =
  window.bito ? 'PLATAFORMA: ' + window.bito.platform.toUpperCase() : 'VISTA PREVIA';
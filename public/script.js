const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage('user', userMessage);
  input.value = '';

  const loadingId = showLoading();

  try {
    const res = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        conversation: [
          { role: 'user', text: userMessage }
        ]
      })
    });

    const data = await res.json();

    removeLoading(loadingId);

    if (data.result) {
      await appendMessageWithTyping('bot', data.result);
    } else if (data.error) {
      appendMessage('bot', 'Error: ' + data.error);
    }
  } catch (error) {
    console.error('Error:', error);
    removeLoading(loadingId);
    appendMessage('bot', 'Error: ' + error.message);
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);

  if (sender === 'bot') {
    msg.innerHTML = parseMarkdown(text);
  } else {
    msg.textContent = text;
  }

  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

async function appendMessageWithTyping(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  chatBox.appendChild(msg);

  let currentText = '';
  const words = text.split(' ');
  for (let i = 0; i < words.length; i++) {
    currentText += (i === 0 ? '' : ' ') + words[i];
    msg.textContent = currentText;
    chatBox.scrollTop = chatBox.scrollHeight;
    await new Promise(resolve => setTimeout(resolve, 40));
  }

  msg.innerHTML = parseMarkdown(text);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function parseMarkdown(text) {
  text = text.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');

  text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

  text = text.replace(/\*(.*?)\*/g, '<em>$1</em>');
  text = text.replace(/_(.*?)_/g, '<em>$1</em>');

  // 4. Inline Code: `code`
  text = text.replace(/`(.*?)`/g, '<code>$1</code>');

  // 5. Links: [text](url)
  text = text.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank">$1</a>');

  text = text.replace(/^[\*|-]\s+(.*)$/gm, '<li>$1</li>');
  text = text.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');

  const lines = text.split('\n');
  const processedLines = lines.map(line => {
    if (!line.trim()) return '';
    if (line.startsWith('<')) return line;
    return `<p>${line}</p>`;
  });

  return processedLines.join('\n');
}

function showLoading() {
  const loading = document.createElement('div');
  const id = 'loading-' + Date.now();
  loading.id = id;
  loading.classList.add('message', 'bot');
  loading.innerHTML = `
    <div class="loading-dots">
      <div class="dot"></div>
      <div class="dot"></div>
      <div class="dot"></div>
    </div>
  `;
  chatBox.appendChild(loading);
  chatBox.scrollTop = chatBox.scrollHeight;
  return id;
}

function removeLoading(id) {
  const loading = document.getElementById(id);
  if (loading) {
    loading.remove();
  }
}

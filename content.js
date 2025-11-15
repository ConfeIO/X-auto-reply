// Content script for X.com AI Reply Assistant

class XReplyAssistant {
  constructor() {
    this.apiKey = null;
    this.isEnabled = false;
    this.init();
  }

    async init() {
        const result = await chrome.storage.sync.get(['apiKey', 'isEnabled']);
        this.apiKey = result.apiKey;
        this.isEnabled = result.isEnabled || false;

        console.log('API Key:', this.apiKey);
        console.log('Extension enabled:', this.isEnabled);

        if ( this.isEnabled) {
            this.addReplyButtons();
            this.observeForNewTweets();
        } else {
            console.log('AI Reply buttons not added: missing API key or disabled');
        }
    }


    // Add AI reply buttons to existing reply areas
  addReplyButtons() {
      const replyTextAreas = document.querySelectorAll('div[data-testid="tweetTextarea_0"]');
    replyTextAreas.forEach(textarea => {
      if (!textarea.parentElement.querySelector('.ai-reply-btn')) {
        this.addAIButton(textarea);
      }
    });
  }

  // Observe for dynamically loaded tweets
  observeForNewTweets() {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              const textareas = node.querySelectorAll('div[data-testid="tweetTextarea_0_label"]');
              textareas.forEach(textarea => {
                if (!textarea.parentElement.querySelector('.ai-reply-btn')) {
                  this.addAIButton(textarea);
                }
              });
            }
          });
        }
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  // Add AI generate button near reply textarea
  addAIButton(textarea) {
    const button = document.createElement('button');
    button.className = 'ai-reply-btn';
    button.innerHTML = 'AI Reply';
    button.type = 'button';

    button.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.generateReply(textarea);
    });

    // Find the toolbar area to insert the button
    const toolbar = textarea.closest('[data-testid="toolBar"]') ||
                   textarea.parentElement.querySelector('[role="toolbar"]') ||
                   textarea.parentElement;

    if (toolbar) {
      toolbar.appendChild(button);
    }
  }

  // Extract conversation context
  extractConversation(textarea) {
    let conversation = [];

    // Find the main tweet being replied to
    const tweetElement = textarea.closest('article') ||
                        textarea.closest('[data-testid="tweet"]') ||
                        document.querySelector('[data-testid="tweet"]');

    if (tweetElement) {
      // Get the original tweet text
      const tweetText = tweetElement.querySelector('[data-testid="tweetText"]');
      if (tweetText) {
        conversation.push({
          role: 'original',
          content: tweetText.textContent.trim()
        });
      }

      // Get author info if available
      const authorElement = tweetElement.querySelector('[data-testid="User-Name"]');
      if (authorElement) {
        conversation[0].author = authorElement.textContent.trim();
      }
    }

    // Look for conversation thread
    const conversationElements = document.querySelectorAll('[data-testid="tweet"]');
    conversationElements.forEach((element, index) => {
      if (index > 0 && index < 5) { // Limit to prevent too much context
        const text = element.querySelector('[data-testid="tweetText"]');
        if (text) {
          conversation.push({
            role: 'reply',
            content: text.textContent.trim()
          });
        }
      }
    });

    return conversation;
  }

  // Generate AI reply
  async generateReply(textarea) {
    if (!this.apiKey) {
      alert('Please set your API key in the extension popup first.');
      return;
    }

    const button = textarea.parentElement.querySelector('.ai-reply-btn');
    const originalText = button.innerHTML;
    button.innerHTML = '⏳ Generating...';
    button.disabled = true;

    try {
      const conversation = this.extractConversation(textarea);
      const reply = await this.callAI(conversation);

      // Insert the generated reply into the textarea
      this.insertTextIntoTextarea(textarea, reply);

    } catch (error) {
      console.error('Error generating reply:', error);
      alert('Error generating reply. Please check your API key and try again.');
    } finally {
      button.innerHTML = originalText;
      button.disabled = false;
    }
  }

  // Call AI API to generate reply
  async callAI(conversation) {
    const conversationText = conversation.map(msg => {
      if (msg.role === 'original') {
        return `Original tweet${msg.author ? ` by ${msg.author}` : ''}: "${msg.content}"`;
      } else {
        return `Reply: "${msg.content}"`;
      }
    }).join('\n\n');

    const prompt = `Based on this X.com conversation, generate a thoughtful and appropriate reply:

${conversationText}

Generate a reply that is:
- Engaging and conversational
- Appropriate in tone
- Not too long (under 280 characters)
- Relevant to the conversation
- Respectful and constructive

Reply:`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 100,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0].message.content.trim();
  }

  // Insert text into X.com's textarea
    insertTextIntoTextarea(textarea, replyText) {
        let oldSidebar = document.getElementById('ai-reply-sidebar');
        if (oldSidebar) oldSidebar.remove();

        const sidebar = document.createElement('div');
        sidebar.id = 'ai-reply-sidebar';
        sidebar.style.position = 'fixed';
        sidebar.style.top = '80px';
        sidebar.style.right = '20px';
        sidebar.style.width = '320px';
        sidebar.style.background = '#fff';
        sidebar.style.border = '1px solid #1d4ed8';
        sidebar.style.borderRadius = '10px';
        sidebar.style.boxShadow = '0 4px 16px rgba(29,78,216,0.15)';
        sidebar.style.zIndex = '9999';
        sidebar.style.padding = '18px';
        sidebar.style.fontFamily = 'inherit';

        sidebar.innerHTML = `
    <div style="font-weight:600; color:#1d4ed8; margin-bottom:10px;">🤖 AI Generated Reply</div>
    <textarea style="width:100%; height:90px; font-size:14px; border-radius:6px; border:1px solid #d1d5db; padding:8px;" readonly>${replyText}</textarea>
    <button id="ai-copy-btn" style="margin-top:10px; background:#1d4ed8; color:#fff; border:none; border-radius:6px; padding:8px 16px; font-weight:600; cursor:pointer;">Copy</button>
    <button id="ai-close-btn" style="margin-top:10px; margin-left:8px; background:#e5e7eb; color:#374151; border:none; border-radius:6px; padding:8px 16px; font-weight:600; cursor:pointer;">Close</button>
  `;

        document.body.appendChild(sidebar);

        document.getElementById('ai-copy-btn').onclick = () => {
            navigator.clipboard.writeText(replyText);
        };
        document.getElementById('ai-close-btn').onclick = () => {
            sidebar.remove();
        };
    }




}

// Initialize the assistant when the page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new XReplyAssistant();
  });
} else {
  new XReplyAssistant();
}

// Listen for settings updates
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'sync' && (changes.apiKey || changes.isEnabled)) {
    // Reinitialize with new settings
    new XReplyAssistant();
  }
});
// Popup script for AI Reply Assistant

document.addEventListener('DOMContentLoaded', async function() {
  const apiKeyInput = document.getElementById('apiKey');
  const enableToggle = document.getElementById('enableToggle');
  const enableStatus = document.getElementById('enableStatus');
  const saveBtn = document.getElementById('saveBtn');
  const statusDiv = document.getElementById('status');

  // Load saved settings
  const result = await chrome.storage.sync.get(['apiKey', 'isEnabled']);
  
  if (result.apiKey) {
    apiKeyInput.value = result.apiKey;
  }
  
  const isEnabled = result.isEnabled || false;
  updateToggleState(isEnabled);

  // Toggle functionality
  enableToggle.addEventListener('click', function() {
    const currentState = enableToggle.classList.contains('active');
    updateToggleState(!currentState);
  });

  // Save button functionality
  saveBtn.addEventListener('click', async function() {
    const apiKey = apiKeyInput.value.trim();
    const isEnabled = enableToggle.classList.contains('active');
    
    if (!apiKey) {
      showStatus('Please enter an API key', 'error');
      return;
    }
    
    if (!apiKey.startsWith('sk-')) {
      showStatus('Invalid API key format', 'error');
      return;
    }
    
    try {
      saveBtn.disabled = true;
      saveBtn.textContent = 'Saving...';
      
      // Test the API key
      const isValid = await testApiKey(apiKey);
      
      if (!isValid) {
        showStatus('Invalid API key. Please check and try again.', 'error');
        return;
      }
      
      // Save settings
      await chrome.storage.sync.set({
        apiKey: apiKey,
        isEnabled: isEnabled
      });
      
      showStatus('Settings saved successfully!', 'success');
      
      // Notify content script of changes
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab && (tab.url.includes('x.com') || tab.url.includes('twitter.com'))) {
        chrome.tabs.reload(tab.id);
      }
      
    } catch (error) {
      console.error('Error saving settings:', error);
      showStatus('Error saving settings. Please try again.', 'error');
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = 'Save Settings';
    }
  });

  function updateToggleState(enabled) {
    if (enabled) {
      enableToggle.classList.add('active');
      enableStatus.textContent = 'Enabled';
    } else {
      enableToggle.classList.remove('active');
      enableStatus.textContent = 'Disabled';
    }
  }

  function showStatus(message, type) {
    statusDiv.textContent = message;
    statusDiv.className = `status ${type}`;
    statusDiv.style.display = 'block';
    
    setTimeout(() => {
      statusDiv.style.display = 'none';
    }, 3000);
  }

  async function testApiKey(apiKey) {
    try {
      const response = await fetch('https://api.openai.com/v1/models', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      });
      
      return response.ok;
    } catch (error) {
      console.error('Error testing API key:', error);
      return false;
    }
  }
});
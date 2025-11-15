// Background script for AI Reply Assistant

// Handle extension installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    // Set default settings
    chrome.storage.sync.set({
      isEnabled: false,
      apiKey: ''
    });
    
    // Open welcome page
    chrome.tabs.create({
      url: 'https://platform.openai.com/api-keys'
    });
  }
});

// Handle extension icon click
chrome.action.onClicked.addListener((tab) => {
  // The popup will handle the UI, but we can add additional logic here if needed
  console.log('Extension icon clicked');
});

// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getSettings') {
    chrome.storage.sync.get(['apiKey', 'isEnabled'], (result) => {
      sendResponse(result);
    });
    return true; // Will respond asynchronously
  }
  
  if (request.action === 'logError') {
    console.error('Content script error:', request.error);
  }
});

// Handle storage changes
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'getSettings') {
        chrome.storage.sync.get(['apiKey', 'isEnabled'])
            .then((result) => {
                sendResponse(result);
            })
            .catch((err) => {
                console.error('Error getting settings:', err);
                sendResponse({ apiKey: '', isEnabled: false });
            });
        return true; // Must return true for async sendResponse
    }

    if (request.action === 'logError') {
        console.error('Content script error:', request.error);
    }
});

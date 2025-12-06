// Background service worker for LinkedIn Job Tracker
console.log('LinkedIn Job Tracker: Background service worker loaded');

// Listen for installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('Extension installed');
    // Initialize storage
    chrome.storage.local.set({ jobs: [] });
  } else if (details.reason === 'update') {
    console.log('Extension updated');
  }
});

// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'saveJob') {
    chrome.storage.local.get(['jobs'], (result) => {
      const jobs = result.jobs || [];
      jobs.unshift(request.jobData);
      
      chrome.storage.local.set({ jobs: jobs }, () => {
        sendResponse({ success: true });
      });
    });
    return true; // Keep message channel open for async response
  }
  
  if (request.action === 'getJobs') {
    chrome.storage.local.get(['jobs'], (result) => {
      sendResponse({ jobs: result.jobs || [] });
    });
    return true;
  }
});

// Badge to show number of tracked jobs
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.jobs) {
    const count = changes.jobs.newValue?.length || 0;
    if (count > 0) {
      chrome.action.setBadgeText({ text: count.toString() });
      chrome.action.setBadgeBackgroundColor({ color: '#0a66c2' });
    } else {
      chrome.action.setBadgeText({ text: '' });
    }
  }
});

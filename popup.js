// Popup script for LinkedIn Job Tracker
console.log('Popup loaded');

// DOM elements
const jobList = document.getElementById('jobList');
const emptyState = document.getElementById('emptyState');
const clearAllBtn = document.getElementById('clearAll');
const jobCount = document.getElementById('jobCount');
const settingsBtn = document.getElementById('settingsBtn');
const settingsPanel = document.getElementById('settingsPanel');
const closeSettingsBtn = document.getElementById('closeSettings');
const webhookInput = document.getElementById('webhookUrl');
const saveWebhookBtn = document.getElementById('saveWebhook');
const webhookStatus = document.getElementById('webhookStatus');
const setupGuideLink = document.getElementById('setupGuide');

// Load and display jobs when popup opens
function loadJobs() {
  chrome.storage.local.get(['jobs'], (result) => {
    const jobs = result.jobs || [];
    displayJobs(jobs);
  });
}

// Display jobs in the popup
function displayJobs(jobs) {
  // Update count
  jobCount.textContent = `${jobs.length} job${jobs.length !== 1 ? 's' : ''} tracked`;
  
  if (jobs.length === 0) {
    jobList.style.display = 'none';
    emptyState.style.display = 'flex';
    clearAllBtn.disabled = true;
    return;
  }
  
  jobList.style.display = 'block';
  emptyState.style.display = 'none';
  clearAllBtn.disabled = false;
  
  // Clear existing content
  jobList.innerHTML = '';
  
  // Create job cards
  jobs.forEach((job, index) => {
    const jobCard = createJobCard(job, index);
    jobList.appendChild(jobCard);
  });
}

// Create a job card element
function createJobCard(job, index) {
  const card = document.createElement('div');
  card.className = 'job-card';
  
  // Support both old and new field names
  const title = job.title || job.jobTitle || 'Unknown Title';
  const company = job.company || job.companyName || 'Unknown Company';
  const date = job.date || job.dateApplied || 'N/A';
  const jobId = job.jobId || 'N/A';
  const link = job.link || job.jobUrl || '#';
  const location = job.location || '';
  
  card.innerHTML = `
    <div class="job-header">
      <h3 class="job-title">${escapeHtml(title)}</h3>
      <button class="btn-delete" data-index="${index}" title="Remove this job">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
    </div>
    <div class="job-company">${escapeHtml(company)}${location ? ' — ' + escapeHtml(location) : ''}</div>
    <div class="job-meta">
      <span class="job-date">📅 ${escapeHtml(date)}</span>
      <span class="job-id">ID: ${escapeHtml(jobId)}</span>
    </div>
    <a href="${escapeHtml(link)}" target="_blank" class="job-link">
      View Job →
    </a>
  `;
  
  // Add delete button listener
  const deleteBtn = card.querySelector('.btn-delete');
  deleteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    deleteJob(index);
  });
  
  return card;
}

// Delete a single job
function deleteJob(index) {
  chrome.storage.local.get(['jobs'], (result) => {
    const jobs = result.jobs || [];
    jobs.splice(index, 1);
    chrome.storage.local.set({ jobs: jobs }, () => {
      loadJobs();
      showToast('Job removed');
    });
  });
}

// Clear all jobs
function clearAllJobs() {
  if (confirm('Are you sure you want to delete all tracked jobs?')) {
    chrome.storage.local.set({ jobs: [] }, () => {
      loadJobs();
      showToast('All jobs cleared');
    });
  }
}

// Show toast notification
function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.classList.add('show');
  }, 10);
  
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 2000);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Settings panel functions
function toggleSettings() {
  settingsPanel.classList.toggle('hidden');
  if (!settingsPanel.classList.contains('hidden')) {
    loadWebhookUrl();
  }
}

function loadWebhookUrl() {
  chrome.storage.local.get(['webhookUrl'], (result) => {
    webhookInput.value = result.webhookUrl || '';
  });
}

function saveWebhookUrl() {
  const url = webhookInput.value.trim();
  
  if (url && !url.startsWith('https://script.google.com/macros/s/')) {
    showWebhookStatus('Please enter a valid Google Apps Script webhook URL', 'error');
    return;
  }
  
  chrome.storage.local.set({ webhookUrl: url }, () => {
    if (url) {
      showWebhookStatus('✓ Webhook saved successfully!', 'success');
    } else {
      showWebhookStatus('Webhook removed', 'info');
    }
    setTimeout(() => {
      webhookStatus.textContent = '';
      webhookStatus.className = 'webhook-status';
    }, 3000);
  });
}

function showWebhookStatus(message, type) {
  webhookStatus.textContent = message;
  webhookStatus.className = `webhook-status ${type}`;
}

function showSetupGuide(e) {
  e.preventDefault();
  const guideWindow = window.open('', 'Setup Guide', 'width=700,height=800');
  guideWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Google Sheets Integration Setup</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          max-width: 650px;
          margin: 0 auto;
          padding: 30px;
          line-height: 1.6;
          color: #333;
        }
        h1 { color: #0a66c2; font-size: 24px; margin-bottom: 20px; }
        h2 { color: #333; font-size: 18px; margin-top: 25px; margin-bottom: 10px; }
        code {
          background: #f5f5f5;
          padding: 2px 6px;
          border-radius: 3px;
          font-family: 'Courier New', monospace;
          font-size: 13px;
        }
        pre {
          background: #f5f5f5;
          padding: 15px;
          border-radius: 5px;
          overflow-x: auto;
          border-left: 3px solid #0a66c2;
        }
        pre code {
          background: none;
          padding: 0;
        }
        ol { padding-left: 25px; }
        li { margin-bottom: 12px; }
        .note {
          background: #fff3cd;
          border-left: 3px solid #ffc107;
          padding: 12px;
          margin: 15px 0;
          border-radius: 4px;
        }
      </style>
    </head>
    <body>
      <h1>📊 Google Sheets Integration Setup</h1>
      
      <h2>Step 1: Create a Google Sheet</h2>
      <ol>
        <li>Go to <a href="https://sheets.google.com" target="_blank">Google Sheets</a></li>
        <li>Create a new spreadsheet</li>
        <li>Name it "LinkedIn Job Applications" (or any name you prefer)</li>
        <li>Add headers in the first row:
          <ul>
            <li>A1: <code>Job Title</code></li>
            <li>B1: <code>Company</code></li>
            <li>C1: <code>Job ID</code></li>
            <li>D1: <code>Job URL</code></li>
            <li>E1: <code>Date Applied</code></li>
            <li>F1: <code>Timestamp</code></li>
          </ul>
        </li>
      </ol>

      <h2>Step 2: Create Google Apps Script</h2>
      <ol>
        <li>In your Google Sheet, click <strong>Extensions → Apps Script</strong></li>
        <li>Delete any existing code</li>
        <li>Paste the following script:</li>
      </ol>

      <pre><code>function doPost(e) {
  try {
    // Get the active spreadsheet
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    
    // Parse the incoming JSON data
    var data = JSON.parse(e.postData.contents);
    
    // Append a new row with the job data
    sheet.appendRow([
      data.jobTitle,
      data.companyName,
      data.jobId,
      data.jobUrl,
      data.dateApplied,
      new Date(data.timestamp)
    ]);
    
    return ContentService.createTextOutput(
      JSON.stringify({ result: 'success' })
    ).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(
      JSON.stringify({ result: 'error', message: error.toString() })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}</code></pre>

      <h2>Step 3: Deploy the Script</h2>
      <ol>
        <li>Click the <strong>Deploy</strong> button (top right) → <strong>New deployment</strong></li>
        <li>Click the gear icon ⚙️ next to "Select type"</li>
        <li>Choose <strong>Web app</strong></li>
        <li>Configure:
          <ul>
            <li><strong>Description:</strong> LinkedIn Job Tracker Webhook</li>
            <li><strong>Execute as:</strong> Me</li>
            <li><strong>Who has access:</strong> Anyone</li>
          </ul>
        </li>
        <li>Click <strong>Deploy</strong></li>
        <li>You may need to authorize the script - click <strong>Authorize access</strong></li>
        <li>Review permissions and click <strong>Allow</strong></li>
      </ol>

      <h2>Step 4: Copy the Webhook URL</h2>
      <ol>
        <li>After deployment, you'll see a <strong>Web app URL</strong></li>
        <li>Copy this URL (it looks like: <code>https://script.google.com/macros/s/ABC.../exec</code>)</li>
        <li>Paste it into the extension's webhook URL field</li>
        <li>Click <strong>Save Webhook</strong></li>
      </ol>

      <div class="note">
        <strong>📝 Note:</strong> The extension will continue to save jobs locally even if the webhook fails. 
        Your data is always backed up in Chrome storage.
      </div>

      <h2>Testing</h2>
      <ol>
        <li>Go to a LinkedIn job page</li>
        <li>Click an "Apply" or "Easy Apply" button</li>
        <li>Check your Google Sheet - the job should appear as a new row!</li>
      </ol>

      <div class="note">
        <strong>🔒 Privacy:</strong> Only you have access to the Google Sheet and the webhook. 
        No third-party services are involved.
      </div>
    </body>
    </html>
  `);
}

// Event listeners
clearAllBtn.addEventListener('click', clearAllJobs);
settingsBtn.addEventListener('click', toggleSettings);
closeSettingsBtn.addEventListener('click', toggleSettings);
saveWebhookBtn.addEventListener('click', saveWebhookUrl);
setupGuideLink.addEventListener('click', showSetupGuide);

// Listen for storage changes (real-time updates)
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.jobs) {
    displayJobs(changes.jobs.newValue || []);
  }
});

// Initialize
loadJobs();

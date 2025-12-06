# LinkedIn Job Tracker

A Chrome extension that automatically tracks your LinkedIn job applications with a single click.

## Features

- 🎯 **Auto-detect Apply buttons** - Monitors clicks on "Apply" and "Easy Apply" buttons
- 📊 **Automatic extraction** - Captures job title, company, URL, job ID, and application date
- 💾 **Offline storage** - Uses Chrome local storage (no internet required)
- 📱 **Clean UI** - Minimal popup to view all tracked applications
- 🗑️ **Easy management** - Delete individual jobs or clear all at once
- ⚡ **Manifest V3** - Uses the latest Chrome extension standard

## Installation

1. Download or clone this extension folder
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top-right corner)
4. Click "Load unpacked"
5. Select the extension folder: `c:\Users\HP\OneDrive\Desktop\extension`
6. The extension icon should appear in your Chrome toolbar

**Note:** The manifest references icon files. If you see a default icon, either:
- Remove the icon references from `manifest.json` (lines 8-12 and 23-27), OR
- Add PNG icon files (16x16, 48x48, 128x128) to the extension folder

## Testing Locally

### 1. Verify Installation
- Go to `chrome://extensions/`
- You should see "LinkedIn Job Tracker" with version 1.0.0
- Make sure it's **enabled** (toggle switch is blue)

### 2. Test the Popup
- Click the extension icon in Chrome toolbar
- You should see the popup with "📋 Job Applications"
- It should show "0 jobs tracked" and an empty state message
- Try clicking the **⚙️ Settings** button - settings panel should open
- Click the **Clear All** button (should be disabled when empty)

### 3. Test Job Tracking on LinkedIn

**Option A - On a Real LinkedIn Job:**
1. Go to LinkedIn and log in
2. Search for jobs: `https://www.linkedin.com/jobs/`
3. Click on any job posting
4. The URL should look like: `https://www.linkedin.com/jobs/view/123456789`
5. Click the "Apply" or "Easy Apply" button
6. You should see a notification in the top-right: "📋 Job tracked successfully!"
7. Click the extension icon - the job should appear in the list

**Option B - Quick Test (No LinkedIn Login Required):**
1. Open Chrome DevTools (F12)
2. Go to the **Console** tab
3. Navigate to any LinkedIn job URL (even without logging in): `https://www.linkedin.com/jobs/view/3787456734`
4. The content script should load (check console for: "LinkedIn Job Tracker: Content script loaded")

### 4. Verify Local Storage
1. Right-click the extension icon → **Inspect popup**
2. In DevTools, go to **Application** tab
3. Expand **Storage → Local Storage → chrome-extension://...**
4. You should see `jobApplications` with your tracked jobs as JSON array

### 5. Test the Popup Features
- **View job details:** Each job card shows title, company, date, and job ID
- **Open job link:** Click "View Job →" - should open LinkedIn job in new tab
- **Delete single job:** Click the ❌ button on a job card
- **Clear all jobs:** Click "Clear All" button (should prompt for confirmation)
- **Real-time updates:** Keep popup open, apply to another job - list updates automatically

### 6. Test Google Sheets Integration (Optional)

First, follow the setup guide:
1. Click **⚙️ Settings** in the popup
2. Click "📖 How to set up Google Sheets integration"
3. Follow the complete guide to create your Google Sheet and webhook

Once configured:
1. Apply to a LinkedIn job
2. Check your Google Sheet - new row should appear within seconds
3. Verify all columns: Job Title, Company, Job ID, Job URL, Date Applied, Timestamp

### 7. Debug Issues

**Extension not loading?**
- Check `chrome://extensions/` for errors
- Click "Errors" button if shown
- Reload the extension (click refresh icon)

**Content script not running?**
- Make sure you're on a URL matching `https://www.linkedin.com/jobs/view/*`
- Open DevTools Console and look for: "LinkedIn Job Tracker: Content script loaded"
- Check for errors in red

**Jobs not saving?**
- Open popup → Inspect popup → Console tab
- Look for error messages
- Check Application → Storage → Local Storage

**Google Sheets webhook not working?**
- Verify webhook URL starts with `https://script.google.com/macros/s/`
- Check Apps Script deployment: Execute as "Me", Access "Anyone"
- Look at Apps Script Executions log for errors
- Test with a simple job first

### 8. Testing Checklist

- [ ] Extension loads without errors
- [ ] Popup opens and displays correctly
- [ ] Settings panel opens and closes
- [ ] Can save webhook URL
- [ ] Content script loads on LinkedIn job pages
- [ ] "Apply" button click is detected
- [ ] Job data is extracted correctly
- [ ] Notification appears on page
- [ ] Job appears in popup list
- [ ] Job is saved to Chrome storage
- [ ] Can click job link to open LinkedIn
- [ ] Can delete individual jobs
- [ ] Can clear all jobs
- [ ] Badge shows job count
- [ ] Google Sheets sync works (if configured)

## Usage

1. Navigate to any LinkedIn job page (e.g., `https://www.linkedin.com/jobs/view/12345678`)
2. Click the "Apply" or "Easy Apply" button
3. The extension automatically captures and saves the job details
4. See a success notification in the top-right corner
5. Click the extension icon to view all tracked applications
6. Click on any job link to revisit the posting
7. (Optional) Set up Google Sheets integration for automatic syncing

## Files Structure

```
extension/
├── manifest.json       # Extension configuration (Manifest V3)
├── content.js          # Runs on LinkedIn pages, detects Apply clicks
├── background.js       # Service worker for background tasks
├── popup.html          # Extension popup interface
├── popup.js            # Popup logic and job display
├── style.css           # Popup styling
└── README.md           # This file
```

## How It Works

1. **Content Script** (`content.js`) runs on LinkedIn job pages
2. Detects clicks on Apply buttons using event listeners
3. Extracts job information from the DOM
4. Saves data to Chrome local storage
5. **Popup** (`popup.html` + `popup.js`) displays saved jobs
6. **Background Worker** (`background.js`) manages storage and badge count

## Troubleshooting

### Common Issues

**"This page has been updated" message when loading extension**
- This is normal - click "Reload" or refresh the extension at `chrome://extensions/`

**Content script not detecting Apply button**
- LinkedIn's UI changes frequently - the extension uses multiple selectors
- Check browser console for "Listener attached to button" messages
- The script watches for dynamically added buttons

**Jobs appearing as "Unknown Job Title" or "Unknown Company"**
- LinkedIn may have changed their HTML structure
- The job will still be saved with URL and date
- You can manually check the job link

**Extension icon not showing**
- Add icon PNG files to the extension folder, OR
- Remove icon references from `manifest.json`

**Webhook returns errors**
- Check Apps Script execution logs
- Verify the `doPost` function is deployed as a web app
- Ensure "Who has access" is set to "Anyone"

## Notes

- **Icons**: The manifest references icon files (icon16.png, icon48.png, icon128.png). You'll need to add these or remove the icon references from manifest.json.
- Works only on LinkedIn job pages matching `https://www.linkedin.com/jobs/view/*`
- All data is stored locally in your browser (always works, even offline)
- Google Sheets integration is optional - local storage is the primary backup
- No third-party servers - webhook goes directly to YOUR Google Sheet

## Permissions Used

- `storage` - To save job data locally
- `activeTab` - To interact with LinkedIn pages
- `host_permissions` - To run on linkedin.com

## Future Enhancements

- Export jobs to CSV/JSON
- Search and filter tracked jobs
- Add notes to applications
- Status tracking (Applied, Interview, Rejected, etc.)
- Statistics and analytics

## License

Free to use and modify.

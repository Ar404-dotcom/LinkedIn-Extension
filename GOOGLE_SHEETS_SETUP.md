# 📊 Google Sheets Integration Setup Guide

This guide will help you set up automatic syncing of your LinkedIn job applications to Google Sheets.

## Overview

When you click "Apply" on a LinkedIn job, the extension will:
1. Save the job to Chrome local storage (always works, even offline)
2. Send the job data to your Google Sheet via webhook (if configured)

## Step-by-Step Setup

### Step 1: Create a Google Sheet

1. Go to [Google Sheets](https://sheets.google.com)
2. Click **+ Blank** to create a new spreadsheet
3. Name it "LinkedIn Job Applications" (or any name you prefer)
4. Add headers in the first row:
   - **A1:** Job Title
   - **B1:** Company
   - **C1:** Job ID
   - **D1:** Job URL
   - **E1:** Date Applied
   - **F1:** Timestamp

### Step 2: Create Google Apps Script Webhook

1. In your Google Sheet, click **Extensions → Apps Script**
2. Delete any existing code in the editor
3. Paste the following code:

```javascript
function doPost(e) {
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
}
```

4. Click **Save** (disk icon) and name the project "LinkedIn Job Tracker Webhook"

### Step 3: Deploy the Web App

1. Click the **Deploy** button (top right) → **New deployment**
2. Click the gear icon ⚙️ next to "Select type"
3. Choose **Web app**
4. Configure the deployment:
   - **Description:** LinkedIn Job Tracker Webhook
   - **Execute as:** Me (your-email@gmail.com)
   - **Who has access:** Anyone
5. Click **Deploy**
6. **Authorize the script:**
   - Click "Authorize access"
   - Choose your Google account
   - Click "Advanced" → "Go to LinkedIn Job Tracker Webhook (unsafe)"
   - Click "Allow"
7. Copy the **Web app URL** (it looks like: `https://script.google.com/macros/s/AKfycby.../exec`)

### Step 4: Configure the Extension

1. Click the extension icon in Chrome
2. Click the **⚙️ Settings** button
3. Paste the Web app URL into the "Google Sheets Webhook URL" field
4. Click **Save Webhook**
5. You should see "✓ Webhook saved successfully!"

## Testing

1. Go to any LinkedIn job page (e.g., `https://www.linkedin.com/jobs/view/12345678`)
2. Click an "Apply" or "Easy Apply" button
3. Check your Google Sheet - a new row should appear with the job details!

## Troubleshooting

### Jobs aren't appearing in Google Sheets

1. **Check the webhook URL:** Make sure it starts with `https://script.google.com/macros/s/`
2. **Verify deployment:** In Apps Script, click **Deploy → Manage deployments** and ensure "Who has access" is set to "Anyone"
3. **Check permissions:** Make sure you authorized the script to access your Google Sheets
4. **Test the script:** In Apps Script, click **Run → doPost** to check for errors

### Permission issues

- If you see "This app isn't verified," click "Advanced" then "Go to [project name] (unsafe)"
- This is normal for personal scripts - you're the only one using it

### Re-deploying after changes

If you modify the Apps Script code:
1. Click **Deploy → Manage deployments**
2. Click the pencil icon ✏️ next to your deployment
3. Change the version to "New version"
4. Click **Deploy**
5. Copy the new URL and update it in the extension settings

## Data Privacy

- ✅ Your job data is sent directly from your browser to YOUR Google Sheet
- ✅ No third-party servers are involved
- ✅ Only you have access to the Google Sheet and webhook
- ✅ Data is always saved locally as backup, even if the webhook fails

## Advanced: Customizing the Sheet

You can enhance your Google Sheet with:

- **Conditional formatting:** Highlight jobs applied to recently
- **Formulas:** Count applications per company
- **Charts:** Visualize application trends over time
- **Additional columns:** Add "Status," "Follow-up Date," "Notes," etc.

Just modify the Apps Script to append more data:

```javascript
sheet.appendRow([
  data.jobTitle,
  data.companyName,
  data.jobId,
  data.jobUrl,
  data.dateApplied,
  new Date(data.timestamp),
  "Pending", // Status column
  "" // Notes column
]);
```

## Support

If you encounter issues, check the Apps Script execution logs:
1. In Apps Script, click **Executions** (left sidebar)
2. Look for recent POST requests
3. Click on any failed execution to see error details

---

**Enjoy tracking your job applications! 🎯**

// LinkedIn Job Tracker - Content Script
console.log('🚀 LinkedIn Job Tracker initialized');

// Save job to Chrome storage
function saveJob(job) {
    chrome.storage.local.get(["jobs"], function(result) {
        const jobs = result.jobs || [];
        
        // Check if job already exists (by link or jobId)
        const exists = jobs.some(j => j.link === job.link || j.jobId === job.jobId);
        if (exists) {
            console.log('⚠️ Job already tracked:', job.title);
            showNotification('Already tracked!', 'warning');
            return;
        }
        
        jobs.unshift(job); // Add to beginning
        chrome.storage.local.set({ jobs: jobs }, function() {
            console.log('💾 Job saved:', job);
            showNotification('Job tracked: ' + job.title, 'success');
            
            // Send to Google Sheets if webhook is configured
            chrome.storage.local.get(['webhookUrl'], function(res) {
                if (res.webhookUrl) {
                    sendToGoogleSheets(job, res.webhookUrl);
                }
            });
        });
    });
}

// Show notification on page
function showNotification(message, type = 'success') {
    // Remove any existing notifications
    document.querySelectorAll('.job-tracker-notification').forEach(n => n.remove());
    
    const notification = document.createElement('div');
    notification.className = 'job-tracker-notification';
    const bgColor = type === 'success' ? '#0a66c2' : '#f5a623';
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px 24px;
        background: ${bgColor};
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        font-family: -apple-system, system-ui, sans-serif;
        font-size: 14px;
        font-weight: 500;
        transform: translateX(0);
        transition: all 0.3s ease;
    `;
    notification.textContent = '📋 ' + message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100px)';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Send job data to Google Sheets via webhook
function sendToGoogleSheets(job, webhookUrl) {
    fetch(webhookUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            jobTitle: job.title,
            companyName: job.company,
            jobId: job.jobId || '',
            jobUrl: job.link,
            location: job.location || '',
            dateApplied: job.date
        })
    })
    .then(() => console.log('📊 Sent to Google Sheets'))
    .catch(err => console.error('Google Sheets error:', err));
}

// Track job - extract info from page
function trackJob() {
    console.log('🔍 Extracting job info...');
    
    // Job title selectors (multiple fallbacks for different LinkedIn layouts)
    const titleSelectors = [
        "h1.top-card-layout__title",
        "h1.t-24",
        ".jobs-unified-top-card__job-title",
        ".job-details-jobs-unified-top-card__job-title",
        ".topcard__title",
        ".job-view-layout__title",
        '[data-test-job-title]',
        "h1"
    ];
    
    let jobTitle = null;
    for (const sel of titleSelectors) {
        const el = document.querySelector(sel);
        if (el && el.innerText?.trim()) {
            jobTitle = el.innerText.trim();
            break;
        }
    }
    
    // Company selectors (multiple fallbacks)
    const companySelectors = [
        ".top-card-layout__second-subline a",
        ".jobs-unified-top-card__company-name",
        ".job-details-jobs-unified-top-card__company-name",
        ".topcard__org-name-link",
        ".topcard__flavor a",
        ".job-view-layout__company-info a",
        ".jobs-unified-top-card__subtitle-primary-grouping a",
        '[data-test-company-name]'
    ];
    
    let company = null;
    for (const sel of companySelectors) {
        const el = document.querySelector(sel);
        if (el && el.innerText?.trim()) {
            company = el.innerText.trim();
            break;
        }
    }
    
    // Location selectors
    const locationSelectors = [
        ".top-card__bullet",
        ".jobs-unified-top-card__bullet",
        ".topcard__flavor--bullet",
        ".job-details-jobs-unified-top-card__bullet"
    ];
    
    let location = null;
    for (const sel of locationSelectors) {
        const el = document.querySelector(sel);
        if (el && el.innerText?.trim()) {
            location = el.innerText.trim();
            break;
        }
    }
    
    const link = window.location.href;
    
    // Extract job ID from URL (supports multiple URL formats)
    const jobId = 
        link.match(/\/jobs\/view\/(\d+)/)?.[1] ||
        new URLSearchParams(window.location.search).get("currentJobId") ||
        link.match(/currentJobId=(\d+)/)?.[1] ||
        Date.now().toString();

    if (jobTitle && company) {
        console.log('✅ Job title:', jobTitle);
        console.log('✅ Company:', company);
        console.log('✅ Location:', location);
        console.log('✅ Job ID:', jobId);
        
        saveJob({
            title: jobTitle,
            company: company,
            location: location || 'N/A',
            link: link,
            jobId: jobId,
            date: new Date().toLocaleString()
        });
    } else {
        console.log('❌ Could not extract job info');
        console.log('Title found:', jobTitle);
        console.log('Company found:', company);
    }
}

// Global click listener - detects Apply button clicks anywhere on page
document.addEventListener("click", function(e) {
    const target = e.target;
    
    // Get text content and aria-label from target and parents
    const getText = (el) => el?.innerText?.toLowerCase() || el?.textContent?.toLowerCase() || '';
    const getAriaLabel = (el) => el?.getAttribute('aria-label')?.toLowerCase() || '';
    
    // Check the clicked element and its ancestors
    let element = target;
    let isApplyButton = false;
    
    // Walk up the DOM tree to check if any parent is an Apply button
    for (let i = 0; i < 5 && element; i++) {
        const text = getText(element);
        const ariaLabel = getAriaLabel(element);
        const className = element.className?.toLowerCase?.() || '';
        
        if (
            text.includes('apply') ||
            ariaLabel.includes('apply') ||
            className.includes('apply') ||
            className.includes('jobs-apply')
        ) {
            isApplyButton = true;
            break;
        }
        element = element.parentElement;
    }
    
    if (isApplyButton) {
        console.log('🖱️ Apply button clicked!');
        // Delay to let LinkedIn update the page/modal
        setTimeout(trackJob, 1500);
    }
}, true); // Use capture phase to catch events early

console.log('✅ Global click listener active - watching for Apply buttons');

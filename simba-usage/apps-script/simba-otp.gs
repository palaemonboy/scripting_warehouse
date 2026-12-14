/**
 * SIMBA OTP Reader for Gmail (Google Apps Script)
 *
 * Self-hosted endpoint that reads the latest 6-digit SIMBA OTP verification email
 * from your own Gmail inbox for the iOS "SIMBA Usage" Scripting widget.
 *
 * Setup:
 * 1. Open https://script.google.com -> New Project
 * 2. Paste this file and replace API_TOKEN below with your own random secret
 * 3. Deploy -> New deployment -> Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Copy the Web App URL and append `?token=YOUR_SECRET_TOKEN`
 */

const API_TOKEN = 'CHANGE_ME_TO_YOUR_SECRET_TOKEN';

function doGet(e) {
  if (!e || e.parameter.token !== API_TOKEN) {
    return jsonResponse({ ok: false, error: 'Unauthorized' });
  }

  // Prefer ?after=<unix_seconds> (passed automatically by SIMBA Usage right before requesting OTP)
  // Fallback to ?minutes=5 when called manually without `after`
  const afterParam = parseInt(e.parameter.after, 10);
  const minutes = parseInt(e.parameter.minutes, 10) || 5;
  const cutoffMs = !isNaN(afterParam) && afterParam > 0
    ? afterParam * 1000
    : Date.now() - minutes * 60 * 1000;

  // Leave 2s margin for Gmail search indexing; exact filtering happens below via msgTime >= cutoffMs
  const cutoffSec = Math.floor(cutoffMs / 1000) - 2;

  // By default do NOT restrict to unread, so manually opening Gmail will not break OTP retrieval.
  // Pass ?unread=1 only if you explicitly want unread-only behavior.
  const unreadOnly = e.parameter.unread === '1' ? ' is:unread' : '';

  // Built-in retry loop to wait for email delivery and survive transient network/Gmail delays
  const maxRetries = Math.min(Math.max(parseInt(e.parameter.retries, 10) || 5, 1), 15);
  const intervalSec = Math.min(Math.max(parseInt(e.parameter.interval, 10) || 3, 1), 10);

  const query = `from:notifications@my.simba.sg subject:"SIMBA OTP Verification" after:${cutoffSec}${unreadOnly}`;
  let lastError = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const threads = GmailApp.search(query, 0, 3);

      for (let t = 0; t < threads.length; t++) {
        const messages = threads[t].getMessages();
        // Scan newest -> oldest until older than cutoffMs
        for (let i = messages.length - 1; i >= 0; i--) {
          const msg = messages[i];
          const msgTime = msg.getDate().getTime();
          if (msgTime < cutoffMs) {
            break;
          }

          const text = msg.getPlainBody() || msg.getBody().replace(/<[^>]+>/g, ' ');
          const match = text.match(/OTP:\s*(\d{6})/i);
          if (match) {
            if (e.parameter.unread === '1') {
              msg.markRead();
            }
            return jsonResponse({
              ok: true,
              code: match[1],
              date: msg.getDate().toISOString(),
              timestamp: Math.floor(msgTime / 1000),
              attempt: attempt
            });
          }
        }
      }
      lastError = null;
    } catch (err) {
      lastError = String(err);
    }

    if (attempt < maxRetries) {
      Utilities.sleep(intervalSec * 1000);
    }
  }

  return jsonResponse({
    ok: false,
    code: null,
    attempts: maxRetries,
    message: lastError ? `Error after retries: ${lastError}` : 'No recent SIMBA OTP found'
  });
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

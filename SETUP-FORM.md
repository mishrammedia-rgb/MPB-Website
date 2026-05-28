# Where do form submissions go? Pick one of three options.

The website's enquiry forms (contact section on the home page + the contact page form) send each submission to **one endpoint URL** that you paste into `assets/script.js`, near the top:

```javascript
const FORM_ENDPOINT = "";
```

Pick **one** of the options below, follow its setup, paste the URL, and you're done. The website auto-detects which service you're using and handles each correctly.

Until that URL is filled in, the form still works for visitors — they see the "Thank you" message — but nothing is recorded.

---

## Option A — Apps Script (Sheet + email) · recommended

**What you get**: every submission appears as a new row in your Google Sheet, **and** an email lands in your inbox. You own everything, no third party.

**Setup time**: about 3 minutes (one-time).

### A.1 — Open Apps Script

Open your sheet: https://docs.google.com/spreadsheets/d/1YOSOQK7rHAPx1PMC6xKKpAQm6hG-TFtSHZ1xt8Z267s/edit

Click **Extensions → Apps Script**. A new tab opens with a code editor. Delete the default code and paste:

```javascript
// Where to email notifications. Set to "" if you only want the Sheet.
const NOTIFY_EMAIL = "mail.mpbimer@gmail.com";

function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

  let data = {};
  try { data = JSON.parse(e.postData.contents); }
  catch (err) { data = e.parameter || {}; }

  // 1. Append to the Sheet
  sheet.appendRow([
    new Date(),
    data.name    || '',
    data.phone   || '',
    data.email   || '',
    data.course  || '',
    data.message || '',
    data.source  || '',
    data.timestamp || ''
  ]);

  // 2. Email notification
  if (NOTIFY_EMAIL) {
    const subject = "New MPB enquiry: " + (data.name || "unknown");
    const body =
      "A new student enquiry just arrived from the MPB College website.\n\n" +
      "Name:    " + (data.name    || "-") + "\n" +
      "Phone:   " + (data.phone   || "-") + "\n" +
      "Email:   " + (data.email   || "-") + "\n" +
      "Course:  " + (data.course  || "-") + "\n" +
      "Message: " + (data.message || "-") + "\n\n" +
      "Source page: " + (data.source || "-") + "\n" +
      "Submitted at: " + new Date();
    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      subject: subject,
      body: body,
      replyTo: data.email || NOTIFY_EMAIL    // hit "reply" → goes to the student
    });
  }

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return ContentService.createTextOutput('MPB College enquiry endpoint is live.');
}
```

Press **Ctrl/Cmd + S** to save. Name the project anything (e.g., "MPB Enquiries").

### A.2 — Deploy

1. Top-right of the Apps Script editor: **Deploy → New deployment**.
2. Click the gear next to "Select type" → choose **Web app**.
3. Set:
   - **Execute as**: **Me**
   - **Who has access**: **Anyone**  ← important; "Anyone with Google account" will **not** work
4. Click **Deploy**.
5. Authorize: pick your Google account → on the warning screen, click **Advanced → Go to [project] (unsafe) → Allow**. The "unsafe" warning is normal for any unverified personal script; this code only writes to your own sheet and sends mail from your own account.
6. Copy the **Web app URL** (looks like `https://script.google.com/macros/s/AKfycb.../exec`).

### A.3 — Paste the URL into the website

Open `assets/script.js`, find:

```javascript
const FORM_ENDPOINT = "";
```

Replace with your URL:

```javascript
const FORM_ENDPOINT = "https://script.google.com/macros/s/AKfycb.../exec";
```

Re-upload `assets/script.js`. Done — submissions now write to the Sheet **and** email you.

### Optional row headers in the Sheet

Put these in row 1 of the Sheet for readability:

```
Timestamp | Name | Phone | Email | Course | Message | Source Page | Submitted At
```

### Editing later

If you change the Apps Script code: **Deploy → Manage deployments → ✎ Edit → Version: New version → Deploy**. The URL stays the same; visitors automatically hit the new code.

---

## Option B — FormSubmit (email only) · zero signup

**What you get**: every submission goes straight to your inbox. Nothing stored anywhere else.

**Setup time**: about 1 minute. No account, no deploy.

### B.1 — Get your URL

Your endpoint URL is just this template, with your email at the end:

```
https://formsubmit.co/ajax/mail.mpbimer@gmail.com
```

(Swap the email if you want a different inbox.)

### B.2 — Paste it in

In `assets/script.js`:

```javascript
const FORM_ENDPOINT = "https://formsubmit.co/ajax/mail.mpbimer@gmail.com";
```

### B.3 — Submit one test form

The **first** submission triggers a verification email from FormSubmit to that address. Click the verification link inside it. From then on, every submission lands in your inbox automatically. No further action.

### What submissions look like

Plain email with all fields. Hit reply → it goes back to whoever submitted (FormSubmit sets the reply-to header to the student's email).

### Downsides to know about

- Data lives **only** in your email. No central record. If you delete an email, that lead is gone.
- Free tier limits at FormSubmit are generous (no hard monthly cap) but they reserve the right to throttle abuse.
- Third-party service — if they ever shut down or change pricing, you'd need to switch.

---

## Option C — Formspree · email + a web dashboard

**What you get**: emails on every submission + a dashboard at formspree.io listing all submissions.

**Setup**: sign up at https://formspree.io, create a new form, copy the endpoint (looks like `https://formspree.io/f/xxxxxxxx`), paste into `FORM_ENDPOINT`. Free up to **50 submissions/month**, then paid.

Use this if you want a backup dashboard but don't want to set up Apps Script.

---

## My recommendation

**Option A** unless you genuinely don't want to do the 3-minute Apps Script deploy. The extra time buys you: full data ownership, no third-party dependency, no submission limits, free forever, Sheet record for analytics + email for daily handling.

If those don't matter to you, **Option B** is perfectly fine for a college enquiry form. It's the path of least resistance.

Either way, only one line of code changes — the `FORM_ENDPOINT` value at the top of `assets/script.js`.

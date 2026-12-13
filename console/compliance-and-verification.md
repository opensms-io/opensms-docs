# Compliance and verification

This guide covers two things that keep your messaging legal. **Compliance** (`/app/compliance`) is where you keep the list of numbers you must not message and read the quiet hours and content rules OpenSMS applies. **Business verification** (`/app/verification/company` and `/app/verification/documents`) is where the workspace owner tells OpenSMS who the business is and uploads the papers to prove it, which is required to register your own sender ID. See [Go live](go-live.md) for shared-sender access. It is written for workspace owners and admins, and for anyone who handles opt-outs or complaints.

## Compliance

Open **Compliance** in the left-hand menu, under **Workspace**. The page has three tabs: **Suppressions**, **Quiet hours** and **Content rules**.

**Who can change it:** owners and admins. Every other role can read the list, but the form is greyed out and a notice says "Your role can view the suppression list but not change it."

### Suppressions

A suppressed number is one OpenSMS will not message from this workspace, for example because the person replied STOP or complained. Sending to it is refused with "This destination is on your suppression list and cannot be messaged." (see [Messages](messages.md)). Numbers can land on the list by themselves when someone opts out, and you can add them by hand.

#### Add a number

1. On the **Suppressions** tab, type the **Number** with its country code, for example `+254 700 000009`. Spaces are fine.
2. Choose a **Reason**:

   | Reason | Use it when |
   | --- | --- |
   | Manual | Any other reason (the default). |
   | Stop keyword | The person replied with a stop word such as STOP. |
   | Complaint | The person complained about your messages. |
   | Invalid number | The number does not work. |

3. Click **Add suppression**. You see "Number suppressed." and the number appears in the list.

![Adding a number to the suppression list](../assets/screens/console/compliance/suppression-add.png)

A number without a country code (for example `0700 12`) is refused on the spot with "Enter a valid number in E.164 format, e.g. +254700000000.":

![A number in the wrong format](../assets/screens/console/compliance/suppression-invalid.png)

The list shows each **Number**, its **Reason** and when it was **Added**, 50 per page with **Previous** and **Next** below. Empty: "No suppressed numbers" and "Numbers that opt out or bounce will show up here."

![The suppression list](../assets/screens/console/compliance/suppressions-list.png)

#### Remove a number

1. Click **...** at the end of the row and choose **Remove from list**.
2. Confirm with **Remove**. The message warns "They will become reachable again."
3. You see "Suppression removed."

![Removing a suppression](../assets/screens/console/compliance/suppression-remove.png)

#### Import a list

The **Import a suppression list** box accepts a `.csv` or `.txt` file with 1 to 10,000 entries. Use one international number per row. You can add a comma and a reason (`stop_keyword`, `manual`, `complaint` or `invalid_number`). Rows without a reason use `manual`. Fix any rows flagged by validation and select the file again. Existing suppressions are skipped.

The console reads the file and sends JSON. You can also send the items directly with the API:

```http
POST /v1/compliance/suppressions/import
Content-Type: application/json

{"items":[{"e164":"+254700567891","reason":"manual"},{"e164":"+254700567892","reason":"stop_keyword"}]}
```

The response gives the counts received and created, for example `{"created":2,"received":2}`.

### Quiet hours

Quiet hours are times of day when some kinds of message are held back until morning. A message held this way shows as **Scheduled** in [Messages](messages.md).

![The Quiet hours tab](../assets/screens/console/compliance/quiet-hours.png)

The table shows the **Traffic type** it applies to, the **Quiet window** in local time, and the **Enforcement** (**DEFER** means the message waits until the window ends).

The country the rules belong to is named above the table ("Rules for United Kingdom" in the screenshot). Rules apply to every country you send to. For example, these are Kenya's rules:

| Traffic type | Quiet window (local time) | Enforcement |
| --- | --- | --- |
| Marketing | 21:00 to 08:00 | Defer |

### Content rules

Content rules are words or patterns that stop a message from being sent straight away. The tab shows the country's **Stop keywords** (the words that opt someone out) and a table of rules with the **Pattern**, **Kind**, the traffic it **Applies to**, the **Action** and whether it is **ENABLED**. The same one-country limitation applies.

![The Content rules tab](../assets/screens/console/compliance/content-rules.png)

For Kenya the API returned the stop keywords STOP, UNSUBSCRIBE and END, and four blocked words, each set to **hold for review** for marketing and transactional messages: `loan`, `betting`, `casino` and `mkopo`. A held message waits for the OpenSMS team to release or reject it.

## Business verification

Business verification (sometimes called KYC, "know your customer") is how OpenSMS confirms your business is real. It is needed once, before your workspace can send real messages. Sandbox sending works without it, and the page says review typically takes 1 to 2 business days.

**Who can do this:** the workspace owner only. The server refuses anyone else with "workspace owner access required".

There are two steps. Reach them from **Go live** (**Fill in your details**, **Upload documents**), from **Settings > Business verification**, or at `/app/verification/company`.

### Step 1: company details

1. Fill in the form:

   | Field | What to enter |
   | --- | --- |
   | Company name | Your registered company name, for example `Acme Clinics Ltd`. |
   | Country of registration | The country the company is registered in. You can type to search the list. |
   | Registration number | The number on your certificate of incorporation, for example `PVT-2026-0042`. |

2. Click **Save and continue**. You move on to the documents step, and Company details shows **IN REVIEW** on the [Go live](go-live.md) checklist.

![The company details form, filled in](../assets/screens/console/verification/company-filled.png)

Leaving a field empty shows "Enter your company name.", "Choose a country." or "Enter a registration number.". The red messages stay on screen after you fill the fields in and only clear when you click **Save and continue** again:

![Company details with empty fields](../assets/screens/console/verification/company-errors.png)

Once submitted, the details are locked while they are in review or approved: the fields are greyed out, a line says "Your company details are under review. Continue to the document step.", and the button reads **Continue to documents**.

If the reviewer sends your details back, the page shows **Review feedback:** followed by the reason, and the form opens for editing again:

![Company details sent back with review feedback](../assets/screens/console/verification/company-rejected.png)

Correct the details and click **Save and continue** again.

### Upload your documents

Three documents are needed, each a PDF, PNG or JPEG of up to 10 MiB:

| Document | Notes |
| --- | --- |
| Certificate of incorporation | |
| Proof of business address | A recent utility bill or lease. |
| Director's ID | A government-issued ID. |

1. Click a box (or drag a file onto it) and pick the file. It uploads straight away.
2. Repeat for the other two. The **Progress** panel counts "Documents attached", for example **3 / 3**.
3. Click **View go-live checklist** to return to [Go live](go-live.md). You can also leave and come back later; uploads are kept.

![The documents step before any upload](../assets/screens/console/verification/documents-empty.png)

A file that is not really a PDF, PNG or JPEG (for example a renamed file) is refused with "document must be a valid PDF, PNG or JPEG", and the box turns red with a **RETRY** badge:

![A file that is not a real PDF](../assets/screens/console/verification/documents-bad-file.png)

After a successful upload, a plain status line appears above each box with the file name and version, the security check status and the manual review status, plus **Open preview** and **Download** buttons:

![All three documents uploaded](../assets/screens/console/verification/documents-uploaded.png)

| Status line | Meaning |
| --- | --- |
| Security checks pending | The file is waiting for its virus scan. **Open preview** and **Download** stay disabled until it passes. |
| Security checks passed | The scan is clean; you can preview or download it. |
| File rejected by security checks. Upload a replacement. | The scan found a problem. |
| Security check delayed. Please check again shortly. | The scan could not run yet. |
| Manual review: pending / approved / rejected | The OpenSMS reviewer's decision, with a **Reason** if rejected. |

To replace a document, upload a new file into the same box. It becomes version 2, and the old one moves under **Previous versions** (the arrow above each box). Once all documents are approved, the page says "Your documents are approved." and the boxes are locked.

The page checks for review updates every 10 seconds, and you also get [notifications](notifications.md) such as "Document uploaded" and "Documents submitted for review".

## Related

- [Go live](go-live.md)
- [Messages](messages.md)
- [Sender IDs](sender-ids.md) (sender ID applications have their own documents)
- [Notifications](notifications.md)

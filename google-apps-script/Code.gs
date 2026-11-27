/**
 * RSVP endpoint — Shafeeq & Ifrath Ziya wedding invitation
 * ---------------------------------------------------------
 * Receives the RSVP form POST and appends one row to the Google Sheet.
 * Columns are matched by what their headers contain (Name / Phone-Email /
 * Guests / Attend / Note / Timestamp), so the sheet can be arranged however
 * you like. If the target tab is empty, the standard headers are created
 * for you automatically.
 *
 * Setup (one time): see "RSVP → Google Sheets" in README.md.
 */

var SHEET_ID = '1twObf3BpRNGlJbu_3yAjhr-a2BNOPoKqR608NgqtL44';
var SHEET_NAME = 'Sheet1';          // tab name; falls back to the first tab if missing
var NOTIFY_EMAIL = '';              // optional, e.g. 'couple@example.com'
var MAX_BODY_BYTES = 20000;

/** Health check: open the /exec URL in a browser and you should see {"result":"ok","service":"rsvp"}. */
function doGet() {
  return json({ result: 'ok', service: 'rsvp' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    if (!lock.tryLock(10000)) {
      return json({ result: 'error', message: 'Server busy, please try again.' });
    }

    var raw = (e && e.postData && e.postData.contents) || '';
    if (raw.length > MAX_BODY_BYTES) {
      return json({ result: 'error', message: 'Submission too large.' });
    }

    var data = readPayload(e);

    // Honeypot field filled in → a bot. Pretend it worked.
    if (data.company) return json({ result: 'success' });

    var name = clean(data.name, 120);
    var contact = clean(data.contact, 160);
    var message = clean(data.message, 1000);
    var guests = clean(data.guests, 12) || '1';
    var attend = String(data.attend || 'yes').toLowerCase() === 'no' ? 'No' : 'Yes';
    if (attend === 'No') guests = '0';

    if (!name || !contact) {
      return json({ result: 'error', message: 'Name and contact are required.' });
    }

    var sheet = targetSheet();
    var headers = readHeaders(sheet);            // writes defaults when row 1 is empty
    var columns = headers.map(columnFor);        // e.g. ['name','contact','guests','attend','message']

    if (!columns.some(Boolean)) {
      throw new Error('No recognised column headers in row 1 (expected headers containing "Name", "Phone/Email/Contact", "Guests", "Attend", "Note/Message").');
    }

    var values = columns.map(function (kind) {
      switch (kind) {
        case 'name': return name;
        case 'contact': return contact;
        case 'guests': return guests;
        case 'attend': return attend;
        case 'message': return message;
        case 'timestamp': return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');
        default: return '';
      }
    });

    // Name, contact, note and timestamp are free text, so format them as
    // text first: a leading "=" stays literal and "+971..." keeps its plus.
    var rowIndex = sheet.getLastRow() + 1;
    var rowRange = sheet.getRange(rowIndex, 1, 1, values.length);
    columns.forEach(function (kind, i) {
      if (kind === 'name' || kind === 'contact' || kind === 'message' || kind === 'timestamp') {
        rowRange.getCell(1, i + 1).setNumberFormat('@');
      }
    });
    rowRange.setValues([values]);

    if (NOTIFY_EMAIL) {
      try {
        MailApp.sendEmail({
          to: NOTIFY_EMAIL,
          subject: 'RSVP: ' + name + ' — ' + attend,
          body: [
            'Name: ' + name,
            'Contact: ' + contact,
            'Attending: ' + attend,
            'Guests: ' + guests,
            'Note: ' + (message || '—')
          ].join('\n')
        });
      } catch (mailError) {
        console.error('RSVP saved, but notification email failed: ' + mailError);
      }
    }

    return json({ result: 'success' });
  } catch (err) {
    console.error('RSVP failed: ' + err + (err && err.stack ? '\n' + err.stack : ''));
    return json({ result: 'error', message: 'Could not save the RSVP.' });
  } finally {
    try { lock.releaseLock(); } catch (ignored) {}
  }
}

/** The configured tab, or the spreadsheet's first tab when it is missing. */
function targetSheet() {
  var ss = SpreadsheetApp.openById(SHEET_ID);
  var sheet = SHEET_NAME ? ss.getSheetByName(SHEET_NAME) : null;
  sheet = sheet || ss.getSheets()[0];
  if (!sheet) throw new Error('The spreadsheet has no sheets.');
  return sheet;
}

/** Returns row-1 headers; creates the standard five when the tab is empty. */
function readHeaders(sheet) {
  var lastCol = Math.max(sheet.getLastColumn(), 1);
  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(String);
  while (headers.length && !headers[headers.length - 1].trim()) headers.pop();
  if (!headers.some(function (h) { return h.trim(); })) {
    headers = ['Name', 'Email or Phone', 'Number of Guests', 'Will you attend', 'A Note for the Couple'];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
  }
  return headers;
}

/** Maps a header cell to the field it represents ('' = unrelated column). */
function columnFor(header) {
  var key = String(header == null ? '' : header).replace(/\s+/g, ' ').trim().toLowerCase();
  if (!key) return '';
  if (key.indexOf('timestamp') !== -1 || key.indexOf('submitted') !== -1) return 'timestamp';
  if (key.indexOf('name') !== -1) return 'name';
  if (key.indexOf('phone') !== -1 || key.indexOf('email') !== -1 ||
      key.indexOf('contact') !== -1 || key.indexOf('whatsapp') !== -1) return 'contact';
  if (key.indexOf('guest') !== -1) return 'guests';
  if (key.indexOf('attend') !== -1) return 'attend';
  if (key.indexOf('note') !== -1 || key.indexOf('message') !== -1 || key.indexOf('wish') !== -1) return 'message';
  return '';
}

/** Accepts form-encoded fields (the website) or a JSON body (manual testing). */
function readPayload(e) {
  if (e && e.parameter && Object.keys(e.parameter).length) return e.parameter;
  var raw = e && e.postData && e.postData.contents;
  if (!raw) return {};
  try { return JSON.parse(raw); } catch (err) { return {}; }
}

/** Trim, cap length and strip control characters. */
function clean(value, max) {
  var text = String(value == null ? '' : value).trim();
  text = text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
  return text.length > max ? text.slice(0, max) : text;
}

function json(object) {
  return ContentService
    .createTextOutput(JSON.stringify(object))
    .setMimeType(ContentService.MimeType.JSON);
}

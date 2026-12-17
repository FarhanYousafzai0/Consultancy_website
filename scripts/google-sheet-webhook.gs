/**
 * Receives evaluation requests from the Parwaaz website and adds one row each.
 *
 * Lives in the Google Sheet: Extensions > Apps Script. Deploy as a web app with
 * "Execute as: Me" and "Who has access: Anyone", then put the /exec URL in
 * GOOGLE_SHEETS_WEBHOOK_URL. It can only add rows; it never returns sheet data.
 *
 * @OnlyCurrentDoc
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    var data = JSON.parse(e.postData.contents);
    if (!data.reference || !Array.isArray(data.headers) || !Array.isArray(data.values) ||
        data.headers.length !== data.values.length || data.values.length > 40) {
      return reply({ ok: false, error: 'Invalid request' });
    }
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    // Keep the heading row in step with the columns the site sends, so a changed
    // form never puts answers under the wrong heading.
    var current = sheet.getRange(1, 1, 1, data.headers.length).getDisplayValues()[0];
    if (sheet.getLastRow() === 0 || current.join('|') !== data.headers.join('|')) {
      writeRow(sheet, 1, data.headers);
      sheet.getRange(1, 1, 1, data.headers.length).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
    var found = sheet.createTextFinder(String(data.reference)).matchEntireCell(true).findNext();
    if (!found) writeRow(sheet, sheet.getLastRow() + 1, data.values);
    return reply({ ok: true, duplicate: !!found });
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** Everything is stored as plain text, so answers can never run as formulas. */
function writeRow(sheet, row, values) {
  var range = sheet.getRange(row, 1, 1, values.length);
  range.setNumberFormat('@');
  range.setValues([values.map(function (v) {
    var s = String(v == null ? '' : v).slice(0, 5000);
    return /^[=+\-@']/.test(s) ? "'" + s : s;
  })]);
}

function reply(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}

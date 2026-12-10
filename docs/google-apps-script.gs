/**
 * Google Apps Script: приймає заявки з сайту й додає їх рядками в Google Таблицю.
 *
 * Встановлення:
 * 1. Створіть Google Таблицю → Розширення → Apps Script.
 * 2. Вставте цей код, замініть SECRET на довгий випадковий рядок.
 * 3. Розгорнути → Нове розгортання → Тип «Веб-застосунок»:
 *      Виконувати як: «Я»; Доступ: «Усі».
 * 4. Скопіюйте URL веб-застосунку у GOOGLE_SHEETS_WEBHOOK_URL,
 *    а SECRET — у GOOGLE_SHEETS_WEBHOOK_SECRET (Vercel → Environment Variables).
 */
const SECRET = "ЗАМІНІТЬ_НА_ДОВГИЙ_ВИПАДКОВИЙ_РЯДОК";
const SHEET_NAME = "Заявки";

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    if (!SECRET || body.secret !== SECRET) return json({ ok: false, error: "forbidden" });

    const row = body.row || {};
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      let headers = sheet.getLastRow() > 0 ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0] : [];
      const keys = Object.keys(row);
      const missing = keys.filter((k) => headers.indexOf(k) === -1);
      if (missing.length) {
        headers = headers.concat(missing);
        sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
        sheet.setFrozenRows(1);
      }
      // Захист від формул у клітинках (=, +, -, @)
      const values = headers.map((h) => {
        const v = row[h] == null ? "" : String(row[h]);
        return /^[=+\-@]/.test(v) ? "'" + v : v;
      });
      sheet.appendRow(values);
    } finally {
      lock.releaseLock();
    }
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

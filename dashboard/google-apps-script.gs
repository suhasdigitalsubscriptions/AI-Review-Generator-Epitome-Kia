// Epitome Kia Google Review Tracker - Google Apps Script Web App
// 1. Open Google Sheets -> Extensions -> Apps Script
// 2. Paste this entire file and Save
// 3. Click Deploy -> New deployment -> Web app
//    - Execute as: Me
//    - Who has access: Anyone
// 4. Copy the Web App URL into the Dashboard's "Google Sheets Sync" settings.

const SHEET_NAME = "Reviews";
const HEADERS = [
  "Record ID",
  "Timestamp",
  "Date",
  "Outlet",
  "Customer Type",
  "Car Model",
  "Consultant / Advisor Name",
  "Stars",
  "Highlights",
  "Generated Review",
  "Action",
  "Callback Phone"
];

function resolveOutletId(label) {
  const s = String(label || "").toLowerCase();
  if (s.includes("new town") && s.includes("yelahanka")) return "yelahanka-new-town-service";
  if (s.includes("service")) {
    if (s.includes("whitefield")) return "whitefield-service";
    if (s.includes("yelahanka")) return "yelahanka-service";
    if (s.includes("kolar")) return "kolar-service";
    if (s.includes("avalahalli")) return "avalahalli-service";
    if (s.includes("varthur")) return "varthur-service";
  }
  if (s.includes("whitefield")) return "whitefield";
  if (s.includes("yelahanka")) return "yelahanka";
  if (s.includes("kolar")) return "kolar";
  if (s.includes("avalahalli")) return "avalahalli";
  if (s.includes("varthur")) return "varthur";
  return s.trim();
}

function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents);
    const items = Array.isArray(payload.records) ? payload.records : [payload];
    const sheet = getOrCreateSheet();
    const lastRow = sheet.getLastRow();
    const existingIds = {};

    if (lastRow > 1) {
      const idValues = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
      idValues.forEach((row, i) => {
        if (row[0]) existingIds[String(row[0])] = i + 2;
      });
    }

    items.forEach((r) => {
      const rowValues = [
        r.id || "",
        r.timestampISO || new Date().toISOString(),
        r.dateKey || "",
        r.outletName || r.outletId || "",
        r.customerType || "",
        r.carName || "",
        r.consultantName || "",
        Number(r.stars || 5),
        Array.isArray(r.highlights) ? r.highlights.join(", ") : (r.highlights || ""),
        r.generatedReview || "",
        r.action || "drafted",
        r.callbackPhone || ""
      ];

      const rowNum = existingIds[String(r.id)];
      if (rowNum) {
        sheet.getRange(rowNum, 1, 1, HEADERS.length).setValues([rowValues]);
      } else {
        sheet.appendRow(rowValues);
        if (r.id) existingIds[String(r.id)] = sheet.getLastRow();
      }
    });

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, count: items.length }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  try {
    const sheet = getOrCreateSheet();
    const lastRow = sheet.getLastRow();
    const records = [];

    if (lastRow > 1) {
      const rows = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
      rows.forEach((row) => {
        if (!row[0] && !row[9]) return;
        const rawDate = row[2];
        const dateKey = rawDate instanceof Date
          ? Utilities.formatDate(rawDate, Session.getScriptTimeZone(), "yyyy-MM-dd")
          : String(rawDate || "").slice(0, 10);

        records.push({
          id: String(row[0] || ""),
          timestampISO: row[1] instanceof Date ? row[1].toISOString() : String(row[1] || ""),
          dateKey: dateKey,
          outletId: resolveOutletId(row[3]),
          outletName: String(row[3] || ""),
          customerType: String(row[4] || ""),
          carName: String(row[5] || ""),
          consultantName: String(row[6] || ""),
          stars: Number(row[7] || 5),
          highlights: String(row[8] || "").split(",").map((s) => s.trim()).filter(Boolean),
          generatedReview: String(row[9] || ""),
          action: String(row[10] || "drafted"),
          callbackPhone: String(row[11] || ""),
          syncedToSheets: true
        });
      });
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, records }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

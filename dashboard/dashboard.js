const ANALYTICS_RECORDS_KEY = "epitome_kia_analytics_records_v1";
const CONSULTANT_MEMORY_KEY = "epitome_kia_consultant_memory_v1";
const GSHEETS_WEBHOOK_KEY = "epitome_kia_gsheets_webhook_v1";
// Keep in sync with DEFAULT_GSHEETS_WEBHOOK_URL in app.js for automatic cross-device sync.
const DEFAULT_GSHEETS_WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbxaqxEuudeql3VaUY2VgZEhK7sw4lHWbUaS__qYUu6noBt9ylbo6j33KJ9dmyKqYaag/exec";

const OUTLET_NAMES = {
  whitefield: "Epitome Kia - Whitefield Showroom",
  yelahanka: "Epitome Kia - Yelahanka Showroom",
  kolar: "Epitome Kia - Kolar Showroom",
  avalahalli: "Epitome Kia - Avalahalli Showroom",
  varthur: "Epitome Kia - Varthur Showroom",
  "whitefield-service": "Epitome Kia - Whitefield Service Centre",
  "yelahanka-service": "Epitome Kia - Yelahanka Service Centre",
  "kolar-service": "Epitome Kia - Kolar Service Centre",
  "avalahalli-service": "Epitome Kia - Avalahalli Service Centre",
  "varthur-service": "Epitome Kia - Varthur Service Centre",
  "yelahanka-new-town-service": "Epitome Kia - Yelahanka New Town Service Centre"
};

function mapOutletId(record) {
  const rawId = String(record?.outletId || "").trim().toLowerCase();
  if (rawId && OUTLET_NAMES[rawId]) return rawId;
  const hay = `${rawId} ${String(record?.outletName || "").toLowerCase()}`;
  if (hay.includes("new town") && hay.includes("yelahanka")) return "yelahanka-new-town-service";
  if (hay.includes("service")) {
    if (hay.includes("whitefield")) return "whitefield-service";
    if (hay.includes("yelahanka")) return "yelahanka-service";
    if (hay.includes("kolar")) return "kolar-service";
    if (hay.includes("avalahalli")) return "avalahalli-service";
    if (hay.includes("varthur")) return "varthur-service";
  }
  if (hay.includes("whitefield")) return "whitefield";
  if (hay.includes("yelahanka")) return "yelahanka";
  if (hay.includes("kolar")) return "kolar";
  if (hay.includes("avalahalli")) return "avalahalli";
  if (hay.includes("varthur")) return "varthur";
  return rawId;
}

const CAR_IMAGES = {
  "new-seltos": "../assets/cars/new-seltos.png",
  sorento: "../assets/cars/sorento.png",
  syros: "../assets/cars/syros.png",
  sonet: "../assets/cars/sonet.png",
  "syros-ev": "../assets/cars/syros-ev.png",
  "carens-clavis": "../assets/cars/carens-clavis.png",
  carens: "../assets/cars/carens.png",
  "carens-clavis-ev": "../assets/cars/carens-clavis-ev.png",
  ev6: "../assets/cars/ev6.png",
  carnival: "../assets/cars/carnival.png",
  ev9: "../assets/cars/ev9.png"
};

const APPS_SCRIPT_CODE = `const SHEET_NAME = "Reviews";
const HEADERS = [
  "Record ID", "Timestamp", "Date", "Outlet", "Customer Type",
  "Car Model", "Consultant / Advisor Name", "Stars", "Highlights",
  "Generated Review", "Action", "Callback Phone"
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
  let sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const payload = JSON.parse(e.postData.contents);
    const items = Array.isArray(payload.records) ? payload.records : [payload];
    const sheet = getOrCreateSheet();
    const lastRow = sheet.getLastRow();
    const existingIds = {};
    if (lastRow > 1) {
      sheet.getRange(2, 1, lastRow - 1, 1).getValues().forEach((row, i) => {
        if (row[0]) existingIds[String(row[0])] = i + 2;
      });
    }
    items.forEach((r) => {
      const rowValues = [
        r.id || "", r.timestampISO || new Date().toISOString(), r.dateKey ? "'" + String(r.dateKey).slice(0, 10) : "",
        r.outletName || r.outletId || "", r.customerType || "", r.carName || "",
        r.consultantName || "", Number(r.stars || 5),
        Array.isArray(r.highlights) ? r.highlights.join(", ") : (r.highlights || ""),
        r.generatedReview || "", r.action || "drafted", r.callbackPhone || ""
      ];
      const rowNum = existingIds[String(r.id)];
      if (rowNum) sheet.getRange(rowNum, 1, 1, HEADERS.length).setValues([rowValues]);
      else { sheet.appendRow(rowValues); if (r.id) existingIds[String(r.id)] = sheet.getLastRow(); }
    });
    return ContentService.createTextOutput(JSON.stringify({ ok: true, count: items.length }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  try {
    const sheet = getOrCreateSheet();
    const lastRow = sheet.getLastRow();
    const records = [];
    if (lastRow > 1) {
      const sheetTz = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone() || Session.getScriptTimeZone();
      sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues().forEach((row) => {
        if (!row[0] && !row[9]) return;
        const rawDate = row[2];
        const dateKey = rawDate instanceof Date
          ? Utilities.formatDate(rawDate, sheetTz, "yyyy-MM-dd")
          : String(rawDate || "").slice(0, 10);
        records.push({
          id: String(row[0] || ""),
          timestampISO: row[1] instanceof Date ? row[1].toISOString() : String(row[1] || ""),
          dateKey, outletId: resolveOutletId(row[3]), outletName: String(row[3] || ""),
          customerType: String(row[4] || ""), carName: String(row[5] || ""),
          consultantName: String(row[6] || ""), stars: Number(row[7] || 5),
          highlights: String(row[8] || "").split(",").map((s) => s.trim()).filter(Boolean),
          generatedReview: String(row[9] || ""), action: String(row[10] || "drafted"),
          callbackPhone: String(row[11] || ""), syncedToSheets: true
        });
      });
    }
    return ContentService.createTextOutput(JSON.stringify({ ok: true, records }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}`;

const state = {
  preset: "today",
  granularity: "daily",
  from: "",
  to: "",
  outlet: "all",
  journey: "all",
  search: "",
  lastPullStatus: "idle",
  records: []
};

const el = {
  syncStatusPill: document.getElementById("sync-status-pill"),
  filterFrom: document.getElementById("filter-from"),
  filterTo: document.getElementById("filter-to"),
  filterOutlet: document.getElementById("filter-outlet"),
  filterJourney: document.getElementById("filter-journey"),
  filterSearch: document.getElementById("filter-search"),
  emptyBanner: document.getElementById("empty-banner"),
  kpiTotal: document.getElementById("kpi-total"),
  kpiPosted: document.getElementById("kpi-posted"),
  kpiStars: document.getElementById("kpi-stars"),
  kpiFivePct: document.getElementById("kpi-five-pct"),
  kpiTopCar: document.getElementById("kpi-top-car"),
  kpiTopCarSub: document.getElementById("kpi-top-car-sub"),
  kpiTopConsultant: document.getElementById("kpi-top-consultant"),
  kpiTopConsultantSub: document.getElementById("kpi-top-consultant-sub"),
  trendRangeLabel: document.getElementById("trend-range-label"),
  trendChart: document.getElementById("trend-chart"),
  starBars: document.getElementById("star-bars"),
  journeySplit: document.getElementById("journey-split"),
  outletBreakdown: document.getElementById("outlet-breakdown"),
  carBreakdown: document.getElementById("car-breakdown"),
  consultantBreakdown: document.getElementById("consultant-breakdown"),
  tableCount: document.getElementById("table-count"),
  reviewsTbody: document.getElementById("reviews-tbody"),
  sheetsModal: document.getElementById("sheets-modal"),
  webhookUrlInput: document.getElementById("webhook-url-input"),
  toast: document.getElementById("toast")
};

let toastTimer = null;

function showToast(msg) {
  el.toast.textContent = msg;
  el.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.toast.hidden = true;
  }, 2500);
}

function formatDateKey(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDays(base, delta) {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + delta);
  return d;
}

function computePresetBounds(preset) {
  const now = new Date();
  const todayKey = formatDateKey(now);

  if (preset === "today") {
    return { from: todayKey, to: todayKey };
  }
  if (preset === "yesterday") {
    const yKey = formatDateKey(addDays(now, -1));
    return { from: yKey, to: yKey };
  }
  if (preset === "week") {
    const day = now.getDay(); // 0=Sun..6=Sat
    const diffToMon = day === 0 ? -6 : 1 - day;
    const monday = addDays(now, diffToMon);
    return { from: formatDateKey(monday), to: todayKey };
  }
  if (preset === "month") {
    const first = new Date(now.getFullYear(), now.getMonth(), 1);
    return { from: formatDateKey(first), to: todayKey };
  }
  if (preset === "year") {
    const jan1 = new Date(now.getFullYear(), 0, 1);
    return { from: formatDateKey(jan1), to: todayKey };
  }
  if (preset === "all") {
    return { from: "", to: "" };
  }
  return { from: state.from, to: state.to };
}

function applyPreset(preset) {
  state.preset = preset;
  const bounds = computePresetBounds(preset);
  state.from = bounds.from;
  state.to = bounds.to;
  el.filterFrom.value = state.from;
  el.filterTo.value = state.to;

  // Pick a helpful default chart granularity when changing preset
  if (preset === "week" || preset === "today" || preset === "yesterday") state.granularity = "daily";
  else if (preset === "month") state.granularity = "weekly";
  else if (preset === "year") state.granularity = "monthly";
  else if (preset === "all") state.granularity = "monthly";

  syncActiveButtons();
  renderAll();
}

function syncActiveButtons() {
  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.preset === state.preset);
  });
  document.querySelectorAll("[data-gran]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.gran === state.granularity);
  });
}

function loadRecordsFromStorage() {
  try {
    const raw = window.localStorage.getItem(ANALYTICS_RECORDS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    state.records = Array.isArray(parsed) ? parsed : [];
  } catch {
    state.records = [];
  }
  updateSyncStatusBadge();
}

function saveRecordsToStorage(records) {
  state.records = records;
  try {
    window.localStorage.setItem(ANALYTICS_RECORDS_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota issues
  }
  updateSyncStatusBadge();
}

function updateSyncStatusBadge() {
  const url = getWebhookUrl();
  const hasSharedDefault = Boolean(DEFAULT_GSHEETS_WEBHOOK_URL.trim());
  if (!url) {
    el.syncStatusPill.textContent = "Temp Memory Active (Local)";
    el.syncStatusPill.classList.remove("is-connected");
    return;
  }
  if (state.lastPullStatus === "syncing") {
    el.syncStatusPill.textContent = "Syncing Google Sheet...";
    el.syncStatusPill.classList.add("is-connected");
    return;
  }
  if (state.lastPullStatus === "error") {
    el.syncStatusPill.textContent = "Sheet Sync Failed (Check Web App URL / Access)";
    el.syncStatusPill.classList.remove("is-connected");
    return;
  }
  if (!hasSharedDefault) {
    el.syncStatusPill.textContent = "This Browser Only (Add URL in app.js for Mobiles)";
    el.syncStatusPill.classList.remove("is-connected");
    return;
  }
  const unsynced = state.records.filter((r) => !r.syncedToSheets).length;
  el.syncStatusPill.textContent = unsynced > 0
    ? `Google Sheet Connected (${unsynced} pending)`
    : "Google Sheet Synced";
  el.syncStatusPill.classList.add("is-connected");
}

function getWebhookUrl() {
  try {
    const saved = (window.localStorage.getItem(GSHEETS_WEBHOOK_KEY) || "").trim();
    if (saved) return saved;
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_GSHEETS_WEBHOOK_URL.trim();
}

function getRecordDateKey(r) {
  if (r && r.timestampISO) {
    const dt = new Date(r.timestampISO);
    if (!Number.isNaN(dt.getTime())) {
      return formatDateKey(dt);
    }
  }
  const raw = String(r?.dateKey || "").trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10);
  if (raw) {
    const dt = new Date(raw);
    if (!Number.isNaN(dt.getTime())) return formatDateKey(dt);
  }
  return "";
}

function getFilteredRecords() {
  const q = state.search.trim().toLowerCase();
  return state.records
    .filter((r) => {
      const dateKey = getRecordDateKey(r);
      if (state.from && dateKey < state.from) return false;
      if (state.to && dateKey > state.to) return false;
      if (state.outlet !== "all" && mapOutletId(r) !== state.outlet) return false;
      if (state.journey !== "all") {
        const jId = r.customerTypeId || mapCustomerTypeToId(r.customerType);
        if (jId !== state.journey) return false;
      }
      if (q) {
        const hay = `${r.carName} ${r.consultantName} ${OUTLET_NAMES[mapOutletId(r)] || r.outletName} ${r.generatedReview} ${(r.highlights || []).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => (b.timestampISO || "").localeCompare(a.timestampISO || ""));
}

function mapCustomerTypeToId(label) {
  const s = String(label || "").toLowerCase();
  if (s.includes("periodic")) return "ps";
  if (s.includes("general") || s.includes("repair")) return "gr";
  if (s.includes("bodyshop")) return "bs";
  if (s.includes("warranty")) return "wr";
  if (s.includes("health") || s.includes("inspection")) return "vhc";
  if (s.includes("test")) return "td";
  if (s.includes("delivery")) return "dc";
  return "wt";
}

function renderAll() {
  el.emptyBanner.hidden = state.records.length > 0;
  const rows = getFilteredRecords();
  renderKpis(rows);
  renderTrendChart(rows);
  renderStarBarsAndSplit(rows);
  renderBreakdowns(rows);
  renderTable(rows);
}

function renderKpis(rows) {
  const total = rows.length;
  const posted = rows.filter((r) => r.action === "copy_and_post").length;
  const avgStars = total ? rows.reduce((s, r) => s + Number(r.stars || 0), 0) / total : 0;
  const fiveCount = rows.filter((r) => Number(r.stars) === 5).length;
  const fivePct = total ? Math.round((fiveCount / total) * 100) : 0;

  el.kpiTotal.textContent = String(total);
  el.kpiPosted.textContent = `${posted} copied & opened Google`;
  el.kpiStars.textContent = `${avgStars.toFixed(1)} ★`;
  el.kpiFivePct.textContent = `${fivePct}% are 5-star reviews`;

  const cars = aggregateBy(rows, (r) => r.carName || "Kia");
  if (cars.length > 0) {
    el.kpiTopCar.textContent = cars[0].key;
    el.kpiTopCarSub.textContent = `${cars[0].count} reviews · ${cars[0].avgStars.toFixed(1)} ★ avg`;
  } else {
    el.kpiTopCar.textContent = "—";
    el.kpiTopCarSub.textContent = "No mentions in range";
  }

  const consultants = aggregateBy(
    rows.filter((r) => r.consultantName && r.consultantName.trim()),
    (r) => r.consultantName.trim()
  );
  if (consultants.length > 0) {
    el.kpiTopConsultant.textContent = consultants[0].key;
    el.kpiTopConsultantSub.textContent = `${consultants[0].count} mentions · ${consultants[0].avgStars.toFixed(1)} ★ avg`;
  } else {
    el.kpiTopConsultant.textContent = "—";
    el.kpiTopConsultantSub.textContent = "No mentions in range";
  }
}

function aggregateBy(rows, keyFn) {
  const map = new Map();
  rows.forEach((r) => {
    const key = keyFn(r);
    if (!key) return;
    if (!map.has(key)) {
      map.set(key, { key, count: 0, starsSum: 0, posted: 0, sample: r });
    }
    const item = map.get(key);
    item.count += 1;
    item.starsSum += Number(r.stars || 0);
    if (r.action === "copy_and_post") item.posted += 1;
  });
  return Array.from(map.values())
    .map((x) => ({ ...x, avgStars: x.count ? x.starsSum / x.count : 0 }))
    .sort((a, b) => b.count - a.count || b.avgStars - a.avgStars);
}

function getBucketForDate(dateKey, gran) {
  if (!dateKey || dateKey.length < 10) return { key: "Unknown", label: "Unknown" };
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  if (gran === "yearly") {
    return { key: `${y}`, label: `${y}` };
  }
  if (gran === "monthly") {
    return { key: `${y}-${String(m).padStart(2, "0")}`, label: `${months[m - 1]} ${String(y).slice(2)}` };
  }
  if (gran === "weekly") {
    const day = dt.getDay();
    const diffToMon = day === 0 ? -6 : 1 - day;
    const mon = addDays(dt, diffToMon);
    const monKey = formatDateKey(mon);
    return { key: monKey, label: `Wk ${mon.getDate()} ${months[mon.getMonth()]}` };
  }
  return { key: dateKey, label: `${d} ${months[m - 1]}` };
}

function renderTrendChart(rows) {
  const granNames = { daily: "Daily", weekly: "Weekly", monthly: "Monthly", yearly: "Yearly" };
  const rangeText = state.from && state.to ? `${state.from} to ${state.to}` : "All Time";
  el.trendRangeLabel.textContent = `${granNames[state.granularity]} breakdown · ${rangeText}`;

  const buckets = new Map();
  rows.forEach((r) => {
    const dk = getRecordDateKey(r);
    const b = getBucketForDate(dk, state.granularity);
    if (!buckets.has(b.key)) {
      buckets.set(b.key, { key: b.key, label: b.label, count: 0, starsSum: 0 });
    }
    const entry = buckets.get(b.key);
    entry.count += 1;
    entry.starsSum += Number(r.stars || 0);
  });

  const ordered = Array.from(buckets.values()).sort((a, b) => a.key.localeCompare(b.key)).slice(-14);
  if (ordered.length === 0) {
    const totalSaved = state.records.length;
    el.trendChart.innerHTML = totalSaved > 0 && state.preset !== "all"
      ? `<div style="width:100%;text-align:center;color:#64748b;font-size:13px;font-weight:600;padding:42px 12px;">
           <div>No reviews in the selected date range (${totalSaved} record${totalSaved === 1 ? "" : "s"} found in other dates).</div>
           <button type="button" class="btn btn--outline" id="show-all-dates-btn" style="margin-top:12px;">Show All Time (${totalSaved})</button>
         </div>`
      : `<div style="width:100%;text-align:center;color:#64748b;font-size:13px;font-weight:600;padding:48px 0;">No reviews in the selected date range</div>`;
    const showAllBtn = document.getElementById("show-all-dates-btn");
    if (showAllBtn) showAllBtn.addEventListener("click", () => applyPreset("all"));
    return;
  }

  const maxCount = Math.max(1, ...ordered.map((b) => b.count));
  el.trendChart.innerHTML = ordered
    .map((b) => {
      const h = Math.max(10, Math.round((b.count / maxCount) * 136));
      const avg = (b.starsSum / b.count).toFixed(1);
      return `
        <div class="trend-col" title="${b.label}: ${b.count} reviews (${avg} ★ avg)">
          <span class="trend-col__val">${b.count}</span>
          <div class="trend-col__bar-wrap">
            <div class="trend-col__bar" style="height:${h}px"></div>
          </div>
          <span class="trend-col__stars">${avg}★</span>
          <span class="trend-col__lbl">${escapeHtml(b.label)}</span>
        </div>
      `;
    })
    .join("");
}

function renderStarBarsAndSplit(rows) {
  const total = rows.length;
  el.starBars.innerHTML = [5, 4, 3, 2, 1]
    .map((star) => {
      const cnt = rows.filter((r) => Number(r.stars) === star).length;
      const pct = total ? Math.round((cnt / total) * 100) : 0;
      return `
        <div class="star-bar-row">
          <span>${star} ★</span>
          <div class="star-bar-track"><div class="star-bar-fill" style="width:${pct}%"></div></div>
          <span style="text-align:right;color:#64748b;">${cnt} (${pct}%)</span>
        </div>
      `;
    })
    .join("");

  const countByJourney = (jKey) =>
    rows.filter((r) => (r.customerTypeId || mapCustomerTypeToId(r.customerType)) === jKey).length;

  el.journeySplit.innerHTML = `
    <div class="split-box"><strong>${countByJourney("wt")}</strong><span>Walk-Through</span></div>
    <div class="split-box"><strong>${countByJourney("td")}</strong><span>Test Drive</span></div>
    <div class="split-box"><strong>${countByJourney("dc")}</strong><span>Car Delivery</span></div>
    <div class="split-box"><strong>${countByJourney("ps")}</strong><span>Periodic Service</span></div>
    <div class="split-box"><strong>${countByJourney("gr")}</strong><span>General Repair</span></div>
    <div class="split-box"><strong>${countByJourney("bs")}</strong><span>Bodyshop</span></div>
    <div class="split-box"><strong>${countByJourney("wr")}</strong><span>Warranty</span></div>
    <div class="split-box"><strong>${countByJourney("vhc")}</strong><span>Health Check</span></div>
  `;
}

function renderBreakdowns(rows) {
  // Outlets (always show all 11 outlets: 5 Sales Showrooms + 6 Service Centres)
  el.outletBreakdown.innerHTML = Object.entries(OUTLET_NAMES)
    .map(([id, name]) => {
      const sub = rows.filter((r) => mapOutletId(r) === id);
      const cnt = sub.length;
      const avg = cnt ? (sub.reduce((s, r) => s + Number(r.stars || 0), 0) / cnt).toFixed(1) : "—";
      const posted = sub.filter((r) => r.action === "copy_and_post").length;
      return `
        <div class="rank-item">
          <div class="rank-item__left">
            <div>
              <span class="rank-item__name">${name}</span>
              <span class="rank-item__meta">${posted} posted to Google</span>
            </div>
          </div>
          <div class="rank-item__right">
            <span class="rank-item__count">${cnt}</span>
            <span class="rank-item__stars">${avg === "—" ? "No data" : `${avg} ★`}</span>
          </div>
        </div>
      `;
    })
    .join("");

  // Cars
  const cars = aggregateBy(rows, (r) => r.carName || "Kia");
  el.carBreakdown.innerHTML = cars.length
    ? cars
        .map((c) => {
          const carImg = CAR_IMAGES[c.sample.carId];
          return `
            <div class="rank-item">
              <div class="rank-item__left">
                ${carImg ? `<img src="${carImg}" alt="" class="rank-item__car" />` : ""}
                <div>
                  <span class="rank-item__name">${escapeHtml(c.key)}</span>
                  <span class="rank-item__meta">${c.posted} posted</span>
                </div>
              </div>
              <div class="rank-item__right">
                <span class="rank-item__count">${c.count}</span>
                <span class="rank-item__stars">${c.avgStars.toFixed(1)} ★</span>
              </div>
            </div>
          `;
        })
        .join("")
    : `<div class="empty-cell">No cars mentioned in range</div>`;

  // Consultants & Advisors (grouped by person + outlet)
  const consultants = aggregateBy(
    rows.filter((r) => r.consultantName && r.consultantName.trim()),
    (r) => `${r.consultantName.trim()}__${OUTLET_NAMES[mapOutletId(r)] || r.outletName || r.outletId}`
  );
  el.consultantBreakdown.innerHTML = consultants.length
    ? consultants
        .map((c) => {
          const [name, outlet] = c.key.split("__");
          return `
            <div class="rank-item">
              <div class="rank-item__left">
                <div>
                  <span class="rank-item__name">${escapeHtml(name)}</span>
                  <span class="rank-item__meta">${escapeHtml(outlet)}${c.count >= 2 ? " · Chip active" : ""}</span>
                </div>
              </div>
              <div class="rank-item__right">
                <span class="rank-item__count">${c.count}x</span>
                <span class="rank-item__stars">${c.avgStars.toFixed(1)} ★</span>
              </div>
            </div>
          `;
        })
        .join("")
    : `<div class="empty-cell">No consultants mentioned in range</div>`;
}

function renderTable(rows) {
  el.tableCount.textContent = String(rows.length);
  if (rows.length === 0) {
    el.reviewsTbody.innerHTML = `<tr><td colspan="8" class="empty-cell">No reviews match the selected filters.</td></tr>`;
    return;
  }

  el.reviewsTbody.innerHTML = rows
    .map((r) => {
      const dt = r.timestampISO ? new Date(r.timestampISO) : null;
      const dateLabel = getRecordDateKey(r) || "—";
      const timeLabel = dt && !isNaN(dt) ? dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
      const actionLabel =
        r.action === "copy_and_post"
          ? `<span class="status-pill status-pill--posted">Posted / Copied</span>`
          : r.action === "copy_only"
          ? `<span class="status-pill status-pill--orange">Copied Text</span>`
          : r.action === "callback_requested"
          ? `<span class="status-pill status-pill--orange">Callback</span>`
          : `<span class="status-pill">Drafted</span>`;
      const syncTag = r.syncedToSheets
        ? `<div style="margin-top:4px;font-size:10.5px;color:#16a34a;font-weight:700;">Sheet Synced</div>`
        : "";
      const highlights = Array.isArray(r.highlights) ? r.highlights : [];

      return `
        <tr>
          <td style="white-space:nowrap;">
            <strong>${escapeHtml(dateLabel)}</strong><br/>
            <span style="color:#64748b;font-size:11px;">${escapeHtml(timeLabel)}</span>
          </td>
          <td><strong>${escapeHtml(OUTLET_NAMES[mapOutletId(r)] || r.outletName || r.outletId || "—")}</strong></td>
          <td>${escapeHtml(r.customerType || "—")}</td>
          <td><strong>${escapeHtml(r.carName || "—")}</strong></td>
          <td>${r.consultantName ? `<strong>${escapeHtml(r.consultantName)}</strong>` : `<span style="color:#94a3b8;">—</span>`}</td>
          <td style="white-space:nowrap;color:#d97706;font-weight:800;">${Number(r.stars || 0)} ★</td>
          <td class="review-cell">
            <div>${escapeHtml(r.generatedReview || "")}</div>
            ${
              highlights.length
                ? `<div class="highlights-tags">${highlights.map((h) => `<span class="mini-tag">${escapeHtml(h)}</span>`).join("")}</div>`
                : ""
            }
          </td>
          <td>${actionLabel}${syncTag}</td>
        </tr>
      `;
    })
    .join("");
}

function buildExportSheets(rows) {
  const reviewRows = [
    [
      "Record ID", "Timestamp", "Date", "Outlet", "Customer Type",
      "Car Model", "Consultant / Advisor Name", "Stars", "Highlights",
      "Generated Review", "Action", "Callback Phone", "Google Sheet Synced"
    ],
    ...rows.map((r) => [
      r.id || "",
      r.timestampISO || "",
      getRecordDateKey(r) || "",
      OUTLET_NAMES[mapOutletId(r)] || r.outletName || r.outletId || "",
      r.customerType || "",
      r.carName || "",
      r.consultantName || "",
      Number(r.stars || 5),
      Array.isArray(r.highlights) ? r.highlights.join(", ") : "",
      r.generatedReview || "",
      r.action || "drafted",
      r.callbackPhone || "",
      r.syncedToSheets ? "Yes" : "No"
    ])
  ];

  const outletRows = [
    ["Outlet", "Total Reviews", "Posted to Google", "Avg Stars", "5-Star Reviews"],
    ...Object.entries(OUTLET_NAMES).map(([id, name]) => {
      const sub = rows.filter((r) => mapOutletId(r) === id);
      const cnt = sub.length;
      const posted = sub.filter((r) => r.action === "copy_and_post").length;
      const five = sub.filter((r) => Number(r.stars) === 5).length;
      const avg = cnt ? Number((sub.reduce((s, r) => s + Number(r.stars || 0), 0) / cnt).toFixed(2)) : 0;
      return [name, cnt, posted, avg, five];
    })
  ];

  const carAgg = aggregateBy(rows, (r) => r.carName || "Kia");
  const carRows = [
    ["Car Model", "Mentions", "Posted to Google", "Avg Stars"],
    ...carAgg.map((c) => [c.key, c.count, c.posted, Number(c.avgStars.toFixed(2))])
  ];

  const consAgg = aggregateBy(
    rows.filter((r) => r.consultantName && r.consultantName.trim()),
    (r) => `${r.consultantName.trim()}__${OUTLET_NAMES[mapOutletId(r)] || r.outletName || r.outletId}`
  );
  const consultantRows = [
    ["Consultant / Advisor Name", "Outlet", "Mentions", "Avg Stars"],
    ...consAgg.map((c) => {
      const [name, outlet] = c.key.split("__");
      return [name, outlet, c.count, Number(c.avgStars.toFixed(2))];
    })
  ];

  return [
    { name: "Reviews", rows: reviewRows },
    { name: "Outlets Summary", rows: outletRows },
    { name: "Mentioned Cars", rows: carRows },
    { name: "Advisors & Consultants", rows: consultantRows }
  ];
}

function loadDemoData() {
  const now = new Date();
  const demoSeed = [
    { daysAgo: 0, outletId: "whitefield", carId: "new-seltos", carName: "Kia New Seltos", journey: "td", customerType: "Test Drive", consultant: "Akash", stars: 5, action: "copy_and_post", highlights: ["Test Drive Process & Car Performance", "Sales Consultant Expertise & Guidance"], review: "Took a test drive of the Kia New Seltos at Epitome Kia - Whitefield Showroom and had a genuinely great experience. Special thanks to Akash for making every step effortless." },
    { daysAgo: 0, outletId: "whitefield-service", carId: "new-seltos", carName: "Kia New Seltos", journey: "ps", customerType: "Periodic Service", consultant: "Ramesh", stars: 5, action: "copy_and_post", highlights: ["Service Quality & Workmanship", "Timely Service Completion", "Vehicle Washing & Cleanliness"], review: "Brought our Kia New Seltos to Epitome Kia - Whitefield Service Centre for periodic maintenance and had a smooth experience. Ramesh explained the cost estimate upfront and delivered a spotless car right on time." },
    { daysAgo: 0, outletId: "yelahanka-service", carId: "sonet", carName: "Kia Sonet", journey: "gr", customerType: "General Repair", consultant: "Praveen", stars: 5, action: "copy_and_post", highlights: ["Accurate Vehicle Diagnosis", "Repair Quality & Workmanship", "Vehicle Performance After Repair"], review: "Got our Kia Sonet repaired at Epitome Kia - Yelahanka Service Centre today. Praveen pinpointed the issue accurately on the first check and the drive feels factory-smooth again." },
    { daysAgo: 0, outletId: "avalahalli", carId: "sonet", carName: "Kia Sonet", journey: "wt", customerType: "Walk-Through", consultant: "Karthik", stars: 5, action: "copy_and_post", highlights: ["Showroom Ambience & Comfort", "Clear Pricing & Current Offer Details"], review: "Visited Epitome Kia - Avalahalli Showroom to check out the Kia Sonet in person. Really appreciated the calm showroom environment and transparent pricing explained by Karthik." },
    { daysAgo: 0, outletId: "yelahanka", carId: "ev9", carName: "Kia EV9", journey: "dc", customerType: "Car Delivery", consultant: "Rahul", stars: 5, action: "copy_and_post", highlights: ["Vehicle Delivery & Handover Experience", "Loan Assistance & Approval Process"], review: "Celebrated taking delivery of our Kia EV9 at Epitome Kia - Yelahanka Showroom! Shoutout to Rahul for a flawless family handover." },
    { daysAgo: 1, outletId: "varthur-service", carId: "carens-clavis", carName: "Kia Carens Clavis", journey: "bs", customerType: "Bodyshop", consultant: "Naveen", stars: 5, action: "copy_and_post", highlights: ["Insurance Claim Assistance", "Denting & Painting Quality", "Genuine Kia Parts Usage"], review: "Got bodyshop repairs done on our Kia Carens Clavis at Epitome Kia - Varthur Service Centre and it looks showroom-fresh. Naveen coordinated the cashless insurance claim effortlessly." },
    { daysAgo: 1, outletId: "yelahanka-new-town-service", carId: "syros", carName: "Kia Syros", journey: "vhc", customerType: "Vehicle Health Check", consultant: "Srinivas", stars: 5, action: "copy_and_post", highlights: ["Detailed Vehicle Inspection", "Advanced Diagnostic Equipment", "Vehicle Health Report Explanation"], review: "Completed a detailed Vehicle Health Check for our Kia Syros at Epitome Kia - Yelahanka New Town Service Centre. Srinivas walked us through every health report point clearly." },
    { daysAgo: 1, outletId: "kolar-service", carId: "carens", carName: "Kia Carens", journey: "wr", customerType: "Warranty", consultant: "Harish", stars: 5, action: "copy_and_post", highlights: ["Warranty Coverage Explanation", "Warranty Claim Assistance", "Quality of Warranty Repair"], review: "Visited Epitome Kia - Kolar Service Centre for warranty support on our Kia Carens. Harish explained warranty coverage clearly and closed the replacement repair promptly." },
    { daysAgo: 1, outletId: "avalahalli-service", carId: "carens-clavis-ev", carName: "Kia Clavis EV", journey: "ps", customerType: "Periodic Service", consultant: "Deepak", stars: 5, action: "copy_and_post", highlights: ["Warm Welcome & Hospitality", "Transparent Pricing & Cost Estimation"], review: "Brought our Kia Clavis EV to Epitome Kia - Avalahalli Service Centre for scheduled EV checkup. Deepak gave transparent estimates and prompt updates." },
    { daysAgo: 2, outletId: "kolar", carId: "carens-clavis", carName: "Kia Carens Clavis", journey: "td", customerType: "Test Drive", consultant: "Manjunath", stars: 5, action: "copy_and_post", highlights: ["Test Drive Process & Car Performance", "Exterior & Interior Cleanliness"], review: "Had a wonderful Carens Clavis test drive experience at Epitome Kia - Kolar Showroom with Manjunath." },
    { daysAgo: 2, outletId: "varthur", carId: "carnival", carName: "Kia Carnival Limousine+", journey: "dc", customerType: "Car Delivery", consultant: "Suresh", stars: 4, action: "copy_and_post", highlights: ["Insurance Guidance & Documentation", "Accessories Selection & Installation"], review: "Brought home our Kia Carnival Limousine+ from Epitome Kia - Varthur Showroom thanks to Suresh." },
    { daysAgo: 3, outletId: "whitefield-service", carId: "sonet", carName: "Kia Sonet", journey: "vhc", customerType: "Vehicle Health Check", consultant: "Ramesh", stars: 5, action: "copy_and_post", highlights: ["Preventive Maintenance Guidance", "Overall Service Experience"], review: "Completed a quick pre-highway Vehicle Health Check at Epitome Kia - Whitefield Service Centre with Ramesh." },
    { daysAgo: 5, outletId: "kolar", carId: "carens", carName: "Kia Carens", journey: "wt", customerType: "Walk-Through", consultant: "Manjunath", stars: 3, action: "callback_requested", highlights: ["Showroom Ambience & Comfort"], review: "Visited Epitome Kia - Kolar Showroom regarding the Kia Carens. Waiting time for pricing details could be faster." },
    { daysAgo: 10, outletId: "yelahanka-service", carId: "new-seltos", carName: "Kia New Seltos", journey: "ps", customerType: "Periodic Service", consultant: "Praveen", stars: 5, action: "copy_and_post", highlights: ["Service Centre Ambience & Comfort", "Vehicle Handover & Service Explanation"], review: "Smooth scheduled maintenance for our New Seltos at Epitome Kia - Yelahanka Service Centre." }
  ];

  const existing = state.records.filter((r) => !r.isDemo);
  const generated = demoSeed.map((d, idx) => {
    const dt = addDays(now, -d.daysAgo);
    dt.setHours(11 + (idx % 7), 15 + (idx * 7) % 40, 0, 0);
    return {
      id: `demo_${idx + 1}_${dt.getTime()}`,
      timestampISO: dt.toISOString(),
      dateKey: formatDateKey(dt),
      outletId: d.outletId,
      outletName: OUTLET_NAMES[d.outletId],
      customerTypeId: d.journey,
      customerType: d.customerType,
      carId: d.carId,
      carName: d.carName,
      highlights: d.highlights,
      consultantName: d.consultant,
      stars: d.stars,
      generatedReview: d.review,
      wasEdited: false,
      action: d.action,
      callbackPhone: "",
      syncedToSheets: false,
      isDemo: true
    };
  });

  const combined = [...existing, ...generated];
  saveRecordsToStorage(combined);
  syncConsultantMemoryFromRecords(combined);
  applyPreset("month");
  showToast(`Loaded ${generated.length} sample Sales & Service reviews`);
}

function syncConsultantMemoryFromRecords(records) {
  try {
    const store = {};
    records.forEach((r) => {
      const bId = mapOutletId(r);
      const nameRaw = (r.consultantName || "").trim();
      if (!bId || !OUTLET_NAMES[bId] || nameRaw.length < 2) return;
      const key = nameRaw.toLowerCase();
      if (!store[bId]) store[bId] = {};
      if (!store[bId][key]) {
        store[bId][key] = { name: nameRaw, count: 0, lastMentioned: Date.now() };
      }
      store[bId][key].count += 1;
    });
    window.localStorage.setItem(CONSULTANT_MEMORY_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage issues
  }
}

async function syncPendingToSheets() {
  const url = getWebhookUrl();
  if (!url) {
    showToast("Paste your Google Apps Script Web App URL first");
    el.sheetsModal.hidden = false;
    return;
  }
  const pending = state.records.filter((r) => !r.syncedToSheets);
  if (pending.length === 0) {
    showToast("All rows are already marked synced");
    return;
  }
  try {
    await fetch(url, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({ records: pending })
    });
    const updated = state.records.map((r) => ({ ...r, syncedToSheets: true }));
    saveRecordsToStorage(updated);
    renderAll();
    showToast(`Pushed ${pending.length} review(s) to Google Sheets`);
  } catch {
    showToast("Unable to reach Google Sheets URL");
  }
}

async function pullFromSheets(opts = {}) {
  const silent = Boolean(opts.silent);
  const url = getWebhookUrl();
  if (!url) {
    if (!silent) showToast("Paste your Google Apps Script Web App URL first");
    return;
  }
  state.lastPullStatus = "syncing";
  updateSyncStatusBadge();
  try {
    const res = await fetch(url);
    const data = await res.json();
    if (!data.ok || !Array.isArray(data.records)) throw new Error("Invalid response");

    const actionPriority = { drafted: 1, copy_only: 2, callback_requested: 2, copy_and_post: 3 };
    const map = new Map();
    data.records.forEach((r) => {
      if (!r.id) return;
      const normalizedDateKey = getRecordDateKey(r) || r.dateKey || "";
      const prev = map.get(r.id);
      const nextScore = actionPriority[r.action] || 1;
      const prevScore = prev ? (actionPriority[prev.action] || 1) : 0;
      const mergedAction = nextScore >= prevScore ? r.action : prev.action;
      map.set(r.id, {
        ...(prev || {}),
        ...r,
        action: mergedAction,
        dateKey: normalizedDateKey,
        syncedToSheets: true
      });
    });
    state.records.forEach((r) => {
      if (r.id && !r.syncedToSheets && !map.has(r.id)) map.set(r.id, r);
    });
    const merged = Array.from(map.values());
    state.lastPullStatus = "ok";
    saveRecordsToStorage(merged);
    syncConsultantMemoryFromRecords(merged);
    renderAll();
    if (!silent) showToast(`Synced ${data.records.length} row(s) from Google Sheet`);
  } catch {
    state.lastPullStatus = "error";
    updateSyncStatusBadge();
    if (!silent) showToast("Could not pull from Google Sheet (check Web App permissions)");
  }
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// Event Listeners
document.querySelectorAll("[data-preset]").forEach((btn) => {
  btn.addEventListener("click", () => applyPreset(btn.dataset.preset));
});

document.querySelectorAll("[data-gran]").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.granularity = btn.dataset.gran;
    syncActiveButtons();
    renderTrendChart(getFilteredRecords());
  });
});

[el.filterFrom, el.filterTo].forEach((input) => {
  input.addEventListener("change", () => {
    state.preset = "custom";
    state.from = el.filterFrom.value;
    state.to = el.filterTo.value;
    syncActiveButtons();
    renderAll();
  });
});

el.filterOutlet.addEventListener("change", () => {
  state.outlet = el.filterOutlet.value;
  renderAll();
});

el.filterJourney.addEventListener("change", () => {
  state.journey = el.filterJourney.value;
  renderAll();
});

el.filterSearch.addEventListener("input", () => {
  state.search = el.filterSearch.value;
  renderAll();
});

document.getElementById("export-xlsx-btn").addEventListener("click", () => {
  const rows = getFilteredRecords();
  if (rows.length === 0) {
    showToast("No rows in current filter to export");
    return;
  }
  const sheets = buildExportSheets(rows);
  window.EpitomeExporter.downloadXlsx(`Epitome_Kia_Reviews_${formatDateKey(new Date())}.xlsx`, sheets);
  showToast(`Exported Excel workbook (${rows.length} reviews)`);
});

document.getElementById("export-csv-btn").addEventListener("click", () => {
  const rows = getFilteredRecords();
  if (rows.length === 0) {
    showToast("No rows in current filter to export");
    return;
  }
  const reviewSheet = buildExportSheets(rows)[0].rows;
  window.EpitomeExporter.downloadCsv(`Epitome_Kia_Reviews_${formatDateKey(new Date())}.csv`, reviewSheet);
  showToast(`Exported CSV (${rows.length} reviews)`);
});

document.getElementById("load-demo-btn").addEventListener("click", loadDemoData);
document.getElementById("load-demo-secondary-btn").addEventListener("click", loadDemoData);

document.getElementById("clear-data-btn").addEventListener("click", () => {
  saveRecordsToStorage([]);
  try {
    window.localStorage.removeItem(CONSULTANT_MEMORY_KEY);
  } catch {}
  renderAll();
  showToast("Cleared local analytics & consultant temp memory");
});

document.getElementById("open-sheets-modal-btn").addEventListener("click", () => {
  el.webhookUrlInput.value = getWebhookUrl();
  el.sheetsModal.hidden = false;
});

document.getElementById("close-sheets-modal").addEventListener("click", () => {
  el.sheetsModal.hidden = true;
});

el.sheetsModal.addEventListener("click", (e) => {
  if (e.target === el.sheetsModal) el.sheetsModal.hidden = true;
});

document.getElementById("save-webhook-btn").addEventListener("click", () => {
  const val = el.webhookUrlInput.value.trim();
  try {
    if (val) window.localStorage.setItem(GSHEETS_WEBHOOK_KEY, val);
    else window.localStorage.removeItem(GSHEETS_WEBHOOK_KEY);
  } catch {}
  updateSyncStatusBadge();
  showToast(val ? "Google Sheets Web App URL saved" : "Google Sheets URL cleared");
  if (val) pullFromSheets({ silent: true });
});

document.getElementById("sync-now-btn").addEventListener("click", syncPendingToSheets);
document.getElementById("pull-sheets-btn").addEventListener("click", () => pullFromSheets());

document.getElementById("copy-gs-btn").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(APPS_SCRIPT_CODE);
    showToast("Copied Google Apps Script code!");
  } catch {
    showToast("Open dashboard/google-apps-script.gs to copy");
  }
});

// Initialize
loadRecordsFromStorage();
applyPreset("today");
if (getWebhookUrl()) {
  pullFromSheets({ silent: true });
}

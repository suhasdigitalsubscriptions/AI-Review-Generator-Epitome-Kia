// Multi-outlet configuration shared across all 5 dedicated outlet index.html pages

const ASSET_BASE = document.documentElement.dataset.assetBase || ".";
const FIXED_BRANCH = document.documentElement.dataset.branch || null;

const BRANCHES = {
  whitefield: {
    id: "whitefield",
    outletKind: "sales",
    shortName: "Whitefield",
    fullName: "Epitome Kia Showroom",
    location: "Hoodi, Whitefield",
    displayLabel: "Epitome Kia - Whitefield Showroom",
    folderPath: "whitefield/index.html",
    googleUrl: "https://g.page/r/CbqyLezxFvTnEAE/review"
  },
  yelahanka: {
    id: "yelahanka",
    outletKind: "sales",
    shortName: "Yelahanka",
    fullName: "Epitome Kia Showroom",
    location: "Yelahanka, Airport Rd",
    displayLabel: "Epitome Kia - Yelahanka Showroom",
    folderPath: "yelahanka/index.html",
    googleUrl: "https://g.page/r/CdwykWTyxFtHEAE/review"
  },
  kolar: {
    id: "kolar",
    outletKind: "sales",
    shortName: "Kolar",
    fullName: "Epitome Kia Showroom",
    location: "Kolar, Karnataka",
    displayLabel: "Epitome Kia - Kolar Showroom",
    folderPath: "kolar/index.html",
    googleUrl: "https://g.page/r/CfKgHsBhUWOkEAE/review"
  },
  avalahalli: {
    id: "avalahalli",
    outletKind: "sales",
    shortName: "Avalahalli",
    fullName: "Epitome Kia Showroom",
    location: "Avalahalli, Bengaluru",
    displayLabel: "Epitome Kia - Avalahalli Showroom",
    folderPath: "avalahalli/index.html",
    googleUrl: "https://g.page/r/CRHs-ffcipIZEAE/review"
  },
  varthur: {
    id: "varthur",
    outletKind: "sales",
    shortName: "Varthur",
    fullName: "Epitome Kia Showroom",
    location: "Varthur, Bengaluru",
    displayLabel: "Epitome Kia - Varthur Showroom",
    folderPath: "varthur/index.html",
    googleUrl: "https://g.page/r/CcVMIaB4ukHHEAE/review"
  },
  "whitefield-service": {
    id: "whitefield-service",
    outletKind: "service",
    shortName: "Whitefield Service",
    fullName: "Epitome Kia Service Centre",
    location: "Doddanakundi, Whitefield",
    displayLabel: "Epitome Kia - Whitefield Service Centre",
    folderPath: "whitefield-service/index.html",
    googleUrl: "https://g.page/r/CWcAS99DFbQmEAE/review"
  },
  "yelahanka-service": {
    id: "yelahanka-service",
    outletKind: "service",
    shortName: "Yelahanka Service",
    fullName: "Epitome Kia Service Centre",
    location: "New Airport Rd, Yelahanka",
    displayLabel: "Epitome Kia - Yelahanka Service Centre",
    folderPath: "yelahanka-service/index.html",
    googleUrl: "https://g.page/r/CXumUxInEyR0EAE/review"
  },
  "kolar-service": {
    id: "kolar-service",
    outletKind: "service",
    shortName: "Kolar Service",
    fullName: "Epitome Kia Service Centre",
    location: "NH-75, Kolar",
    displayLabel: "Epitome Kia - Kolar Service Centre",
    folderPath: "kolar-service/index.html",
    googleUrl: "https://g.page/r/CfLCe1_BhLEfEAE/review"
  },
  "avalahalli-service": {
    id: "avalahalli-service",
    outletKind: "service",
    shortName: "Avalahalli Service",
    fullName: "Epitome Kia Service Centre",
    location: "Old Madras Rd, Avalahalli",
    displayLabel: "Epitome Kia - Avalahalli Service Centre",
    folderPath: "avalahalli-service/index.html",
    googleUrl: "https://g.page/r/CaeKAShQw0GuEAE/review"
  },
  "varthur-service": {
    id: "varthur-service",
    outletKind: "service",
    shortName: "Varthur Service",
    fullName: "Epitome Kia Service Centre",
    location: "Varthur – Sarjapur Rd",
    displayLabel: "Epitome Kia - Varthur Service Centre",
    folderPath: "varthur-service/index.html",
    googleUrl: "https://g.page/r/CbvY1H0feF1EEAE/review"
  },
  "yelahanka-new-town-service": {
    id: "yelahanka-new-town-service",
    outletKind: "service",
    shortName: "Yelahanka New Town Service",
    fullName: "Epitome Kia Service Centre",
    location: "Industrial Estate, Yelahanka New Town",
    displayLabel: "Epitome Kia - Yelahanka New Town Service Centre",
    folderPath: "yelahanka-new-town-service/index.html",
    googleUrl: "https://g.page/r/CaL1KDNDCzdYEAE/review"
  }
};

// Temp Memory Stores
const CONSULTANT_MEMORY_KEY = "epitome_kia_consultant_memory_v1";
const ANALYTICS_RECORDS_KEY = "epitome_kia_analytics_records_v1";
const RECENT_REVIEWS_KEY = "epitome_kia_recent_reviews_v1";
const GSHEETS_WEBHOOK_KEY = "epitome_kia_gsheets_webhook_v1";
// Paste your deployed Google Apps Script Web App (/exec) URL below and redeploy
// so all customer mobile scans sync automatically across devices to Google Sheets & Dashboard.
const DEFAULT_GSHEETS_WEBHOOK_URL = "";
const REPEAT_MENTION_THRESHOLD = 2;
const RECENT_REVIEW_LIMIT = 50;
let volatileConsultantMemory = {};
let volatileAnalyticsRecords = [];
let volatileRecentReviews = [];

function getLocalDateKey(dateObj = new Date()) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function createSessionId() {
  return `rev_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function readAnalyticsRecords() {
  try {
    const raw = window.localStorage.getItem(ANALYTICS_RECORDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        volatileAnalyticsRecords = parsed;
        return parsed;
      }
    }
  } catch {
    // Fallback to volatile array
  }
  return volatileAnalyticsRecords;
}

function writeAnalyticsRecords(records) {
  volatileAnalyticsRecords = records;
  try {
    window.localStorage.setItem(ANALYTICS_RECORDS_KEY, JSON.stringify(records));
  } catch {
    // Keep volatile fallback intact
  }
}

function getActiveWebhookUrl() {
  try {
    const saved = (window.localStorage.getItem(GSHEETS_WEBHOOK_KEY) || "").trim();
    if (saved) return saved;
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_GSHEETS_WEBHOOK_URL.trim();
}

function pushRecordToGoogleSheet(record) {
  try {
    const webhookUrl = getActiveWebhookUrl();
    if (!webhookUrl) return false;
    const payload = JSON.stringify(record);
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const sent = navigator.sendBeacon(webhookUrl, new Blob([payload], { type: "text/plain" }));
      if (sent) return true;
    }
    fetch(webhookUrl, {
      method: "POST",
      mode: "no-cors",
      keepalive: true,
      headers: { "Content-Type": "text/plain" },
      body: payload
    }).catch(() => {});
    return true;
  } catch {
    return false;
  }
}

function upsertAnalyticsRecord(action = "drafted", syncToSheets = false) {
  if (!state.sessionId) state.sessionId = createSessionId();
  const branch = getBranch();
  const journey = getJourney();
  const normConsultant = normalizeConsultantName(state.consultantName);
  const pickedHighlights = journey.highlights
    .filter((h) => state.selectedHighlights.includes(h.id))
    .map((h) => h.label);
  const now = new Date();
  const records = readAnalyticsRecords();
  const existingIdx = records.findIndex((r) => r && r.id === state.sessionId);

  const actionPriority = { drafted: 1, copy_only: 2, callback_requested: 2, copy_and_post: 3 };
  const prevAction = existingIdx >= 0 ? records[existingIdx].action : "drafted";
  const finalAction =
    (actionPriority[action] || 1) >= (actionPriority[prevAction] || 1) ? action : prevAction;

  const record = {
    id: state.sessionId,
    timestampISO: existingIdx >= 0 ? records[existingIdx].timestampISO : now.toISOString(),
    updatedISO: now.toISOString(),
    dateKey: existingIdx >= 0 ? records[existingIdx].dateKey : getLocalDateKey(now),
    outletId: branch.id,
    outletName: branch.displayLabel,
    customerTypeId: journey.id,
    customerType: journey.shortLabel,
    carId: state.vehicleId || "other",
    carName: getVehicleDisplayName(),
    highlights: pickedHighlights,
    consultantName: normConsultant ? normConsultant.name : "",
    stars: state.rating || 5,
    generatedReview: state.draftText || "",
    wasEdited: Boolean(state.isManuallyEdited),
    action: finalAction,
    callbackPhone: state.callbackPhone || (existingIdx >= 0 ? records[existingIdx].callbackPhone || "" : ""),
    syncedToSheets: existingIdx >= 0 ? Boolean(records[existingIdx].syncedToSheets) : false,
    isDemo: false
  };

  if (syncToSheets) {
    const dispatched = pushRecordToGoogleSheet(record);
    if (dispatched) record.syncedToSheets = true;
  }

  if (existingIdx >= 0) {
    records[existingIdx] = record;
  } else {
    records.unshift(record);
  }
  writeAnalyticsRecords(records);
}

function readConsultantStore() {
  try {
    const raw = window.localStorage.getItem(CONSULTANT_MEMORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        volatileConsultantMemory = parsed;
        return parsed;
      }
    }
  } catch {
    // Fallback to in-memory store when storage is unavailable
  }
  return volatileConsultantMemory;
}

function writeConsultantStore(store) {
  volatileConsultantMemory = store;
  try {
    window.localStorage.setItem(CONSULTANT_MEMORY_KEY, JSON.stringify(store));
  } catch {
    // Keep volatile fallback intact
  }
}

function normalizeConsultantName(raw) {
  const cleaned = String(raw || "").trim().replace(/\s+/g, " ");
  if (cleaned.length < 2 || !/[a-zA-Z]/.test(cleaned)) return null;
  const display = cleaned
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
  return { key: cleaned.toLowerCase(), name: display };
}

function recordConsultantMention(branchId, rawName) {
  const norm = normalizeConsultantName(rawName);
  if (!norm || !BRANCHES[branchId]) return;
  const store = readConsultantStore();
  if (!store[branchId] || typeof store[branchId] !== "object") {
    store[branchId] = {};
  }
  const existing = store[branchId][norm.key];
  store[branchId][norm.key] = {
    name: existing ? existing.name : norm.name,
    count: (existing ? existing.count : 0) + 1,
    lastMentioned: Date.now()
  };
  writeConsultantStore(store);
}

function getRepeatedConsultants(branchId) {
  const store = readConsultantStore();
  const outletMap = store[branchId];
  if (!outletMap || typeof outletMap !== "object") return [];
  return Object.values(outletMap)
    .filter((item) => item && item.count >= REPEAT_MENTION_THRESHOLD)
    .sort((a, b) => b.count - a.count || b.lastMentioned - a.lastMentioned)
    .slice(0, 6);
}

const VEHICLES = [
  { id: "new-seltos", name: "Kia New Seltos", shortName: "New Seltos", category: "ice", badge: "New", image: "assets/cars/new-seltos.png" },
  { id: "sorento", name: "Kia Sorento HEV", shortName: "Sorento HEV", category: "ev", badge: "Hybrid", image: "assets/cars/sorento.png" },
  { id: "syros", name: "Kia Syros", shortName: "Syros", category: "ice", image: "assets/cars/syros.png" },
  { id: "sonet", name: "Kia Sonet", shortName: "Sonet", category: "ice", image: "assets/cars/sonet.png" },
  { id: "syros-ev", name: "Kia Syros EV", shortName: "Syros EV", category: "ev", badge: "EV", image: "assets/cars/syros-ev.png" },
  { id: "carens-clavis", name: "Kia Carens Clavis", shortName: "Carens Clavis", category: "ice", image: "assets/cars/carens-clavis.png" },
  { id: "carens", name: "Kia Carens", shortName: "Carens", category: "ice", image: "assets/cars/carens.png" },
  { id: "carens-clavis-ev", name: "Kia Clavis EV", shortName: "Clavis EV", category: "ev", badge: "EV", image: "assets/cars/carens-clavis-ev.png" },
  { id: "ev6", name: "Kia EV6", shortName: "EV6", category: "ev", badge: "EV", image: "assets/cars/ev6.png" },
  { id: "carnival", name: "Kia Carnival Limousine+", shortName: "Carnival", category: "ice", image: "assets/cars/carnival.png" },
  { id: "ev9", name: "Kia EV9", shortName: "EV9", category: "ev", badge: "EV", image: "assets/cars/ev9.png" }
];

const SERVICE_SVGS = {
  wrench: `<svg class="design-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
  repair: `<svg class="design-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  bodyshop: `<svg class="design-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m19 11-8-8-8.6 8.6a2 2 0 0 0 0 2.8l5.2 5.2c.8.8 2 .8 2.8 0L19 11Z"/><path d="m5 2 5 5"/><path d="M2 13h15"/><path d="M22 20a2 2 0 1 1-4 0c0-1.6 1.7-2.4 2-4 .3 1.6 2 2.4 2 4Z"/></svg>`,
  warranty: `<svg class="design-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,
  healthcheck: `<svg class="design-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>`,
  workmanship: `<svg class="design-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
  diagnosis: `<svg class="design-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M11 8v6"/><path d="M8 11h6"/></svg>`,
  performance: `<svg class="design-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>`,
  restoration: `<svg class="design-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.8h6.1l-4.9 3.6 1.9 5.8-5-3.6-5 3.6 1.9-5.8-4.9-3.6h6.1z"/></svg>`,
  report: `<svg class="design-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`
};

const JOURNEYS = {
  wt: {
    id: "wt",
    outletKind: "sales",
    label: "Walk-Through Customer",
    shortLabel: "Walk-Through",
    desc: "Explored models & pricing at the showroom",
    iconPath: "assets/icons/walk.png",
    step2Title: "Which Kia model are you exploring?",
    step2Subtitle: "Select the vehicle you checked out during your visit.",
    otherLabel: "Still Exploring",
    otherSub: "Haven't narrowed down yet",
    step3Title: (car) => `What stood out about the ${car} & showroom visit?`,
    step3Subtitle: "Select all highlights that apply.",
    highlights: [
      { id: "ambience", label: "Showroom Ambience & Comfort", iconPath: "assets/icons/ambience.png", phrases: ["a calm, welcoming, and spacious showroom environment", "the spotless and comfortable showroom lounge", "an inviting, well-maintained showroom ambience"] },
      { id: "welcome", label: "Personalized Welcome & Hospitality", iconPath: "assets/icons/welcome.png", phrases: ["warm hospitality from the moment we walked in", "a genuinely friendly reception right at the entrance", "attentive hospitality that made us feel valued"] },
      { id: "display", label: "Vehicle Display & Presentation", iconFn: (carId) => `assets/icons/front/${carId && carId !== "other" ? carId : "new-seltos"}.png`, phrases: ["how cleanly the display cars were presented", "the crisp presentation of every display vehicle", "the neat, well-lit showroom vehicle lineup"] },
      { id: "demo", label: "Showroom Tour & Product Demo", iconPath: "assets/icons/demo.png", phrases: ["the thorough walkthrough of features and trims", "an insightful tour covering safety and cabin tech", "a clear, hands-on demonstration of key features"] },
      { id: "service", label: "Customer Service & Responsiveness", iconPath: "assets/icons/service.png", phrases: ["attentive and responsive customer service", "prompt follow-up and helpful customer care", "courteous support with every question answered"] },
      { id: "wait", label: "Waiting Time & Prompt Assistance", iconPath: "assets/icons/wait.png", phrases: ["quick assistance without unnecessary waiting", "zero waiting time before an advisor greeted us", "fast, well-coordinated showroom assistance"] },
      { id: "consultant", label: "Sales Consultant Expertise & Guidance", iconPath: "assets/icons/consultant.png", phrases: ["clear, knowledgeable guidance from the sales team", "well-informed advice without any sales pressure", "patient, expert answers comparing variants"] },
      { id: "pricing", label: "Clear Pricing & Current Offer Details", iconPath: "assets/icons/pricing.png", phrases: ["transparent pricing and clearly explained offers", "upfront on-road pricing and current offer breakdowns", "honest clarity on pricing, schemes, and availability"] }
    ]
  },
  td: {
    id: "td",
    outletKind: "sales",
    label: "Test Drive Customer",
    shortLabel: "Test Drive",
    desc: "Took a test drive to experience performance",
    iconPath: "assets/icons/wheel.png",
    step2Title: "Which Kia model did you test drive?",
    step2Subtitle: "Select the vehicle you drove today.",
    step3Title: (car) => `What did you appreciate about your ${car} test drive?`,
    step3Subtitle: "Select all highlights that apply.",
    highlights: [
      { id: "ambience", label: "Showroom Ambience & Comfort", iconPath: "assets/icons/ambience.png", phrases: ["a comfortable and well-organized showroom lounge", "the pleasant, relaxing waiting area before our drive", "an upscale, welcoming showroom environment"] },
      { id: "welcome", label: "Personalized Welcome & Hospitality", iconPath: "assets/icons/welcome.png", phrases: ["the courteous welcome when we arrived", "warm hospitality from check-in to key handover", "a prompt and friendly reception by the staff"] },
      { id: "display", label: "Vehicle Display & Presentation", iconFn: (carId) => `assets/icons/front/${carId && carId !== "other" ? carId : "new-seltos"}.png`, phrases: ["the well-presented display lineup", "how clearly the variant highlights were showcased", "the clean, sharp display vehicle presentation"] },
      { id: "demo", label: "Showroom Tour & Product Demo", iconPath: "assets/icons/demo.png", phrases: ["the helpful feature briefing before the drive", "a thorough cockpit and tech walkthrough before starting", "clear explanations of driving modes and safety tech"] },
      { id: "service", label: "Customer Service & Responsiveness", iconPath: "assets/icons/service.png", phrases: ["responsive support throughout the visit", "smooth coordination from scheduling to feedback", "attentive customer care at every step"] },
      { id: "consultant", label: "Sales Consultant Expertise & Guidance", iconPath: "assets/icons/consultant.png", phrases: ["knowledgeable guidance during the drive", "practical insights on ride comfort and mileage", "patient, expert answers throughout the test drive"] },
      { id: "drive", label: "Test Drive Process & Car Performance", iconFn: (carId) => `assets/icons/td/${carId && carId !== "other" ? carId : "new-seltos"}.png`, phrases: ["a smooth, hassle-free test drive and impressive road manners", "effortless handling, refined pickup, and a well-planned route", "responsive performance and a quick, seamless drive booking"] },
      { id: "condition", label: "Exterior & Interior Cleanliness", iconPath: "assets/icons/condition.png", phrases: ["the spotless, well-maintained test drive vehicle", "how clean and fresh the demo car felt inside and out", "a mint-condition test drive car ready right on time"] }
    ]
  },
  dc: {
    id: "dc",
    outletKind: "sales",
    label: "Delivery Customer",
    shortLabel: "Car Delivery",
    desc: "Picked up your brand-new Kia today",
    iconPath: "assets/icons/keys.png",
    step2Title: "Which Kia model did you take delivery of?",
    step2Subtitle: "Congratulations on your new Kia! Select your model.",
    step3Title: (car) => `How was your ${car} delivery experience?`,
    step3Subtitle: "Select all highlights that stood out.",
    highlights: [
      { id: "ambience", label: "Showroom Ambience & Comfort", iconPath: "assets/icons/ambience.png", phrases: ["a celebratory, welcoming showroom atmosphere", "the thoughtfully decorated delivery bay and lounge", "a festive, comfortable showroom ambience for our family"] },
      { id: "welcome", label: "Personalized Welcome & Hospitality", iconPath: "assets/icons/welcome.png", phrases: ["thoughtful hospitality for our family", "warm greetings that made the occasion feel extra special", "personal care and attention from the entire team"] },
      { id: "consultant", label: "Sales Consultant Expertise & Guidance", iconPath: "assets/icons/consultant.png", phrases: ["dedicated support from booking through delivery", "proactive updates and steady guidance throughout", "clear, dependable help at every milestone"] },
      { id: "loan", label: "Loan Assistance & Approval Process", iconPath: "assets/icons/loan.png", phrases: ["smooth and timely loan approval assistance", "fast, transparent financing coordination", "hassle-free loan paperwork and quick disbursal"] },
      { id: "insurance", label: "Insurance Guidance & Documentation", iconPath: "assets/icons/insurance.png", phrases: ["clear insurance guidance and quick paperwork", "effortless policy selection and zero documentation delays", "transparent, well-explained insurance options"] },
      { id: "allocation", label: "Vehicle Allocation & Timely Availability", iconPath: "assets/icons/allocation.png", phrases: ["on-time vehicle allocation and proactive updates", "delivering the exact variant right on the promised date", "accurate timelines and smooth stock allocation"] },
      { id: "accessories", label: "Accessories Selection & Installation", iconPath: "assets/icons/accessories.png", phrases: ["neat accessories guidance and installation", "genuine accessory recommendations fitted cleanly before handover", "well-finished accessory fitment ready ahead of pickup"] },
      { id: "handover", label: "Vehicle Delivery & Handover Experience", iconPath: "assets/icons/handover.png", phrases: ["a flawless, special handover ceremony", "an unforgettable unveiling and detailed feature demo at delivery", "a punctual, joyful key handover with zero rush"] }
    ]
  },
  ps: {
    id: "ps",
    outletKind: "service",
    label: "Periodic Service Customer",
    shortLabel: "Periodic Service",
    desc: "Scheduled maintenance, oil change & service bay visit",
    svgIconKey: "wrench",
    step2Title: "Which Kia model came in for Periodic Service?",
    step2Subtitle: "Select your Kia vehicle serviced today.",
    step3Title: (car) => `What stood out about your ${car} periodic service?`,
    step3Subtitle: "Select all highlights that apply.",
    highlights: [
      { id: "svc_ambience", label: "Service Centre Ambience & Comfort", iconPath: "assets/icons/ambience.png", phrases: ["a clean, well-organized service lounge and waiting area", "the comfortable, spotless service centre ambience", "a calm, orderly customer lounge while service was underway"] },
      { id: "warm_welcome", label: "Warm Welcome & Hospitality", iconPath: "assets/icons/welcome.png", phrases: ["a warm welcome right at drop-off", "friendly hospitality from check-in through billing", "courteous reception that made drop-off quick and welcoming"] },
      { id: "advisor_guidance", label: "Service Advisor Expertise & Guidance", iconPath: "assets/icons/consultant.png", phrases: ["clear, helpful explanations from the service advisor", "knowledgeable maintenance recommendations with zero pressure", "patient advisor guidance walking through the job card"] },
      { id: "transparent_pricing", label: "Transparent Pricing & Cost Estimation", iconPath: "assets/icons/pricing.png", phrases: ["an upfront, transparent cost estimate matching the final bill", "clear billing with no hidden charges or surprises", "honest job-card pricing explained before any work began"] },
      { id: "service_quality", label: "Service Quality & Workmanship", svgIconKey: "workmanship", phrases: ["thorough service workmanship and attentive care", "noticeably smooth driving quality after the service", "careful technician workmanship across every checklist item"] },
      { id: "timely_service", label: "Timely Service Completion", iconPath: "assets/icons/wait.png", phrases: ["prompt, on-time service completion as promised", "delivering the car back right within the committed slot", "fast turnaround without unnecessary waiting"] },
      { id: "washing_cleanliness", label: "Vehicle Washing & Cleanliness", iconPath: "assets/icons/condition.png", phrases: ["a thorough wash and spotless interior cleaning at pickup", "getting the car back shining inside and out", "the crisp exterior wash and neat cabin vacuuming"] },
      { id: "handover_explanation", label: "Vehicle Handover & Service Explanation", iconPath: "assets/icons/handover.png", phrases: ["a clear explanation of replaced parts and completed checks", "a smooth key handover reviewing all maintenance work done", "helpful post-service briefing before driving out"] }
    ]
  },
  gr: {
    id: "gr",
    outletKind: "service",
    label: "General Repair Customer",
    shortLabel: "General Repair",
    desc: "Running repairs, AC, electrical or mechanical fixes",
    svgIconKey: "repair",
    step2Title: "Which Kia model visited for General Repair?",
    step2Subtitle: "Select your Kia vehicle repaired today.",
    step3Title: (car) => `What stood out about your ${car} repair experience?`,
    step3Subtitle: "Select all highlights that apply.",
    highlights: [
      { id: "svc_ambience", label: "Service Centre Ambience & Comfort", iconPath: "assets/icons/ambience.png", phrases: ["the comfortable waiting lounge and tidy workshop bay", "a well-maintained service centre ambience", "an organized, welcoming customer reception area"] },
      { id: "customer_care", label: "Customer Care & Hospitality", iconPath: "assets/icons/welcome.png", phrases: ["attentive customer care and courteous updates", "warm hospitality and proactive communication throughout", "helpful staff who checked on our comfort regularly"] },
      { id: "advisor_guidance", label: "Service Advisor Expertise & Guidance", iconPath: "assets/icons/consultant.png", phrases: ["knowledgeable advice from the service advisor", "clear explanations of the issue and repair plan", "dependable guidance from check-in to delivery"] },
      { id: "accurate_diagnosis", label: "Accurate Vehicle Diagnosis", svgIconKey: "diagnosis", phrases: ["spot-on diagnosis pinpointing the exact fault quickly", "accurate troubleshooting without trial-and-error guesswork", "clear fault detection on the very first inspection"] },
      { id: "repair_quality", label: "Repair Quality & Workmanship", svgIconKey: "workmanship", phrases: ["solid mechanical workmanship that fixed the issue cleanly", "thorough repair quality done right the first time", "skilled technician work restoring complete reliability"] },
      { id: "transparent_cost", label: "Transparent Repair Cost", iconPath: "assets/icons/pricing.png", phrases: ["transparent repair costing explained before work started", "fair, itemized billing matching the approved estimate", "clear parts and labour breakdown with zero surprises"] },
      { id: "timely_repair", label: "Timely Repair Completion", iconPath: "assets/icons/wait.png", phrases: ["timely repair turnaround right on the promised schedule", "fast parts coordination and punctual vehicle readiness", "minimizing downtime with efficient repair completion"] },
      { id: "after_performance", label: "Vehicle Performance After Repair", svgIconKey: "performance", phrases: ["smooth, rattle-free vehicle performance right after pickup", "how responsive and refined the car drove back home", "complete peace of mind with performance back to factory feel"] }
    ]
  },
  bs: {
    id: "bs",
    outletKind: "service",
    label: "Bodyshop Customer",
    shortLabel: "Bodyshop",
    desc: "Denting, painting, insurance claim & restoration",
    svgIconKey: "bodyshop",
    step2Title: "Which Kia model visited our Bodyshop?",
    step2Subtitle: "Select your Kia vehicle restored at Bodyshop.",
    step3Title: (car) => `How was your ${car} Bodyshop experience?`,
    step3Subtitle: "Select all highlights that apply.",
    highlights: [
      { id: "customer_care", label: "Customer Care & Hospitality", iconPath: "assets/icons/welcome.png", phrases: ["supportive hospitality and reassuring customer care", "thoughtful follow-ups from vehicle drop-off to handover", "courteous, stress-free care during bodyshop repairs"] },
      { id: "bodyshop_advisor", label: "Bodyshop Advisor Expertise", iconPath: "assets/icons/consultant.png", phrases: ["expert handling by the bodyshop advisor", "clear damage assessment and step-by-step updates", "patient guidance through panel repair options"] },
      { id: "insurance_claim", label: "Insurance Claim Assistance", iconPath: "assets/icons/insurance.png", phrases: ["hassle-free cashless insurance claim coordination", "smooth surveyor follow-up and zero paperwork headaches", "fast claim approval handled end-to-end by the team"] },
      { id: "transparent_est", label: "Transparent Repair Estimation", iconPath: "assets/icons/pricing.png", phrases: ["a clear, accurate bodyshop estimate upfront", "transparent billing detailing covered and customer shares", "no surprise add-ons beyond the approved estimate"] },
      { id: "dent_paint", label: "Denting & Painting Quality", svgIconKey: "bodyshop", phrases: ["flawless dent removal and seamless colour-matched paint finish", "factory-grade paint gloss with zero panel mismatch", "crisp bodyshop denting and dust-free paintbooth finish"] },
      { id: "genuine_parts", label: "Genuine Kia Parts Usage", iconPath: "assets/icons/accessories.png", phrases: ["use of 100% genuine Kia replacement panels and parts", "exact OEM fitment preserving safety and resale value", "original Kia spares fitted with factory tolerances"] },
      { id: "timely_repair", label: "Timely Repair Completion", iconPath: "assets/icons/wait.png", phrases: ["delivering the repaired vehicle right on the promised date", "quick bodyshop turnaround despite multiple panel work", "punctual completion with proactive timeline updates"] },
      { id: "restoration_finish", label: "Vehicle Restoration & Finishing", svgIconKey: "restoration", phrases: ["getting our Kia back looking brand-new again", "clean exterior buffing, alignment, and final detailing", "impressive overall restoration and showroom-fresh finishing"] }
    ]
  },
  wr: {
    id: "wr",
    outletKind: "service",
    label: "Warranty Customer",
    shortLabel: "Warranty",
    desc: "Factory warranty inspection & claim resolution",
    svgIconKey: "warranty",
    step2Title: "Which Kia model came in for Warranty support?",
    step2Subtitle: "Select your Kia vehicle covered under warranty.",
    step3Title: (car) => `How was your ${car} warranty support experience?`,
    step3Subtitle: "Select all highlights that apply.",
    highlights: [
      { id: "customer_care", label: "Customer Care & Hospitality", iconPath: "assets/icons/welcome.png", phrases: ["polite customer care and attentive reception", "respectful, reassuring service from arrival to exit", "helpful hospitality throughout the warranty process"] },
      { id: "advisor_expertise", label: "Service Advisor Expertise", iconPath: "assets/icons/consultant.png", phrases: ["clear support from a knowledgeable service advisor", "proactive advisor follow-through on approvals", "well-informed answers on every technical point"] },
      { id: "warranty_coverage", label: "Warranty Coverage Explanation", svgIconKey: "warranty", phrases: ["transparent explanation of Kia warranty coverage", "honest clarity on eligible warranty components and terms", "straightforward communication with zero ambiguity"] },
      { id: "warranty_claim", label: "Warranty Claim Assistance", iconPath: "assets/icons/allocation.png", phrases: ["smooth warranty claim filing and quick manufacturer approval", "zero hassle getting covered parts approved under warranty", "proactive claim coordination by the workshop team"] },
      { id: "problem_diagnosis", label: "Accurate Problem Diagnosis", svgIconKey: "diagnosis", phrases: ["thorough inspection verifying the root cause accurately", "precise diagnostic testing without repeated workshop visits", "fast, reliable identification of the covered issue"] },
      { id: "warranty_repair_quality", label: "Quality of Warranty Repair", svgIconKey: "workmanship", phrases: ["clean, genuine replacement work completed to factory spec", "high-standard warranty repair restoring smooth performance", "solid workmanship with brand-new genuine Kia parts"] },
      { id: "timely_resolution", label: "Timely Issue Resolution", iconPath: "assets/icons/wait.png", phrases: ["quick issue resolution without prolonged vehicle downtime", "fast parts sourcing and prompt delivery back to us", "timely closure of our warranty request as committed"] },
      { id: "handover_exp", label: "Vehicle Handover Experience", iconPath: "assets/icons/handover.png", phrases: ["a smooth, clean vehicle handover explaining resolved checks", "verified road test confirmation shared politely at pickup", "hassle-free handover leaving complete confidence"] }
    ]
  },
  vhc: {
    id: "vhc",
    outletKind: "service",
    label: "Vehicle Health Check Customer",
    shortLabel: "Vehicle Health Check",
    desc: "Multi-point health checkup & preventive diagnostics",
    svgIconKey: "healthcheck",
    step2Title: "Which Kia model came for Vehicle Health Check?",
    step2Subtitle: "Select your Kia vehicle inspected today.",
    step3Title: (car) => `What stood out in your ${car} Vehicle Health Check?`,
    step3Subtitle: "Select all highlights that apply.",
    highlights: [
      { id: "svc_ambience", label: "Service Centre Ambience & Comfort", iconPath: "assets/icons/ambience.png", phrases: ["a comfortable, clean customer lounge during inspection", "the orderly, welcoming service bay and reception", "a pleasant ambience making wait time effortless"] },
      { id: "warm_welcome", label: "Warm Welcome & Hospitality", iconPath: "assets/icons/welcome.png", phrases: ["a warm welcome and prompt check-in by the staff", "friendly hospitality right from entry to exit", "attentive courtesy making the quick checkup seamless"] },
      { id: "advisor_expertise", label: "Service Advisor Expertise", iconPath: "assets/icons/consultant.png", phrases: ["expert guidance from our service advisor", "helpful answers explaining seasonal and highway readiness", "patient advisor support without unnecessary upselling"] },
      { id: "detailed_inspection", label: "Detailed Vehicle Inspection", svgIconKey: "diagnosis", phrases: ["a thorough multi-point inspection of brakes, tyres, fluids & battery", "careful underbody and safety checks across every system", "detailed attention during the complete vehicle checkup"] },
      { id: "diagnostic_equipment", label: "Advanced Diagnostic Equipment", svgIconKey: "healthcheck", phrases: ["modern Kia diagnostic scanning and battery health testing", "accurate digital telemetry checks for complete peace of mind", "well-equipped bays spotting issues early with precision"] },
      { id: "health_report", label: "Vehicle Health Report Explanation", svgIconKey: "report", phrases: ["a clear walk-through of the Vehicle Health Report card", "easy-to-understand green/amber health status explanations", "transparent reporting showing exact component readings"] },
      { id: "preventive_care", label: "Preventive Maintenance Guidance", iconPath: "assets/icons/service.png", phrases: ["practical preventive tips keeping the car reliable on highways", "honest advice on what can wait vs what needs attention", "proactive maintenance guidance avoiding future breakdowns"] },
      { id: "overall_exp", label: "Overall Service Experience", svgIconKey: "restoration", phrases: ["a fast, reassuring, and smooth health checkup overall", "an effortless checkup experience inspiring complete trust", "great overall service leaving us ready for our next trip"] }
    ]
  }
};

function resolveAsset(relPath) {
  return `${ASSET_BASE}/${relPath}`;
}

function renderJourneyIconHtml(journey) {
  if (journey.svgIconKey && SERVICE_SVGS[journey.svgIconKey]) {
    return SERVICE_SVGS[journey.svgIconKey];
  }
  return `<img src="${resolveAsset(journey.iconPath)}" alt="" class="design-icon" />`;
}

function renderHighlightIconHtml(highlight) {
  if (highlight.svgIconKey && SERVICE_SVGS[highlight.svgIconKey]) {
    return SERVICE_SVGS[highlight.svgIconKey];
  }
  const rel = highlight.iconFn ? highlight.iconFn(state.vehicleId) : highlight.iconPath;
  return `<img src="${resolveAsset(rel)}" alt="" class="design-icon" />`;
}

// Application State
const state = {
  mode: FIXED_BRANCH ? "outlet" : "hub",
  sessionId: createSessionId(),
  step: 1,
  branchId: FIXED_BRANCH || "whitefield",
  journeyId: null,
  vehicleId: null,
  selectedHighlights: [],
  consultantName: "",
  lastRecordedConsultantKey: null,
  rating: 0,
  variantIndex: 0,
  draftText: "",
  isManuallyEdited: false,
  isGenerating: false,
  callbackSent: false,
  callbackPhone: ""
};

// DOM References
const el = {
  desktopResetBtn: document.getElementById("desktop-reset-btn"),
  desktopOutletBadge: document.getElementById("desktop-outlet-badge"),
  stepChrome: document.getElementById("step-chrome"),
  backBtn: document.getElementById("back-btn"),
  stepCounter: document.getElementById("step-counter"),
  progressFill: document.getElementById("progress-fill"),
  progressMarker: document.getElementById("progress-marker"),
  progressCarImg: document.getElementById("progress-car-img"),
  progressDot: document.getElementById("progress-dot"),
  progressSpeedLines: document.getElementById("progress-speed-lines"),
  progressFinish: document.getElementById("progress-finish"),
  main: document.getElementById("app-main"),
  footer: document.getElementById("app-footer"),
  toast: document.getElementById("toast"),
  modal: document.getElementById("google-modal"),
  modalRatingLabel: document.getElementById("modal-rating-label"),
  modalBranchName: document.getElementById("modal-branch-name"),
  modalReviewPreview: document.getElementById("modal-review-preview"),
  modalOpenGoogleBtn: document.getElementById("modal-open-google-btn"),
  modalCloseBtn: document.getElementById("modal-close-btn")
};

let toastTimer = null;
let driveTimer = null;

function showToast(msg) {
  el.toast.textContent = msg;
  el.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.toast.hidden = true;
  }, 2400);
}

function getVehicle() {
  if (!state.vehicleId || state.vehicleId === "other") return null;
  return VEHICLES.find((v) => v.id === state.vehicleId) || null;
}

function getVehicleDisplayName() {
  const v = getVehicle();
  return v ? v.name : "Kia";
}

function getJourney() {
  const branch = getBranch();
  const found = JOURNEYS[state.journeyId];
  if (found && found.outletKind === branch.outletKind) return found;
  return branch.outletKind === "service" ? JOURNEYS.ps : JOURNEYS.wt;
}

function getBranch() {
  return BRANCHES[state.branchId] || BRANCHES.whitefield;
}

function triggerCarDriveAnimation() {
  el.progressMarker.classList.remove("is-driving");
  if (el.progressSpeedLines) el.progressSpeedLines.hidden = false;
  void el.progressMarker.offsetWidth;
  el.progressMarker.classList.add("is-driving");
  clearTimeout(driveTimer);
  driveTimer = setTimeout(() => {
    el.progressMarker.classList.remove("is-driving");
    if (el.progressSpeedLines) el.progressSpeedLines.hidden = true;
  }, 560);
}

// Anti-Repetition Temp History & Unique Detailed Review Synthesizer (checks last 25-50 reviews)
const STOP_WORDS = new Set([
  "the", "and", "at", "for", "of", "a", "an", "with", "was", "to", "our", "we",
  "in", "had", "is", "it", "this", "that", "from", "on", "very", "by", "as",
  "kia", "epitome", "showroom", "car", "visit", "experience"
]);

function readRecentReviews() {
  try {
    const raw = window.localStorage.getItem(RECENT_REVIEWS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        volatileRecentReviews = parsed.slice(0, RECENT_REVIEW_LIMIT);
        return volatileRecentReviews;
      }
    }
  } catch {
    // Fallback to volatile array
  }
  return volatileRecentReviews;
}

function writeRecentReviews(list) {
  volatileRecentReviews = list.slice(0, RECENT_REVIEW_LIMIT);
  try {
    window.localStorage.setItem(RECENT_REVIEWS_KEY, JSON.stringify(volatileRecentReviews));
  } catch {
    // Keep volatile fallback intact
  }
}

function extractReviewFeatures(text) {
  const clean = String(text || "").trim();
  const sentences = clean.split(/(?<=[.!?])\s+/).filter(Boolean);
  const opener = (sentences[0] || clean).toLowerCase().replace(/[^a-z0-9\s]/g, "").trim();
  const closer = (sentences[sentences.length - 1] || clean).toLowerCase().replace(/[^a-z0-9\s]/g, "").trim();
  const words = clean.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
  const trigrams = [];
  for (let i = 0; i <= words.length - 3; i++) {
    trigrams.push(`${words[i]} ${words[i + 1]} ${words[i + 2]}`);
  }
  const contentWords = words.filter((w) => w.length > 2 && !STOP_WORDS.has(w));
  return {
    norm: words.join(" "),
    opener,
    closer,
    trigrams,
    contentWords
  };
}

function jaccardOverlap(arrA, arrB) {
  if (!arrA.length || !arrB.length) return 0;
  const setA = new Set(arrA);
  const setB = new Set(arrB);
  let inter = 0;
  setA.forEach((v) => {
    if (setB.has(v)) inter += 1;
  });
  const union = setA.size + setB.size - inter;
  return union ? inter / union : 0;
}

function trigramOverlap(triA, triB) {
  if (!triA.length || !triB.length) return 0;
  const setA = new Set(triA);
  const setB = new Set(triB);
  let inter = 0;
  setA.forEach((v) => {
    if (setB.has(v)) inter += 1;
  });
  return inter / Math.min(setA.size, setB.size);
}

function evaluateRepetition(candidateText, recentList) {
  const feat = extractReviewFeatures(candidateText);
  let penalty = 0;
  let repeated = false;

  recentList.forEach((entry, idx) => {
    const prev = entry.features || extractReviewFeatures(entry.text || "");
    if (feat.norm === prev.norm) {
      repeated = true;
      penalty += 10000;
      return;
    }
    if (idx < 15 && feat.opener === prev.opener) {
      repeated = true;
      penalty += 120;
    }
    if (idx < 15 && feat.closer === prev.closer) {
      repeated = true;
      penalty += 60;
    }
    const triSim = trigramOverlap(feat.trigrams, prev.trigrams);
    const wordSim = jaccardOverlap(feat.contentWords, prev.contentWords);
    if (triSim >= 0.32 || wordSim >= 0.56) {
      repeated = true;
      penalty += triSim * 15 + wordSim * 10;
    } else {
      penalty += triSim * 2 + wordSim;
    }
  });

  return { repeated, penalty, feat };
}

function recordGeneratedReviewInHistory(text, outletId) {
  if (!text) return;
  const list = readRecentReviews();
  const feat = extractReviewFeatures(text);
  const deduped = list.filter((item) => {
    const f = item.features || extractReviewFeatures(item.text || "");
    return f.norm !== feat.norm;
  });
  deduped.unshift({
    text,
    outletId,
    timestamp: Date.now(),
    features: feat
  });
  writeRecentReviews(deduped.slice(0, RECENT_REVIEW_LIMIT));
}

function mixSeed(seed, salt) {
  let h = (seed ^ salt) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function pickFrom(arr, seed) {
  return arr[((seed % arr.length) + arr.length) % arr.length];
}

function shuffleWithSeed(arr, seed) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = mixSeed(seed, 911 + i * 131) % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildReviewCandidate(attemptSeed) {
  const branch = getBranch();
  const journey = getJourney();
  const carName = getVehicleDisplayName();
  const shortCar = getVehicle()?.shortName || "Kia";
  const picked = journey.highlights.filter((h) => state.selectedHighlights.includes(h.id));
  const orderedHighlights = shuffleWithSeed(picked, attemptSeed);
  const phrases = orderedHighlights.map((h, i) => pickFrom(h.phrases, mixSeed(attemptSeed, 401 + i * 97)));
  const consultant = state.consultantName.trim();
  const rating = state.rating || 5;

  if (rating > 0 && rating <= 3) {
    const posClause = phrases.length ? `While I appreciated ${phrases[0]}, ` : "";
    const consultantVariants = consultant
      ? [
          ` (assisted by ${consultant})`,
          ` where ${consultant} attended to us`,
          ` while speaking with ${consultant}`
        ]
      : [""];
    const consultantClause = pickFrom(consultantVariants, mixSeed(attemptSeed, 179));

    const lowOpeners = [
      `Visited ${branch.displayLabel}${consultantClause} regarding the ${carName}.`,
      `Stopped by ${branch.displayLabel}${consultantClause} for a ${shortCar} ${journey.shortLabel.toLowerCase()}.`,
      `Had a ${journey.shortLabel.toLowerCase()} appointment for the ${carName} at ${branch.displayLabel}${consultantClause}.`,
      `Dropped into ${branch.displayLabel}${consultantClause} to check on the ${carName}.`,
      `Spent time at ${branch.displayLabel}${consultantClause} for our ${shortCar} ${journey.shortLabel.toLowerCase()}.`,
      `Came by ${branch.displayLabel}${consultantClause} specifically for the ${carName}.`,
      `Scheduled a ${shortCar} ${journey.shortLabel.toLowerCase()} at ${branch.displayLabel}${consultantClause}.`,
      `Attended a ${carName} session at ${branch.displayLabel}${consultantClause} recently.`
    ];
    const lowBodies3 = [
      `${posClause}the overall ${journey.shortLabel.toLowerCase()} experience was decent, though responsiveness and follow-through could be quicker.`,
      `${posClause}several steps felt slightly delayed and could use tighter coordination.`,
      `${posClause}the visit was average overall and has clear room for smoother communication.`,
      `${posClause}a few handoffs took longer than necessary and could be better organised.`,
      `${posClause}parts of the process felt a bit rushed, leaving room for clearer updates.`,
      `${posClause}the session went reasonably well, though wait times and clarity need polishing.`,
      `${posClause}overall coordination was okay, yet follow-ups could be much more proactive.`,
      `${posClause}everything covered the basics, but attention to detail could be stronger.`
    ];
    const lowBodies12 = [
      `${posClause}my ${journey.shortLabel.toLowerCase()} experience fell short of expectations in timely communication and care.`,
      `${posClause}follow-up and overall coordination fell below what we expected from the showroom.`,
      `${posClause}we ran into avoidable delays and expected much better attention during the visit.`,
      `${posClause}response times were disappointing and key details lacked proper clarity.`,
      `${posClause}the process felt disorganised and left several concerns unaddressed.`,
      `${posClause}service pacing and communication were noticeably below what we hoped for.`,
      `${posClause}promises around timelines were missed, making the experience frustrating.`,
      `${posClause}the handling lacked structure and fell short of Epitome Kia standards.`
    ];
    const lowClosers = [
      `Sharing this feedback so the next visit feels noticeably smoother.`,
      `Posting this candidly so the showroom team can review and improve.`,
      `Hoping the branch team takes note and strengthens the customer experience.`,
      `Leaving an honest note in hopes the process gets streamlined soon.`,
      `Would love to see better coordination and faster updates on future visits.`,
      `Shared constructively so future customers have a more seamless time here.`,
      `Trusting the management team will address these gaps promptly.`,
      `Expecting clearer follow-through when we reconnect with the ${branch.shortName} team.`
    ];
    return `${pickFrom(lowOpeners, mixSeed(attemptSeed, 31))} ${pickFrom(rating === 3 ? lowBodies3 : lowBodies12, mixSeed(attemptSeed, 73))} ${pickFrom(lowClosers, mixSeed(attemptSeed, 137))}`;
  }

  const openerPools = {
    dc: [
      `Celebrated taking delivery of our ${carName} at ${branch.displayLabel} today!`,
      `Brought home our brand-new ${carName} from ${branch.displayLabel} and the day felt truly special.`,
      `Thrilled to drive home our new ${carName} from ${branch.displayLabel}.`,
      `Had a memorable ${carName} delivery experience at ${branch.displayLabel}.`,
      `Picked up our ${carName} at ${branch.displayLabel} and couldn't be happier with the experience.`,
      `Delighted with our ${shortCar} delivery at ${branch.displayLabel} today.`,
      `Wonderful milestone taking delivery of the ${carName} at ${branch.displayLabel}!`,
      `Collected keys to our new ${carName} at ${branch.displayLabel} and loved every moment.`,
      `Excited to start our journey with the ${carName} delivered by ${branch.displayLabel}.`,
      `Our ${carName} handover at ${branch.displayLabel} turned into a joyful family memory.`,
      `Such a proud day taking home the ${shortCar} from ${branch.displayLabel}.`,
      `Had a fantastic new-car handover for our ${carName} at ${branch.displayLabel}.`,
      `Unveiled our new ${carName} at ${branch.displayLabel} today and felt genuinely celebrated.`,
      `Drove out of ${branch.displayLabel} in our brand-new ${carName} with big smiles all around.`,
      `Taking delivery of our ${shortCar} at ${branch.displayLabel} was everything we hoped for.`,
      `Finally received our ${carName} at ${branch.displayLabel} — such a smooth celebration!`
    ],
    td: [
      `Took a test drive of the ${carName} at ${branch.displayLabel} and had a genuinely great experience.`,
      `Visited ${branch.displayLabel} to test drive the ${carName} and left thoroughly impressed.`,
      `Stopped by ${branch.displayLabel} for a ${shortCar} test drive and felt welcomed right away.`,
      `Experienced the ${carName} on the road at ${branch.displayLabel} today and loved the drive.`,
      `Booked a ${carName} test drive at ${branch.displayLabel}, and the visit exceeded expectations.`,
      `Spent time driving the ${carName} with the ${branch.displayLabel} team and had a fantastic session.`,
      `Dropped into ${branch.displayLabel} to test drive the ${carName} — a really pleasant experience!`,
      `Drove the ${carName} out from ${branch.displayLabel} today and was truly impressed.`,
      `Went to ${branch.displayLabel} for a closer feel of the ${shortCar} behind the wheel.`,
      `Tried out the ${carName} on road from ${branch.displayLabel} and enjoyed the entire session.`,
      `Came to ${branch.displayLabel} for a ${carName} test drive and walked away smiling.`,
      `Completed a ${shortCar} test drive with ${branch.displayLabel} and it felt effortless.`,
      `Tested the ${carName} at ${branch.displayLabel} today and appreciated the relaxed route.`,
      `Got behind the wheel of the ${carName} at ${branch.displayLabel} and really enjoyed the drive.`,
      `Visited ${branch.displayLabel} for a ${shortCar} drive session and felt well looked after.`,
      `Had a very informative ${carName} test drive arranged by ${branch.displayLabel} today.`
    ],
    wt: [
      `Spent time at ${branch.displayLabel} exploring the ${carName} and left thoroughly impressed.`,
      `Visited ${branch.displayLabel} to check out the ${carName} in person.`,
      `Stopped by ${branch.displayLabel} to look at the ${carName} and felt warmly welcomed.`,
      `Dropped into ${branch.displayLabel} to explore the ${carName} lineup today.`,
      `Had a very pleasant showroom visit at ${branch.displayLabel} while checking out the ${carName}.`,
      `Visited ${branch.displayLabel} to compare variants of the ${carName} and came away confident.`,
      `Explored the ${carName} at ${branch.displayLabel} today and appreciated the relaxed atmosphere.`,
      `Walked into ${branch.displayLabel} to inspect the ${carName} and enjoyed the hospitality.`,
      `Checked out the ${shortCar} display at ${branch.displayLabel} and had a great experience.`,
      `Stopped in at ${branch.displayLabel} to see the ${carName} features up close.`,
      `Made a quick trip to ${branch.displayLabel} to view the ${carName} and felt well looked after.`,
      `Really enjoyed our showroom walk-through of the ${carName} at ${branch.displayLabel}.`,
      `Came by ${branch.displayLabel} to learn more about the ${carName} trims and pricing.`,
      `Visited the ${branch.displayLabel} to look over the ${shortCar} and left impressed.`,
      `Took a showroom tour for the ${carName} at ${branch.displayLabel} and had a smooth visit.`,
      `Dropped by ${branch.displayLabel} to see the ${shortCar} in detail and felt well assisted.`,
      `Stepped into ${branch.displayLabel} to experience the ${carName} firsthand today.`,
      `Spent an enjoyable visit at ${branch.displayLabel} reviewing the ${carName} inside and out.`
    ],
    ps: [
      `Brought our ${carName} to ${branch.displayLabel} for periodic maintenance and had a smooth experience.`,
      `Got the scheduled service done for our ${carName} at ${branch.displayLabel} today.`,
      `Visited ${branch.displayLabel} for our ${shortCar} periodic service and left very satisfied.`,
      `Completed routine service for our ${carName} at ${branch.displayLabel} without any hassle.`,
      `Dropped off our ${carName} at ${branch.displayLabel} for periodic maintenance and appreciated the care.`,
      `Booked our ${shortCar} periodic service at ${branch.displayLabel}, and everything ran like clockwork.`,
      `Really pleased with how cleanly our ${carName} scheduled service went at ${branch.displayLabel}.`,
      `Took our ${carName} in for periodic maintenance at ${branch.displayLabel} and drove out happy.`,
      `Had our ${shortCar} serviced at ${branch.displayLabel} today — smooth process from start to finish.`,
      `Trusted ${branch.displayLabel} with our ${carName} periodic service and had a great visit.`,
      `Completed our ${carName} maintenance check at ${branch.displayLabel} with zero headaches.`,
      `Visited ${branch.displayLabel} for periodic ${shortCar} care and felt genuinely looked after.`
    ],
    gr: [
      `Brought our ${carName} to ${branch.displayLabel} for general repairs and received prompt support.`,
      `Got our ${carName} repaired at ${branch.displayLabel} today and the issue was sorted cleanly.`,
      `Visited ${branch.displayLabel} to resolve a running repair on our ${shortCar} and left relieved.`,
      `Dropped off our ${carName} for mechanical inspection and repair at ${branch.displayLabel}.`,
      `Had a very dependable general repair experience for our ${carName} at ${branch.displayLabel}.`,
      `Relied on ${branch.displayLabel} to inspect and repair our ${shortCar}, and they delivered.`,
      `Took our ${carName} to ${branch.displayLabel} for a repair concern and appreciated the speed.`,
      `Really happy with how accurately ${branch.displayLabel} fixed our ${shortCar} today.`,
      `Got quick repair assistance for our ${carName} at ${branch.displayLabel} without delays.`,
      `Visited ${branch.displayLabel} for general ${carName} repairs and came away impressed.`,
      `Had a troubleshooting and repair visit for our ${shortCar} at ${branch.displayLabel}.`,
      `Smooth general repair handling for our ${carName} by the ${branch.displayLabel} workshop team.`
    ],
    bs: [
      `Gave our ${carName} to the bodyshop team at ${branch.displayLabel} and loved the restoration.`,
      `Visited ${branch.displayLabel} for ${shortCar} denting, painting, and bodyshop work — top finish!`,
      `Got bodyshop repairs done on our ${carName} at ${branch.displayLabel} and it looks showroom-fresh.`,
      `Had our ${carName} restored at the ${branch.displayLabel} bodyshop and couldn't be happier.`,
      `Trusted ${branch.displayLabel} with our ${shortCar} bodyshop and insurance repair today.`,
      `Picked up our ${carName} after bodyshop work at ${branch.displayLabel} and the finish is spotless.`,
      `Excellent denting and paint matching on our ${carName} at ${branch.displayLabel}.`,
      `Used the bodyshop facility at ${branch.displayLabel} for our ${shortCar} and had zero stress.`,
      `Truly impressed with the ${carName} bodyshop turnaround at ${branch.displayLabel}.`,
      `Brought our ${carName} to ${branch.displayLabel} for body restoration and appreciated the care.`
    ],
    wr: [
      `Visited ${branch.displayLabel} for warranty support on our ${carName} and had a smooth experience.`,
      `Got a warranty claim resolved for our ${carName} at ${branch.displayLabel} quickly and cleanly.`,
      `Brought our ${shortCar} into ${branch.displayLabel} under warranty coverage and felt well supported.`,
      `Had an effortless warranty inspection and fix for our ${carName} at ${branch.displayLabel}.`,
      `Appreciated how transparently ${branch.displayLabel} handled our ${carName} warranty request.`,
      `Visited ${branch.displayLabel} regarding a warranty check on our ${shortCar} — zero hassle!`,
      `Smooth coordination from diagnosis to handover for our ${carName} warranty claim at ${branch.displayLabel}.`,
      `Great warranty service support for our ${shortCar} at ${branch.displayLabel} today.`,
      `Relieved with how promptly ${branch.displayLabel} resolved the warranty concern on our ${carName}.`,
      `Trusted ${branch.displayLabel} with our ${carName} warranty repair and left completely satisfied.`
    ],
    vhc: [
      `Brought our ${carName} in for a Vehicle Health Check at ${branch.displayLabel} today.`,
      `Completed a detailed Vehicle Health Check for our ${carName} at ${branch.displayLabel}.`,
      `Stopped by ${branch.displayLabel} for a multi-point ${shortCar} health checkup before a trip.`,
      `Had a crisp, informative Vehicle Health Check for our ${carName} at ${branch.displayLabel}.`,
      `Really valued the preventive ${shortCar} health inspection done at ${branch.displayLabel}.`,
      `Visited ${branch.displayLabel} for our ${carName} health check and left with total peace of mind.`,
      `Got a full diagnostic health scan for our ${carName} at ${branch.displayLabel} quickly.`,
      `Took our ${shortCar} for a routine Vehicle Health Check at ${branch.displayLabel} and loved the clarity.`,
      `Smooth inspection and health checkup for our ${carName} at ${branch.displayLabel}.`,
      `Great Vehicle Health Check experience for our ${shortCar} by the ${branch.displayLabel} team.`
    ]
  };

  const openers = openerPools[state.journeyId] || (branch.outletKind === "service" ? openerPools.ps : openerPools.wt);
  const opener = pickFrom(openers, mixSeed(attemptSeed, 31));

  const fallbackP1 = branch.outletKind === "service"
    ? "the courteous care and well-organized service bay"
    : "the courteous hospitality and clean showroom ambience";
  const fallbackP2 = branch.outletKind === "service"
    ? "clear, timely advisor updates"
    : "clear guidance throughout the visit";
  const p1 = phrases[0] || fallbackP1;
  const p2 = phrases[1] || fallbackP2;
  const p3 = phrases[2] || null;
  const p4 = phrases[3] || null;

  const bridges = phrases.length >= 2
    ? [
        `What stood out most was ${p1}, along with ${p2}.`,
        `I really appreciated ${p1} as well as ${p2}.`,
        `The team impressed us with ${p1}, paired with ${p2}.`,
        `Right from arrival, ${p1} stood out, complemented by ${p2}.`,
        `Two big highlights were ${p1} and ${p2}.`,
        `Everything revolved around ${p1} alongside ${p2}.`,
        `We especially noticed ${p1}, together with ${p2}.`,
        `High marks for ${p1}, matched neatly by ${p2}.`
      ]
    : [
        `What stood out most was ${p1}.`,
        `I genuinely appreciated ${p1}.`,
        `A major highlight of the visit was ${p1}.`,
        `We especially valued ${p1} throughout the session.`,
        `Right from arrival, ${p1} made a real difference.`,
        `The team earned praise for ${p1}.`,
        `One thing that immediately impressed us was ${p1}.`,
        `Everything felt well supported thanks to ${p1}.`
      ];

  const extraBridges = [
    `They also ensured ${p3}${p4 ? ` alongside ${p4}` : ""}.`,
    `Additionally, the team delivered ${p3}${p4 ? ` and ${p4}` : ""}.`,
    `On top of that, we noticed ${p3}${p4 ? ` as well as ${p4}` : ""}.`,
    `Another thoughtful touch was ${p3}${p4 ? ` together with ${p4}` : ""}.`,
    `They also took great care with ${p3}${p4 ? ` plus ${p4}` : ""}.`,
    `Adding to that, ${p3}${p4 ? ` along with ${p4}` : ""} kept things seamless.`
  ];

  const consultantTags = consultant
    ? [
        `Special thanks to ${consultant} for making every step effortless.`,
        `Grateful to ${consultant} for attentive, honest guidance throughout.`,
        `Appreciate ${consultant}'s patience and clear answers to every question.`,
        `Shoutout to ${consultant} for handling everything so professionally.`,
        `Kudos to ${consultant} for keeping the entire visit smooth and comfortable.`,
        `Thank you ${consultant} for taking the time to explain every detail clearly.`,
        `Many thanks to ${consultant} for genuine warmth and proactive support.`,
        `Credits to ${consultant} for ensuring a welcoming, zero-hassle experience.`,
        `${consultant} made the whole interaction polite, informative, and well-paced.`
      ]
    : [];

  const closerPools = {
    dc: [
      `Couldn't have asked for a smoother handover from booking to keys.`,
      `Thank you to the ${branch.shortName} team for making delivery day unforgettable.`,
      `Everything felt well-coordinated, joyful, and completely stress-free.`,
      `Happy to recommend ${branch.displayLabel} to anyone buying a new Kia.`,
      `Truly grateful for the seamless care shown to our entire family.`,
      `A wonderful start to our ownership journey with Epitome Kia.`,
      `Zero last-minute surprises and genuine warmth from start to finish.`,
      `Would gladly send friends and family to ${branch.shortName} for their new car.`,
      `The whole team made our delivery celebration feel effortless.`,
      `Great attention to detail right up until we drove out.`
    ],
    td: [
      `Everything felt unhurried, transparent, and genuinely welcoming.`,
      `Definitely builds strong confidence in both the car and the dealership.`,
      `Courteous, well-organized, and completely hassle-free from start to finish.`,
      `Happy to recommend ${branch.displayLabel} for an informative test drive.`,
      `Left with complete clarity and a great overall impression.`,
      `One of the smoothest test drive experiences we have had.`,
      `Made our decision-making process easy and enjoyable.`,
      `Very helpful team that let us experience the car without any rush.`,
      `Great atmosphere at ${branch.shortName} and genuinely customer-first service.`,
      `Definitely worth visiting ${branch.displayLabel} if you are shortlisting a Kia.`
    ],
    wt: [
      `A transparent, zero-pressure showroom experience that inspires real confidence.`,
      `Everything was explained clearly so we could evaluate our options comfortably.`,
      `Very professional team that respects the customer's time.`,
      `Gladly recommend ${branch.displayLabel} to anyone exploring a Kia.`,
      `Left with complete clarity and a warm overall impression.`,
      `Truly refreshing to experience such honest, structured showroom hospitality.`,
      `Look forward to visiting the ${branch.shortName} showroom again soon.`,
      `Appreciate how patient and informative the entire ${branch.shortName} staff was.`,
      `Clean showroom, warm staff, and straightforward answers throughout.`,
      `Made comparing models effortless from start to finish.`
    ],
    ps: [
      `Everything ran smoothly, on time, and with full transparency.`,
      `Gladly recommend ${branch.displayLabel} for reliable periodic Kia service.`,
      `The car feels fresh and drives smoothly after the service.`,
      `Prompt, courteous service that respects your schedule.`,
      `Left confident knowing every periodic check was done properly.`,
      `Great attention to cleanliness, pricing clarity, and punctual handover.`,
      `Will definitely continue coming back to ${branch.displayLabel} for future services.`,
      `Dependable service experience with zero surprises on the bill.`
    ],
    gr: [
      `Great relief getting our car back running smoothly on the first visit.`,
      `Gladly recommend ${branch.displayLabel} for honest diagnostics and repair work.`,
      `Clear communication, genuine repairs, and timely completion.`,
      `The issue is completely fixed and the drive feels factory-smooth again.`,
      `Appreciate how straightforward and capable the repair team was.`,
      `Reliable troubleshooting without unnecessary part replacements.`,
      `Smooth coordination from fault check right through pickup.`,
      `Inspires real trust in Kia workshop care.`
    ],
    bs: [
      `Our car looks spotless again — seamless bodyshop finishing!`,
      `Grateful for the stress-free insurance claim and bodyshop coordination.`,
      `Genuine parts, spot-on paint match, and clean delivery on time.`,
      `Gladly recommend ${branch.displayLabel} if your Kia ever needs bodyshop care.`,
      `Zero hassle with paperwork and top-class restoration quality.`,
      `Could not tell it was ever repaired — truly factory-grade finish.`,
      `Patient updates and great pride in workmanship.`,
      `Thank you to the bodyshop team for taking such careful charge.`
    ],
    wr: [
      `Smooth, transparent warranty resolution that builds real confidence in Kia.`,
      `Zero pushback — just honest diagnosis and clean warranty execution.`,
      `Gladly recommend ${branch.displayLabel} for prompt warranty support.`,
      `Grateful for how fast the claim was approved and closed.`,
      `Everything was explained clearly and completed to factory standard.`,
      `Left completely satisfied with both the repair and warranty handling.`,
      `Dependable after-sales support that genuinely stands behind the car.`,
      `Courteous handling from initial inspection right to key handover.`
    ],
    vhc: [
      `Helpful preventive insights that keep our Kia road-ready.`,
      `Quick, thorough health checkup with zero unnecessary pushiness.`,
      `Gladly recommend ${branch.displayLabel} for a detailed pre-trip health check.`,
      `Walking through the full health report gave us complete peace of mind.`,
      `Clean facility, fast diagnostics, and clear guidance overall.`,
      `Always reassuring to check in with the ${branch.shortName} team.`,
      `Honest recommendations and smooth turnaround from entry to exit.`,
      `Great overall experience keeping our Kia in top condition.`
    ]
  };

  const parts = [
    opener,
    pickFrom(bridges, mixSeed(attemptSeed, 73))
  ];
  if (p3) parts.push(pickFrom(extraBridges, mixSeed(attemptSeed, 137)));
  if (consultantTags.length) parts.push(pickFrom(consultantTags, mixSeed(attemptSeed, 199)));
  parts.push(pickFrom(closerPools[state.journeyId] || (branch.outletKind === "service" ? closerPools.ps : closerPools.wt), mixSeed(attemptSeed, 257)));

  return parts.join(" ");
}

function generateReviewDraft() {
  const recent = readRecentReviews();
  const baseSeed = Math.floor(Math.random() * 100000) + state.variantIndex * 71;
  let bestCandidate = null;
  let lowestPenalty = Infinity;

  for (let attempt = 0; attempt < 120; attempt++) {
    const seed = mixSeed(baseSeed + attempt * 29, 613);
    const candidate = buildReviewCandidate(seed);
    const check = evaluateRepetition(candidate, recent);
    if (!check.repeated) {
      recordGeneratedReviewInHistory(candidate, state.branchId);
      return candidate;
    }
    if (check.penalty < lowestPenalty) {
      lowestPenalty = check.penalty;
      bestCandidate = candidate;
    }
  }

  recordGeneratedReviewInHistory(bestCandidate, state.branchId);
  return bestCandidate;
}

// Header & Transparent Car Progress Sync
function syncChrome(animateCar = false) {
  const branch = getBranch();
  if (el.desktopOutletBadge) {
    el.desktopOutletBadge.textContent =
      state.mode === "hub"
        ? "11 Outlets QR Hub"
        : `${branch.shortName}${branch.outletKind === "sales" ? " Showroom" : ""}`;
  }

  if (state.mode === "hub" || state.step === 1) {
    el.stepChrome.hidden = true;
    el.footer.hidden = true;
    return;
  }

  el.stepChrome.hidden = false;
  el.stepCounter.textContent = `Step ${state.step} of 4`;

  const vehicle = getVehicle();
  const fillPct = state.step === 2 ? 24 : state.step === 3 ? 60 : 100;
  const markerPct = state.step === 2 ? 24 : state.step === 3 ? 58 : 88;
  el.progressFill.style.width = `${fillPct}%`;
  el.progressMarker.style.left = `${markerPct}%`;

  if (vehicle) {
    el.progressCarImg.src = resolveAsset(vehicle.image);
    el.progressCarImg.hidden = false;
    el.progressDot.hidden = true;
    if (animateCar) triggerCarDriveAnimation();
  } else {
    el.progressCarImg.hidden = true;
    el.progressDot.hidden = false;
  }

  el.progressFinish.classList.toggle("is-done", state.step === 4 && state.rating > 0);
}

// Render Outlet QR Directory (Root index.html when no ?branch= is specified)
function renderOutletHub() {
  const allBranches = Object.values(BRANCHES);
  const salesBranches = allBranches.filter((b) => b.outletKind === "sales");
  const serviceBranches = allBranches.filter((b) => b.outletKind === "service");

  const renderCard = (b) => {
    const cleanQrPath = `${b.id}/`;
    return `
    <div class="outlet-card">
      <div class="outlet-card__info">
        <h2 class="outlet-card__name">${b.displayLabel}</h2>
        <p class="outlet-card__loc">${b.location}</p>
        <span class="outlet-card__path ${b.outletKind === "service" ? "outlet-card__path--service" : ""}">/${cleanQrPath}</span>
      </div>
      <div class="outlet-card__actions">
        <button
          type="button"
          class="outlet-copy-btn"
          data-copy-path="${cleanQrPath}"
          title="Copy QR link for ${b.displayLabel}"
          aria-label="Copy QR URL for ${b.displayLabel}"
        >
          <svg viewBox="0 0 20 20" fill="none">
            <rect x="7" y="7" width="9.5" height="9.5" rx="2" stroke="currentColor" stroke-width="1.7"/>
            <path d="M13 7V5.5C13 4.4 12.1 3.5 11 3.5H5.5C4.4 3.5 3.5 4.4 3.5 5.5V11C3.5 12.1 4.4 13 5.5 13H7" stroke="currentColor" stroke-width="1.7"/>
          </svg>
        </button>
        <a href="${cleanQrPath}" class="outlet-open-btn">Open</a>
      </div>
    </div>
  `;
  };

  el.main.innerHTML = `
    <div class="step-view">
      <p class="showroom-eyebrow">Epitome Kia · QR Entry Pages</p>
      <h1 class="page-title page-title--xl">Select an Outlet Page</h1>
      <p class="page-subtitle">Each Showroom &amp; Service Centre has its own dedicated <code>index.html</code> page ready for outlet-specific Google Review QR codes.</p>

      <a href="dashboard/" class="btn btn--primary" style="margin-bottom: 14px;">
        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M3.5 16.5H16.5M6 13.5V9.5M10 13.5V5.5M14 13.5V7.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
        </svg>
        <span>Open Analytics Dashboard</span>
      </a>

      <p class="hub-section-title">Showrooms (5)</p>
      <div class="hub-grid">
        ${salesBranches.map(renderCard).join("")}
      </div>

      <p class="hub-section-title">Service Centres (6)</p>
      <div class="hub-grid">
        ${serviceBranches.map(renderCard).join("")}
      </div>

      <p class="trust-footnote">
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M8 1.8L13.5 4V8C13.5 11.4 11.1 14 8 15.2C4.9 14 2.5 11.4 2.5 8V4L8 1.8Z" stroke="currentColor" stroke-width="1.5"/>
          <path d="M5.6 8.2L7.2 9.8L10.6 6.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span>11 independent outlet pages sharing unified assets</span>
      </p>
    </div>
  `;

  el.main.querySelectorAll("[data-copy-path]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const path = btn.dataset.copyPath;
      const fullUrl = new URL(path, window.location.href).href;
      await copyToClipboard(fullUrl);
      showToast(`Copied QR link: /${path}`);
    });
  });
}

// Render Step 1: Outlet Home Page
function renderStep1() {
  const branch = getBranch();
  const visibleJourneys = Object.values(JOURNEYS).filter((j) => j.outletKind === branch.outletKind);

  el.main.innerHTML = `
    <div class="step-view">
      <h1 class="showroom-hero-title">
        <span>${branch.fullName}</span>
        <span>${branch.location}</span>
      </h1>

      <div class="hero-welcome-card">
        <h2 class="hero-welcome-card__title">Thank You for Choosing<br />${branch.displayLabel}</h2>
        <p class="hero-welcome-card__text">We’d love to hear about your experience.</p>
      </div>

      <div class="section-label">
        <span>Select Customer Type</span>
        <span class="section-label__hint">Tap to continue</span>
      </div>

      <div class="journey-list" role="list">
        ${visibleJourneys
          .map(
            (j) => `
          <button
            type="button"
            class="journey-card ${state.journeyId === j.id ? "is-selected" : ""}"
            data-journey="${j.id}"
          >
            <span class="icon-well">
              ${renderJourneyIconHtml(j)}
            </span>
            <span class="journey-card__body">
              <span class="journey-card__title">${j.label}</span>
              <span class="journey-card__desc">${j.desc}</span>
            </span>
            <span class="journey-card__arrow" aria-hidden="true">
              <svg viewBox="0 0 16 16" fill="none">
                <path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </span>
          </button>
        `
          )
          .join("")}
      </div>

      <p class="trust-footnote">
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M8 1.8L13.5 4V8C13.5 11.4 11.1 14 8 15.2C4.9 14 2.5 11.4 2.5 8V4L8 1.8Z" stroke="currentColor" stroke-width="1.5"/>
          <path d="M5.6 8.2L7.2 9.8L10.6 6.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span>Verified Google Review helper · No login needed here</span>
      </p>
    </div>
  `;

  el.main.querySelectorAll("[data-journey]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextJourney = btn.dataset.journey;
      if (state.journeyId !== nextJourney) {
        state.journeyId = nextJourney;
        if (!JOURNEYS[nextJourney].otherLabel && state.vehicleId === "other") {
          state.vehicleId = null;
        }
        state.selectedHighlights = [];
        state.isManuallyEdited = false;
      }
      btn.classList.add("is-selected");
      setTimeout(() => goToStep(2, { animateCar: true }), 140);
    });
  });
}

// Render Step 2: Vehicle Model Selector (using transparent Vehicle Photos)
function renderStep2() {
  const journey = getJourney();

  el.main.innerHTML = `
    <div class="step-view">
      <div class="context-summary-pill">
        <span class="context-summary-pill__dot"></span>
        <span>${journey.shortLabel}</span>
      </div>
      <h1 class="page-title">${journey.step2Title}</h1>
      <p class="page-subtitle">${journey.step2Subtitle}</p>

      <div class="car-grid" role="radiogroup" aria-label="Select Kia vehicle">
        ${VEHICLES
          .map(
            (v) => `
          <button
            type="button"
            class="car-card ${state.vehicleId === v.id ? "is-selected" : ""}"
            role="radio"
            aria-checked="${state.vehicleId === v.id}"
            data-car="${v.id}"
          >
            ${
              v.badge
                ? `<span class="car-card__badge ${v.badge === "Hybrid" ? "car-card__badge--hybrid" : ""}">${v.badge}</span>`
                : ""
            }
            <span class="select-check" aria-hidden="true">
              <svg viewBox="0 0 14 14" fill="none">
                <path d="M3 7.2L5.7 9.9L11 4.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </span>
            <span class="car-card__img-wrap">
              <img src="${resolveAsset(v.image)}" alt="${v.name}" class="car-photo" loading="lazy" />
            </span>
            <span class="car-card__name">${v.name}</span>
          </button>
        `
          )
          .join("")}

        ${journey.otherLabel ? `
        <button
          type="button"
          class="car-card car-card--other ${state.vehicleId === "other" ? "is-selected" : ""}"
          role="radio"
          aria-checked="${state.vehicleId === "other"}"
          data-car="other"
        >
          <span class="select-check" aria-hidden="true">
            <svg viewBox="0 0 14 14" fill="none">
              <path d="M3 7.2L5.7 9.9L11 4.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </span>
          <span class="car-card__other-icon" aria-hidden="true">
            <svg viewBox="0 0 20 20" fill="none">
              <path d="M4 10H16M10 4V16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
            </svg>
          </span>
          <span class="car-card__name">${journey.otherLabel}</span>
          <span class="car-card__sub">${journey.otherSub}</span>
        </button>
        ` : ""}
      </div>
    </div>
  `;

  el.footer.hidden = false;
  el.footer.innerHTML = `
    <button type="button" class="btn btn--primary" id="step2-next-btn" ${state.vehicleId ? "" : "disabled"}>
      <span>Continue</span>
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M7.5 5L12.5 10L7.5 15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </button>
    ${state.vehicleId ? "" : `<span class="footer-hint">Select a model above to continue</span>`}
  `;

  el.main.querySelectorAll("[data-car]").forEach((card) => {
    card.addEventListener("click", () => {
      state.vehicleId = card.dataset.car;
      state.isManuallyEdited = false;
      syncChrome(true);
      renderStep2();
    });
  });

  document.getElementById("step2-next-btn").addEventListener("click", () => {
    if (state.vehicleId) goToStep(3, { animateCar: true });
  });
}

// Render Step 3: Appreciation Highlights using exact original icons
function renderStep3() {
  const branch = getBranch();
  const journey = getJourney();
  const carTitle = getVehicle()?.shortName || "Kia";
  const count = state.selectedHighlights.length;
  const repeatedConsultants = getRepeatedConsultants(branch.id);
  const currentNormKey = normalizeConsultantName(state.consultantName)?.key || "";

  el.main.innerHTML = `
    <div class="step-view">
      <div class="context-summary-pill">
        <span class="context-summary-pill__dot"></span>
        <span>${getVehicleDisplayName()} · ${journey.shortLabel}</span>
      </div>
      <h1 class="page-title">${journey.step3Title(carTitle)}</h1>
      <p class="page-subtitle">${journey.step3Subtitle}</p>

      <div class="section-label">
        <span>Experience Highlights</span>
        <span class="section-label__hint">${count > 0 ? `${count} selected` : "Pick 1 or more"}</span>
      </div>

      <div class="highlights-grid">
        ${journey.highlights
          .map((h) => {
            const selected = state.selectedHighlights.includes(h.id);
            return `
            <button
              type="button"
              class="highlight-card ${selected ? "is-selected" : ""}"
              aria-pressed="${selected}"
              data-highlight="${h.id}"
            >
              <span class="select-check" aria-hidden="true">
                <svg viewBox="0 0 14 14" fill="none">
                  <path d="M3 7.2L5.7 9.9L11 4.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </span>
              <span class="icon-well">
                ${renderHighlightIconHtml(h)}
              </span>
              <span class="highlight-card__label">${h.label}</span>
            </button>
          `;
          })
          .join("")}
      </div>

      <div class="consultant-section">
        <div class="section-label" style="margin-bottom: 8px;">
          <label for="consultant-input">${
            journey.id === "bs"
              ? "Bodyshop Advisor's Name"
              : branch.outletKind === "service"
              ? "Service Advisor's Name"
              : "Sales Consultant's Name"
          }</label>
          <span class="section-label__hint">Optional</span>
        </div>

        ${
          repeatedConsultants.length > 0
            ? `<p class="consultant-subnote">Frequently mentioned by ${branch.shortName} customers</p>
               <div class="consultant-chips" aria-label="Frequently mentioned ${branch.shortName} advisors">
                ${repeatedConsultants
                  .map((item) => {
                    const isSelected = currentNormKey === item.name.toLowerCase();
                    return `
                  <button
                    type="button"
                    class="consultant-chip ${isSelected ? "is-selected" : ""}"
                    data-consultant="${escapeHtml(item.name)}"
                  >
                    <span>${escapeHtml(item.name)}</span>
                  </button>
                `;
                  })
                  .join("")}
               </div>`
            : ""
        }

        <input
          type="text"
          id="consultant-input"
          class="text-input"
          placeholder="${
            repeatedConsultants.length > 0
              ? `Or type another ${branch.outletKind === "service" ? "advisor" : "consultant"} name`
              : `Enter ${branch.outletKind === "service" ? "advisor name (e.g., Ramesh)" : "consultant name (e.g., Akash)"}`
          }"
          value="${escapeHtml(state.consultantName)}"
          maxlength="40"
        />
        ${
          repeatedConsultants.length === 0
            ? `<p class="consultant-helper">Names repeatedly mentioned by customers appear above automatically.</p>`
            : ""
        }
      </div>
    </div>
  `;

  el.footer.hidden = false;
  el.footer.innerHTML = `
    <button type="button" class="btn btn--primary" id="step3-next-btn" ${count > 0 ? "" : "disabled"}>
      <span>Generate My Review</span>
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M10 3L11.6 7.4L16 9L11.6 10.6L10 15L8.4 10.6L4 9L8.4 7.4L10 3Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
      </svg>
    </button>
    ${count > 0 ? "" : `<span class="footer-hint">Tap at least 1 highlight above to generate your draft</span>`}
  `;

  el.main.querySelectorAll("[data-highlight]").forEach((card) => {
    card.addEventListener("click", () => {
      const id = card.dataset.highlight;
      if (state.selectedHighlights.includes(id)) {
        state.selectedHighlights = state.selectedHighlights.filter((item) => item !== id);
      } else {
        state.selectedHighlights = [...state.selectedHighlights, id];
      }
      state.isManuallyEdited = false;
      renderStep3();
    });
  });

  el.main.querySelectorAll("[data-consultant]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const picked = chip.dataset.consultant;
      state.consultantName = state.consultantName === picked ? "" : picked;
      state.isManuallyEdited = false;
      renderStep3();
    });
  });

  const input = document.getElementById("consultant-input");
  input.addEventListener("input", (e) => {
    state.consultantName = e.target.value;
    state.isManuallyEdited = false;
    const normKey = normalizeConsultantName(state.consultantName)?.key || "";
    el.main.querySelectorAll("[data-consultant]").forEach((chip) => {
      chip.classList.toggle("is-selected", chip.dataset.consultant.toLowerCase() === normKey);
    });
  });

  document.getElementById("step3-next-btn").addEventListener("click", () => {
    if (count > 0) {
      const norm = normalizeConsultantName(state.consultantName);
      if (norm && state.lastRecordedConsultantKey !== norm.key) {
        recordConsultantMention(branch.id, norm.name);
        state.lastRecordedConsultantKey = norm.key;
      }
      if (state.rating === 0) state.rating = 5;
      goToStep(4, { regenerate: !state.isManuallyEdited, animateCar: true });
    }
  });
}

// Render Step 4: Rating + Editable AI Review + Fixed CTA Hierarchy
function renderStep4() {
  const branch = getBranch();
  const journey = getJourney();
  const sentimentMap = {
    0: "Tap a star to rate your experience",
    1: "1/5 · Needs immediate attention",
    2: "2/5 · Below expectations",
    3: "3/5 · Good, with room to improve",
    4: "4/5 · Very good experience!",
    5: "5/5 · Loved the experience!"
  };

  el.main.innerHTML = `
    <div class="step-view">
      <div class="context-summary-pill">
        <span class="context-summary-pill__dot"></span>
        <span>${getVehicleDisplayName()} · ${journey.shortLabel}</span>
      </div>
      <h1 class="page-title">Your review draft is ready</h1>
      <p class="page-subtitle">Choose your star rating and feel free to personalise any line before posting to Google.</p>

      <div class="rating-box">
        <p class="rating-box__prompt">How would you rate ${branch.displayLabel}?</p>
        <div class="star-row" role="radiogroup" aria-label="Star rating">
          ${[1, 2, 3, 4, 5]
            .map(
              (n) => `
            <button
              type="button"
              class="star-btn ${state.rating >= n ? "is-active" : ""}"
              data-star="${n}"
              aria-label="${n} out of 5 stars"
              aria-checked="${state.rating === n}"
              role="radio"
            >
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M12 2.5L14.9 8.38L21.4 9.32L16.7 13.9L17.8 20.38L12 17.32L6.2 20.38L7.3 13.9L2.6 9.32L9.1 8.38L12 2.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
              </svg>
            </button>
          `
            )
            .join("")}
        </div>
        <p class="rating-sentiment">${sentimentMap[state.rating]}</p>
      </div>

      <div class="review-actions-row">
        <span class="review-actions-row__label">AI-Generated Detailed Review</span>
        <button type="button" class="regen-btn" id="regen-btn">
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M13.5 8A5.5 5.5 0 1 1 12 4.2M13.5 2.5V5.2H10.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span>Generate Another</span>
        </button>
      </div>

      <div class="review-card">
        <div class="review-card__top">
          <span class="review-card__tag">
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M11.3 2.7L13.3 4.7L5.5 12.5H3.5V10.5L11.3 2.7Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
            </svg>
            <span>Tap text below to edit freely</span>
          </span>
          ${state.isManuallyEdited ? `<span class="review-card__edited">Personalised</span>` : ""}
        </div>

        ${
          state.isGenerating
            ? `<div class="review-shimmer" aria-label="Generating personalised review">
                <div class="shimmer-line"></div>
                <div class="shimmer-line"></div>
                <div class="shimmer-line"></div>
                <div class="shimmer-line shimmer-line--short"></div>
              </div>`
            : `<textarea
                id="review-textarea"
                class="review-textarea"
                aria-label="Editable Google review text"
              >${escapeHtml(state.draftText)}</textarea>`
        }

        <div class="review-card__bottom">
          <span class="review-card__location">
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M8 14C8 14 12.5 10.1 12.5 6.8C12.5 4.3 10.5 2.3 8 2.3C5.5 2.3 3.5 4.3 3.5 6.8C3.5 10.1 8 14 8 14Z" stroke="currentColor" stroke-width="1.5"/>
              <circle cx="8" cy="6.8" r="1.4" fill="currentColor"/>
            </svg>
            <span>${branch.displayLabel}</span>
          </span>
          <span id="char-count">${state.draftText.length} chars</span>
        </div>
      </div>

      ${
        state.rating > 0 && state.rating <= 3
          ? `<div class="callback-card">
              <strong>We value your candid feedback.</strong>
              ${
                state.callbackSent
                  ? `<div>Thanks! Our ${branch.shortName} ${branch.outletKind === "service" ? "Service Manager" : "Showroom Manager"} has been notified to reach out. You can still post directly to Google below.</div>`
                  : `<div>Want our ${branch.shortName} ${branch.outletKind === "service" ? "Service Manager" : "Showroom Manager"} to contact you directly to make this right?</div>
                    <div class="callback-card__row">
                      <input type="tel" id="callback-phone" class="text-input" style="padding:7px 10px;font-size:12.5px;" placeholder="Optional mobile number" />
                      <button type="button" id="callback-btn" class="callback-card__btn">Request Call</button>
                    </div>`
              }
            </div>`
          : ""
      }

      <p class="helper-note">
        Tapping <strong>Copy &amp; Post on Google Reviews</strong> copies your review and opens ${branch.displayLabel}'s official Google Reviews page.
      </p>
    </div>
  `;

  el.footer.hidden = false;
  el.footer.innerHTML = `
    <button type="button" class="btn btn--primary" id="post-google-btn" ${state.isGenerating ? "disabled" : ""}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#FFFFFF" d="M21.8 12.2c0-.6-.05-1.2-.16-1.8H12v3.9h5.5c-.24 1.3-.96 2.4-2.04 3.1v2.6h3.3c1.93-1.8 3.04-4.4 3.04-7.8z"/>
        <path fill="#FFFFFF" fill-opacity="0.88" d="M12 22c2.75 0 5.06-.9 6.75-2.45l-3.3-2.6c-.91.6-2.07.98-3.45.98-2.65 0-4.9-1.8-5.7-4.2H2.9v2.68C4.58 19.72 8.02 22 12 22z"/>
        <path fill="#FFFFFF" fill-opacity="0.75" d="M6.3 13.73A5.8 5.8 0 0 1 6 12c0-.6.1-1.18.3-1.73V7.59H2.9A9.97 9.97 0 0 0 2 12c0 1.61.39 3.14.9 4.41l3.4-2.68z"/>
        <path fill="#FFFFFF" fill-opacity="0.92" d="M12 6.07c1.5 0 2.84.52 3.9 1.53l2.92-2.92C17.05 3.03 14.74 2 12 2 8.02 2 4.58 4.28 2.9 7.59l3.4 2.68c.8-2.4 3.05-4.2 5.7-4.2z"/>
      </svg>
      <span>Copy &amp; Post on Google Reviews</span>
    </button>
    <button type="button" class="btn btn--secondary" id="copy-only-btn" ${state.isGenerating ? "disabled" : ""}>
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="7" y="7" width="9.5" height="9.5" rx="2" stroke="currentColor" stroke-width="1.7"/>
        <path d="M13 7V5.5C13 4.4 12.1 3.5 11 3.5H5.5C4.4 3.5 3.5 4.4 3.5 5.5V11C3.5 12.1 4.4 13 5.5 13H7" stroke="currentColor" stroke-width="1.7"/>
      </svg>
      <span>Copy Text Only</span>
    </button>
  `;

  el.main.querySelectorAll("[data-star]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.rating = Number(btn.dataset.star);
      state.isManuallyEdited = false;
      triggerReviewGeneration();
    });
  });

  document.getElementById("regen-btn").addEventListener("click", () => {
    state.variantIndex += 1;
    state.isManuallyEdited = false;
    triggerReviewGeneration();
  });

  const textarea = document.getElementById("review-textarea");
  if (textarea) {
    textarea.addEventListener("input", (e) => {
      state.draftText = e.target.value;
      state.isManuallyEdited = true;
      const counter = document.getElementById("char-count");
      if (counter) counter.textContent = `${state.draftText.length} chars`;
      if (!document.querySelector(".review-card__edited")) {
        const badge = document.createElement("span");
        badge.className = "review-card__edited";
        badge.textContent = "Personalised";
        document.querySelector(".review-card__top")?.appendChild(badge);
      }
    });
    textarea.addEventListener("blur", () => {
      if (state.draftText.trim()) upsertAnalyticsRecord("drafted", false);
    });
  }

  const cbBtn = document.getElementById("callback-btn");
  if (cbBtn) {
    cbBtn.addEventListener("click", () => {
      const phoneInput = document.getElementById("callback-phone");
      state.callbackPhone = phoneInput ? phoneInput.value.trim() : "";
      state.callbackSent = true;
      upsertAnalyticsRecord("callback_requested", true);
      showToast("Manager callback request logged");
      renderStep4();
    });
  }

  document.getElementById("copy-only-btn").addEventListener("click", () => {
    copyToClipboard(state.draftText);
    upsertAnalyticsRecord("copy_only", true);
    showToast("Review text copied to clipboard!");
  });

  document.getElementById("post-google-btn").addEventListener("click", () => {
    const branch = getBranch();
    copyToClipboard(state.draftText);
    upsertAnalyticsRecord("copy_and_post", true);
    window.open(branch.googleUrl, "_blank", "noopener,noreferrer");
    openGoogleModal();
  });
}

function triggerReviewGeneration() {
  state.isGenerating = true;
  syncChrome(false);
  renderStep4();
  setTimeout(() => {
    state.draftText = generateReviewDraft();
    state.isGenerating = false;
    upsertAnalyticsRecord("drafted", false);
    syncChrome(false);
    renderStep4();
  }, 380);
}

function copyToClipboard(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).catch(() => fallbackSyncCopy(text));
    } else {
      fallbackSyncCopy(text);
    }
  } catch {
    fallbackSyncCopy(text);
  }
}

function fallbackSyncCopy(text) {
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  } catch {
    // Graceful fallback
  }
}

function openGoogleModal() {
  const branch = getBranch();
  el.modalRatingLabel.textContent = `${state.rating || 5}-star`;
  el.modalBranchName.textContent = branch.displayLabel;
  el.modalReviewPreview.textContent = state.draftText;
  el.modal.hidden = false;
}

function goToStep(stepNumber, opts = {}) {
  state.step = stepNumber;
  syncChrome(Boolean(opts.animateCar));
  el.main.scrollTop = 0;

  if (state.mode === "hub") {
    renderOutletHub();
    return;
  }

  if (stepNumber === 1) renderStep1();
  else if (stepNumber === 2) renderStep2();
  else if (stepNumber === 3) renderStep3();
  else if (stepNumber === 4) {
    if (opts.regenerate || !state.draftText) {
      triggerReviewGeneration();
    } else {
      renderStep4();
    }
  }
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// Global Listeners
el.backBtn.addEventListener("click", () => {
  if (state.step > 1) goToStep(state.step - 1, { animateCar: true });
});

if (el.desktopResetBtn) {
  el.desktopResetBtn.addEventListener("click", () => {
    if (state.mode === "hub") {
      renderOutletHub();
      return;
    }
    state.sessionId = createSessionId();
    state.step = 1;
    state.journeyId = null;
    state.vehicleId = null;
    state.selectedHighlights = [];
    state.consultantName = "";
    state.lastRecordedConsultantKey = null;
    state.rating = 0;
    state.variantIndex = 0;
    state.draftText = "";
    state.isManuallyEdited = false;
    state.callbackSent = false;
    state.callbackPhone = "";
    goToStep(1);
  });
}

el.modalCloseBtn.addEventListener("click", () => {
  el.modal.hidden = true;
});

el.modal.addEventListener("click", (e) => {
  if (e.target === el.modal) el.modal.hidden = true;
});

el.modalOpenGoogleBtn.addEventListener("click", () => {
  const branch = getBranch();
  window.open(branch.googleUrl, "_blank", "noopener,noreferrer");
  el.modal.hidden = true;
});

// Initialize App (Outlet pages lock branch via <html data-branch="...">; root supports hub or ?branch=...)
(function initApp() {
  const params = new URLSearchParams(window.location.search);
  const branchParam = params.get("branch");
  const journeyParam = params.get("journey");
  const carParam = params.get("car");
  const stepParam = Number(params.get("step"));

  if (FIXED_BRANCH && BRANCHES[FIXED_BRANCH]) {
    state.mode = "outlet";
    state.branchId = FIXED_BRANCH;
  } else if (branchParam && BRANCHES[branchParam]) {
    state.mode = "outlet";
    state.branchId = branchParam;
  } else {
    state.mode = "hub";
  }

  if (state.mode === "hub") {
    syncChrome(false);
    renderOutletHub();
    return;
  }

  if (journeyParam && JOURNEYS[journeyParam] && JOURNEYS[journeyParam].outletKind === getBranch().outletKind) {
    state.journeyId = journeyParam;
  }
  const activeJourney = JOURNEYS[state.journeyId || (getBranch().outletKind === "service" ? "ps" : "wt")];
  if (carParam && ((carParam === "other" && activeJourney.otherLabel) || VEHICLES.some((v) => v.id === carParam))) {
    state.vehicleId = carParam;
  }

  if (stepParam >= 2 && stepParam <= 4) {
    if (!state.journeyId) state.journeyId = getBranch().outletKind === "service" ? "ps" : "wt";
    if (stepParam >= 3 && !state.vehicleId) state.vehicleId = "new-seltos";
    if (stepParam === 4) {
      if (state.selectedHighlights.length === 0) {
        state.selectedHighlights = [getJourney().highlights[0].id, getJourney().highlights[1].id];
      }
      state.rating = 5;
      state.draftText = generateReviewDraft();
      state.step = 4;
      syncChrome(false);
      renderStep4();
      return;
    }
    goToStep(stepParam, { animateCar: false });
    return;
  }

  goToStep(1);
})();

const NS = "hoka.smart.v1.";
const SCHEMA_VERSION = 1;
const memoryFallback = new Map();
const listeners = new Map();

function getStorage(session = false) {
  try {
    return session ? window.sessionStorage : window.localStorage;
  } catch {
    return null;
  }
}

export function readKey(key, fallback = null, session = false) {
  const fullKey = NS + key;
  try {
    const st = getStorage(session);
    const raw = st ? st.getItem(fullKey) : memoryFallback.get(fullKey);
    if (raw == null) return fallback;
    return JSON.parse(raw);
  } catch {
    const raw = memoryFallback.get(fullKey);
    if (raw == null) return fallback;
    try { return JSON.parse(raw); } catch { return fallback; }
  }
}

export function writeKey(key, value, session = false) {
  const fullKey = NS + key;
  const serialized = JSON.stringify(value);
  memoryFallback.set(fullKey, serialized);
  try {
    const st = getStorage(session);
    if (st) st.setItem(fullKey, serialized);
    emit(key, value);
    return { ok: true };
  } catch (err) {
    emit(key, value);
    return { ok: false, error: err?.name || "StorageError" };
  }
}

export function removeKey(key, session = false) {
  const fullKey = NS + key;
  memoryFallback.delete(fullKey);
  try {
    const st = getStorage(session);
    if (st) st.removeItem(fullKey);
  } catch {
    // ignore storage errors
  }
}

export function subscribe(topic, fn) {
  if (!listeners.has(topic)) listeners.set(topic, new Set());
  listeners.get(topic).add(fn);
  return () => listeners.get(topic)?.delete(fn);
}

export function emit(topic, detail) {
  listeners.get(topic)?.forEach((fn) => {
    try { fn(detail); } catch { /* isolate subscriber errors */ }
  });
  listeners.get("*")?.forEach((fn) => {
    try { fn({ topic, detail }); } catch { /* isolate */ }
  });
}

/** Deterministic PRNG (Mulberry32) for reproducible sample inventory. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildSeededInventory(products, stores) {
  const rand = mulberry32(20261203);
  const inv = {};
  for (const p of products) {
    if (p.type && p.type !== "footwear") continue;
    inv[p.id] = {};
    for (let si = 0; si < stores.length; si++) {
      const store = stores[si];
      inv[p.id][store.id] = {};
      for (const sz of p.sizes || []) {
        const r = rand();
        let qty = 0;
        if (r < 0.18) qty = 0;
        else if (r < 0.38) qty = 2;
        else if (r < 0.85) qty = 3 + Math.floor(rand() * 6);
        else qty = 10 + Math.floor(rand() * 4);
        // Ensure flagship demo cases (e.g. Clifton 11 US 9 in Jakarta/Bandung) have realistic stock
        if (p.id === "clifton-11" && sz === 9 && si < 6 && qty === 0) qty = 4;
        if (p.id === "kawana-2" && sz === 8 && si < 4 && qty === 0) qty = 3;
        inv[p.id][store.id][String(sz)] = qty;
      }
    }
  }
  return inv;
}

function buildSeedUsers() {
  return {
    dimas: {
      id: "dimas",
      name: "Dimas Pratama",
      email: "dimas.pratama@example.com",
      city: "Jakarta Pusat",
      age: 28,
      personaNote: "Senior Marketing Executive · Runs 3–4×/week & gym"
    },
    sari: {
      id: "sari",
      name: "Sari Wulandari",
      email: "sari.wulandari@example.com",
      city: "Bandung",
      age: 26,
      personaNote: "Regular gym-goer · Comfort & studio durability"
    }
  };
}

function buildSeedOrders() {
  return [
    {
      id: "HK-48210",
      userId: "dimas",
      items: [
        { productId: "bondi-9", name: "Bondi 9", size: 9, width: "regular", color: "Midnight Navy", qty: 1, price: 2239200 }
      ],
      subtotal: 2239200,
      discount: 0,
      shippingFee: 0,
      total: 2239200,
      fulfilment: "delivery",
      storeId: null,
      paymentMethod: "QRIS",
      status: "Delivered",
      timeline: ["Paid", "Packed", "Shipped", "Delivered"],
      createdAt: "2026-10-14T09:30:00.000Z"
    },
    {
      id: "HK-51904",
      userId: "dimas",
      items: [
        { productId: "clifton-11", name: "Clifton 11", size: 9, width: "regular", color: "Cosmic Grey", qty: 1, price: 2079200 }
      ],
      subtotal: 2079200,
      discount: 0,
      shippingFee: 0,
      total: 2079200,
      fulfilment: "pickup",
      storeId: "grand-indonesia",
      paymentMethod: "QRIS",
      status: "Collected",
      timeline: ["Paid", "Ready for pick-up", "Collected"],
      createdAt: "2026-11-08T11:15:00.000Z"
    },
    {
      id: "HK-60318",
      userId: "sari",
      items: [
        { productId: "kawana-2", name: "Kawana 2", size: 8, width: "regular", color: "Mint Pulse", qty: 1, price: 2199000 }
      ],
      subtotal: 2199000,
      discount: 0,
      shippingFee: 0,
      total: 2199000,
      fulfilment: "delivery",
      storeId: null,
      paymentMethod: "Credit / debit card",
      status: "Delivered",
      timeline: ["Paid", "Packed", "Shipped", "Delivered"],
      createdAt: "2026-11-12T14:20:00.000Z"
    }
  ];
}

function buildSeedPoints() {
  return {
    dimas: {
      balance: 235,
      ledger: [
        { id: "pt-1", delta: 111, reason: "Order HK-48210 (Bondi 9)", createdAt: "2026-10-14T09:31:00.000Z" },
        { id: "pt-2", delta: 104, reason: "Order HK-51904 (Clifton 11)", createdAt: "2026-11-08T11:16:00.000Z" },
        { id: "pt-3", delta: 20, reason: "Completed running profile onboarding", createdAt: "2026-11-09T08:00:00.000Z" }
      ],
      badges: ["profile-pro", "loyal-laces"],
      vouchers: []
    },
    sari: {
      balance: 109,
      ledger: [
        { id: "pt-s1", delta: 109, reason: "Order HK-60318 (Kawana 2)", createdAt: "2026-11-12T14:22:00.000Z" }
      ],
      badges: [],
      vouchers: []
    }
  };
}

function buildSeedProfiles() {
  // Initial 12-dim vector for Dimas: road + plush + longRun + light/medium cushion
  // [cushion/5, response/5, 1-w/350, stable, road, trail, walking, gym, hiking, longRun, tempo] -> length 11 or 12 (let's match recommender 12-dim!)
  return {
    dimas: {
      explicit: {
        activities: ["road", "gym"],
        cushion: "plush",
        use: "long",
        size: 9,
        width: "regular",
        budgetMin: 1500000,
        budgetMax: 3000000,
        colors: ["Blue", "Grey"]
      },
      vector: [0.9, 0.5, 0.25, 0, 1, 0, 0.2, 0.4, 0, 1, 0.2, 0.1],
      events: [],
      dismissed: [],
      onboarded: true,
      finderDone: false
    },
    sari: {
      explicit: null,
      vector: null,
      events: [],
      dismissed: [],
      onboarded: false,
      finderDone: false
    }
  };
}

const dataCache = new Map();

export async function loadJson(path) {
  if (dataCache.has(path)) return dataCache.get(path);
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Failed to load ${path} (${res.status})`);
  const json = await res.json();
  dataCache.set(path, json);
  return json;
}

export async function ensureSeeded(force = false) {
  const meta = readKey("meta");
  if (!force && meta && meta.schemaVersion === SCHEMA_VERSION) return;

  const [products, stores, reviews] = await Promise.all([
    loadJson("./assets/js/data/products.json"),
    loadJson("./assets/js/data/stores.json"),
    loadJson("./assets/js/data/reviews.json")
  ]);

  if (force) {
    try {
      const ls = getStorage(false);
      if (ls) {
        Object.keys(ls).forEach((k) => {
          if (k.startsWith(NS)) ls.removeItem(k);
        });
      }
      const ss = getStorage(true);
      if (ss) {
        Object.keys(ss).forEach((k) => {
          if (k.startsWith(NS)) ss.removeItem(k);
        });
      }
    } catch { /* ignore */ }
    memoryFallback.clear();
  }

  writeKey("session", { userId: null });
  writeKey("users", buildSeedUsers());
  writeKey("cart", []);
  writeKey("orders", buildSeedOrders());
  writeKey("reservations", []);
  writeKey("inventory", buildSeededInventory(products, stores));
  writeKey("reviews", reviews);
  writeKey("points", buildSeedPoints());
  writeKey("profile", buildSeedProfiles());
  writeKey("cache.summaries", {});
  writeKey("clock", { offsetMs: 0 });
  writeKey("flags", { forceOffline: false, forcePayFail: false });
  writeKey("events", []);
  writeKey("area", { name: "Jakarta Pusat", lat: -6.1754, lng: 106.8272 });
  writeKey("meta", { schemaVersion: SCHEMA_VERSION, seededAt: new Date().toISOString() });
  emit("reset", { forced: force });
}

export function getNowMs() {
  const clock = readKey("clock", { offsetMs: 0 });
  return Date.now() + (Number(clock?.offsetMs) || 0);
}

export function getSessionUser() {
  const session = readKey("session", { userId: null });
  if (!session?.userId) return null;
  const users = readKey("users", {});
  return users[session.userId] || null;
}

export function getFlags() {
  return readKey("flags", { forceOffline: false, forcePayFail: false });
}

export function setFlag(name, value) {
  const flags = getFlags();
  flags[name] = !!value;
  writeKey("flags", flags);
}

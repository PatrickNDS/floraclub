/**
 * Floractive Club — Servidor Local + Proxy de Integração com a API da Tray
 * Execução: node server-tray.js
 * Zero dependências externas (Node.js nativo).
 */
const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const zlib = require("zlib");

const ROOT_DIR = __dirname;
const TOKENS_FILE = process.env.TRAY_TOKENS_FILE
  ? path.resolve(process.env.TRAY_TOKENS_FILE)
  : path.join(ROOT_DIR, "tray-tokens.json");

// 1. Carregar .env se existir
function loadEnvFile() {
  const envPath = path.join(ROOT_DIR, ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}
loadEnvFile();

const PORT = Number(process.env.PORT || 8080);
const CLUB_DATA_FILE = process.env.CLUB_DATA_FILE
  ? path.resolve(process.env.CLUB_DATA_FILE)
  : path.join(path.dirname(TOKENS_FILE), "club-membros.json");
const CLUB_ADMIN_KEY = (process.env.CLUB_ADMIN_KEY || "").trim();
const DEFAULT_TRAY_CLUB_PROFILE_ID = (process.env.TRAY_CLUB_PROFILE_ID || "").trim();
const ACADEMY_DATA_FILE = process.env.ACADEMY_DATA_FILE
  ? path.resolve(process.env.ACADEMY_DATA_FILE)
  : path.join(path.dirname(TOKENS_FILE), "academy-aulas.json");

function loadAcademyData() {
  try {
    if (fs.existsSync(ACADEMY_DATA_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(ACADEMY_DATA_FILE, "utf8"));
      if (parsed && Array.isArray(parsed.modules)) {
        return {
          modules: parsed.modules,
          updatedAt: parsed.updatedAt || null
        };
      }
    }
  } catch (_) {}
  return { modules: [], updatedAt: null };
}

let academyData = loadAcademyData();

function saveAcademyData() {
  try {
    fs.mkdirSync(path.dirname(ACADEMY_DATA_FILE), { recursive: true });
    fs.writeFileSync(ACADEMY_DATA_FILE, JSON.stringify(academyData, null, 2));
  } catch (_) {}
}

function createDefaultClubData() {
  return {
    settings: {
      trayClubProfileId: DEFAULT_TRAY_CLUB_PROFILE_ID,
      minFirstOrderValue: 0,
      allowTestUsers: process.env.ALLOW_DEMO_LOGIN !== "false"
    },
    members: []
  };
}

function loadClubData() {
  try {
    if (fs.existsSync(CLUB_DATA_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(CLUB_DATA_FILE, "utf8"));
      const parsedSettings = (parsed && parsed.settings) || {};
      return {
        settings: {
          trayClubProfileId: parsedSettings.trayClubProfileId || DEFAULT_TRAY_CLUB_PROFILE_ID,
          minFirstOrderValue: Math.max(0, Number(parsedSettings.minFirstOrderValue) || 0),
          allowTestUsers:
            typeof parsedSettings.allowTestUsers === "boolean"
              ? parsedSettings.allowTestUsers
              : process.env.ALLOW_DEMO_LOGIN !== "false"
        },
        members: Array.isArray(parsed && parsed.members) ? parsed.members : []
      };
    }
  } catch (_) {}
  return createDefaultClubData();
}

function isMemberAcademyActive(member) {
  return Boolean(member && (member.status === "ativo" || member.status === "aprovado"));
}

function isMemberPedidosAllowed(member) {
  return Boolean(member && (member.status === "aguardando_compra" || isMemberAcademyActive(member)));
}

let clubData = loadClubData();

function saveClubData() {
  try {
    fs.mkdirSync(path.dirname(CLUB_DATA_FILE), { recursive: true });
    fs.writeFileSync(CLUB_DATA_FILE, JSON.stringify(clubData, null, 2));
  } catch (_) {}
}

function isAdminAuthorized(req) {
  if (!CLUB_ADMIN_KEY) return false;
  const headerKey = String(req.headers["x-admin-key"] || "").trim();
  const a = Buffer.from(headerKey, "utf8");
  const b = Buffer.from(CLUB_ADMIN_KEY, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function cleanDigits(val) {
  return String(val || "").replace(/\D/g, "");
}

function generateAccessCode() {
  return "FLC-" + crypto.randomBytes(2).toString("hex").toUpperCase();
}

// Estado dos tokens OAuth da Tray
let trayAuth = {
  storeUrl: (process.env.TRAY_STORE_URL || "https://www.floractiveshop.com.br").replace(/\/$/, ""),
  apiAddress: (process.env.TRAY_API_ADDRESS || "").replace(/\/$/, ""),
  storeId: process.env.TRAY_STORE_ID || "",
  consumerKey: process.env.TRAY_CONSUMER_KEY || "",
  consumerSecret: process.env.TRAY_CONSUMER_SECRET || "",
  callbackUrl: process.env.TRAY_CALLBACK_URL || `http://127.0.0.1:${PORT}/api/tray/callback`,
  accessToken: process.env.TRAY_ACCESS_TOKEN || "",
  refreshToken: process.env.TRAY_REFRESH_TOKEN || "",
  expiresAt: null
};

if (fs.existsSync(TOKENS_FILE)) {
  try {
    const saved = JSON.parse(fs.readFileSync(TOKENS_FILE, "utf8"));
    trayAuth = { ...trayAuth, ...saved };
  } catch (_) {}
}

function saveTokens() {
  try {
    fs.mkdirSync(path.dirname(TOKENS_FILE), { recursive: true });
    fs.writeFileSync(
      TOKENS_FILE,
      JSON.stringify(
        {
          apiAddress: trayAuth.apiAddress,
          storeId: trayAuth.storeId,
          accessToken: trayAuth.accessToken,
          refreshToken: trayAuth.refreshToken,
          expiresAt: trayAuth.expiresAt
        },
        null,
        2
      )
    );
  } catch (_) {}
}

function parseTrayExpiration(str) {
  if (typeof str === "string" && /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}/.test(str.trim())) {
    const iso = str.trim().replace(/\s+/, "T") + "-03:00";
    const ts = Date.parse(iso);
    if (!Number.isNaN(ts)) return ts;
  }
  return Date.now() + 2.8 * 60 * 60 * 1000;
}

// 2. Utilitários HTTP/JSON
const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".mp4": "video/mp4",
  ".webp": "image/webp"
};

const COMPRESSIBLE_EXTS = new Set([".html", ".css", ".js", ".json", ".svg"]);

function pickEncoding(req) {
  const accept = String(req.headers["accept-encoding"] || "").toLowerCase();
  if (/\bbr\b/.test(accept)) return "br";
  if (/\bgzip\b/.test(accept)) return "gzip";
  return null;
}

function sendCompressed(req, res, status, headers, buffer) {
  const outHeaders = { ...headers, Vary: "Accept-Encoding" };
  const encoding = buffer.length >= 1024 ? pickEncoding(req) : null;

  const finish = (body, enc) => {
    if (enc) outHeaders["Content-Encoding"] = enc;
    outHeaders["Content-Length"] = body.length;
    res.writeHead(status, outHeaders);
    if (req.method === "HEAD") return res.end();
    res.end(body);
  };

  if (encoding === "br") {
    return zlib.brotliCompress(
      buffer,
      { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 } },
      (err, compressed) => finish(err ? buffer : compressed, err ? null : "br")
    );
  }
  if (encoding === "gzip") {
    return zlib.gzip(buffer, (err, compressed) =>
      finish(err ? buffer : compressed, err ? null : "gzip")
    );
  }
  return finish(buffer, null);
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store, no-cache, must-revalidate"
  });
  res.end(JSON.stringify(data));
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 2e6) reject(new Error("Payload muito grande"));
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(new Error("JSON inválido"));
      }
    });
    req.on("error", reject);
  });
}

const TRAY_MAX_REQUESTS_PER_MINUTE = 180;
const TRAY_RATE_WINDOW_MS = 60_000;
const trayRequestTimestamps = [];
let trayRateQueue = Promise.resolve();

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function acquireTrayRateLimitSlot() {
  const job = trayRateQueue.then(async () => {
    while (true) {
      const now = Date.now();
      while (trayRequestTimestamps.length > 0 && now - trayRequestTimestamps[0] >= TRAY_RATE_WINDOW_MS) {
        trayRequestTimestamps.shift();
      }
      if (trayRequestTimestamps.length < TRAY_MAX_REQUESTS_PER_MINUTE) {
        trayRequestTimestamps.push(now);
        return;
      }
      const waitMs = Math.max(25, trayRequestTimestamps[0] + TRAY_RATE_WINDOW_MS - now + 25);
      await sleep(waitMs);
    }
  });
  trayRateQueue = job.catch(() => {});
  return job;
}

function sendTrayHttpsRequest(method, fullUrl, bodyObj = null) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(fullUrl);
    const bodyStr = bodyObj ? JSON.stringify(bodyObj) : null;
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port || 443,
      path: urlObj.pathname + urlObj.search,
      method,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json"
      }
    };
    if (bodyStr) {
      options.headers["Content-Length"] = Buffer.byteLength(bodyStr);
    }

    const req = https.request(options, (res) => {
      let data = "";
      res.on("data", (c) => (data += c));
      res.on("end", () => {
        let parsed = data;
        try {
          parsed = data ? JSON.parse(data) : {};
        } catch (_) {}
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(parsed);
        } else {
          const msg = (parsed && (parsed.message || parsed.error)) || `HTTP ${res.statusCode}`;
          const err = new Error(`Tray API (${res.statusCode}): ${msg}`);
          err.statusCode = res.statusCode;
          err.retryAfter = res.headers["retry-after"];
          reject(err);
        }
      });
    });
    req.on("error", reject);
    if (bodyStr) req.write(bodyStr);
    req.end();
  });
}

async function requestTray(method, fullUrl, bodyObj = null, attempt = 0) {
  await acquireTrayRateLimitSlot();
  try {
    return await sendTrayHttpsRequest(method, fullUrl, bodyObj);
  } catch (err) {
    if (err && err.statusCode === 429 && attempt < 2) {
      const retrySec = Number(err.retryAfter);
      const delayMs = !Number.isNaN(retrySec) && retrySec > 0 ? retrySec * 1000 : 1500 * (attempt + 1);
      await sleep(delayMs);
      return requestTray(method, fullUrl, bodyObj, attempt + 1);
    }
    throw err;
  }
}

let refreshTokenPromise = null;

async function refreshTrayAccessToken() {
  if (!trayAuth.apiAddress || !trayAuth.refreshToken) {
    throw new Error("Refresh token da Tray indisponível.");
  }
  if (!refreshTokenPromise) {
    refreshTokenPromise = (async () => {
      const refreshed = await requestTray(
        "GET",
        `${trayAuth.apiAddress}/auth?refresh_token=${encodeURIComponent(trayAuth.refreshToken)}`
      );
      trayAuth.accessToken = refreshed.access_token;
      trayAuth.refreshToken = refreshed.refresh_token || trayAuth.refreshToken;
      trayAuth.storeId = refreshed.store_id ? String(refreshed.store_id) : trayAuth.storeId;
      trayAuth.expiresAt = parseTrayExpiration(refreshed.date_expiration_access_token);
      saveTokens();
      return trayAuth.accessToken;
    })().finally(() => {
      refreshTokenPromise = null;
    });
  }
  return refreshTokenPromise;
}

async function ensureValidAccessToken(forceRefresh = false) {
  if (!trayAuth.apiAddress || !trayAuth.accessToken) {
    throw new Error("Tray não autenticada. Configure o .env e acesse /api/tray/auth.");
  }
  const nearExpiry = trayAuth.expiresAt && Date.now() > trayAuth.expiresAt - 120_000;
  if ((forceRefresh || nearExpiry) && trayAuth.refreshToken) {
    return refreshTrayAccessToken();
  }
  return trayAuth.accessToken;
}

async function requestTrayAuthed(method, buildPathFn, bodyObj = null) {
  let token = await ensureValidAccessToken(false);
  try {
    return await requestTray(method, buildPathFn(token), bodyObj);
  } catch (err) {
    if (err && err.statusCode === 401 && trayAuth.refreshToken) {
      token = await ensureValidAccessToken(true);
      return requestTray(method, buildPathFn(token), bodyObj);
    }
    throw err;
  }
}

async function listTrayCustomerProfiles() {
  const data = await requestTrayAuthed(
    "GET",
    (token) => `${trayAuth.apiAddress}/customers/profiles?access_token=${encodeURIComponent(token)}`
  );
  const rawList = [];
  if (Array.isArray(data && data.CustomerProfiles)) {
    rawList.push(...data.CustomerProfiles);
  } else if (Array.isArray(data && data.CustomerProfile)) {
    rawList.push(...data.CustomerProfile);
  } else if (data && data.CustomerProfile && typeof data.CustomerProfile === "object") {
    rawList.push(data.CustomerProfile);
  } else if (Array.isArray(data)) {
    rawList.push(...data);
  }
  return rawList
    .map((entry) => {
      const p = (entry && entry.CustomerProfile) || entry;
      if (!p || !p.id) return null;
      return {
        id: String(p.id),
        name: String(p.name || `Grupo #${p.id}`),
        status: String(p.status || "1")
      };
    })
    .filter(Boolean);
}

function extractTrayCustomerId(resData) {
  if (!resData) return "";
  if (resData.id) return String(resData.id);
  if (resData.Customer && resData.Customer.id) return String(resData.Customer.id);
  if (Array.isArray(resData.Customers) && resData.Customers[0]) {
    const c = resData.Customers[0].Customer || resData.Customers[0];
    if (c && c.id) return String(c.id);
  }
  return "";
}

async function syncMemberToTray(member, profileId) {
  const docClean = cleanDigits(member.documento);
  const emailTrim = String(member.email || "").trim().toLowerCase();
  const isPj = docClean.length > 11;

  let existingId = "";
  if (docClean) {
    const docParam = isPj ? `cnpj=${encodeURIComponent(docClean)}` : `cpf=${encodeURIComponent(docClean)}`;
    try {
      const byDoc = await requestTrayAuthed(
        "GET",
        (token) => `${trayAuth.apiAddress}/customers?access_token=${encodeURIComponent(token)}&${docParam}`
      );
      existingId = extractTrayCustomerId(byDoc);
    } catch (_) {}
  }

  if (!existingId && emailTrim) {
    try {
      const byEmail = await requestTrayAuthed(
        "GET",
        (token) =>
          `${trayAuth.apiAddress}/customers?access_token=${encodeURIComponent(token)}&email=${encodeURIComponent(emailTrim)}`
      );
      existingId = extractTrayCustomerId(byEmail);
    } catch (_) {}
  }

  const [city = "", stateRaw = ""] = String(member.cidade_uf || "")
    .split("/")
    .map((s) => s.trim());
  const state = stateRaw.slice(0, 2).toUpperCase();
  const cellphone = cleanDigits(member.whatsapp);
  const cleanProfileId = String(profileId || "").trim();

  const customerFields = {
    name: String(member.nome || "").trim(),
    email: emailTrim,
    type: isPj ? "1" : "0"
  };
  if (cellphone) customerFields.cellphone = cellphone;
  if (city) customerFields.city = city;
  if (state) customerFields.state = state;
  if (isPj) {
    customerFields.cnpj = docClean;
    customerFields.company_name = String(member.salao || member.nome || "").trim();
  } else if (docClean) {
    customerFields.cpf = docClean;
  }
  if (cleanProfileId) {
    customerFields.profile_id = cleanProfileId;
  }

  if (existingId) {
    await requestTrayAuthed(
      "PUT",
      (token) =>
        `${trayAuth.apiAddress}/customers/${encodeURIComponent(existingId)}?access_token=${encodeURIComponent(token)}`,
      { Customer: customerFields }
    );
    return {
      action: "updated",
      trayCustomerId: existingId,
      profileId: cleanProfileId
    };
  }

  const created = await requestTrayAuthed(
    "POST",
    (token) => `${trayAuth.apiAddress}/customers?access_token=${encodeURIComponent(token)}`,
    { Customer: customerFields }
  );
  return {
    action: "created",
    trayCustomerId: extractTrayCustomerId(created),
    profileId: cleanProfileId
  };
}

async function checkTrayFirstPurchase(member) {
  let customerId = String(member.trayCustomerId || "").trim();
  const docClean = cleanDigits(member.documento);
  const emailTrim = String(member.email || "").trim().toLowerCase();
  const isPj = docClean.length > 11;

  if (!customerId && docClean) {
    try {
      const docParam = isPj ? `cnpj=${encodeURIComponent(docClean)}` : `cpf=${encodeURIComponent(docClean)}`;
      const byDoc = await requestTrayAuthed(
        "GET",
        (token) => `${trayAuth.apiAddress}/customers?access_token=${encodeURIComponent(token)}&${docParam}`
      );
      customerId = extractTrayCustomerId(byDoc);
    } catch (_) {}
  }

  if (!customerId && emailTrim) {
    try {
      const byEmail = await requestTrayAuthed(
        "GET",
        (token) => `${trayAuth.apiAddress}/customers?access_token=${encodeURIComponent(token)}&email=${encodeURIComponent(emailTrim)}`
      );
      customerId = extractTrayCustomerId(byEmail);
    } catch (_) {}
  }

  const data = await requestTrayAuthed("GET", (token) => {
    const base = `${trayAuth.apiAddress}/orders?access_token=${encodeURIComponent(token)}&sort=id_desc`;
    return customerId ? `${base}&customer_id=${encodeURIComponent(customerId)}&limit=20` : `${base}&limit=50`;
  });

  const rawOrders = [];
  if (Array.isArray(data && data.Orders)) rawOrders.push(...data.Orders);
  else if (Array.isArray(data && data.Order)) rawOrders.push(...data.Order);
  else if (data && data.Order && typeof data.Order === "object") rawOrders.push(data.Order);
  else if (Array.isArray(data)) rawOrders.push(...data);

  const minVal = Math.max(0, Number(clubData.settings.minFirstOrderValue) || 0);
  const orders = rawOrders
    .map((entry) => (entry && entry.Order) || entry)
    .filter((o) => {
      if (!o || typeof o !== "object") return false;
      if (customerId) return true;
      const cust = o.Customer || o.customer || {};
      const oEmail = String(cust.email || o.customer_email || "").trim().toLowerCase();
      const oDoc = cleanDigits(cust.cpf || cust.cnpj || o.cpf || o.cnpj || "");
      return Boolean((emailTrim && oEmail && oEmail === emailTrim) || (docClean && oDoc && oDoc === docClean));
    });

  const paidOrder = orders.find((order) => {
    const statusStr = String(order.status || "").toLowerCase();
    const isBad = /cancel|recus|estorn|aguard|pendent|aberto/.test(statusStr);
    if (isBad) return false;
    const payDate = String(order.payment_date || "").trim();
    const hasPayDate = Boolean(payDate && !payDate.startsWith("0000-00-00"));
    const isPaidStatus = /pago|aprov|envi|entreg|fatur|finaliz|conclu/.test(statusStr);
    const totalNum = Number(String(order.total || 0).replace(",", ".")) || 0;
    return (hasPayDate || isPaidStatus) && totalNum >= minVal;
  });

  if (!paidOrder) {
    return {
      confirmed: false,
      message: minVal > 0
        ? `Nenhum pedido pago a partir de R$ ${minVal.toFixed(2).replace(".", ",")} encontrado na Tray para este cadastro.`
        : "Nenhum pedido pago encontrado na Tray ainda para este cadastro."
    };
  }

  const orderTotal = Number(String(paidOrder.total || 0).replace(",", ".")) || 0;
  member.status = "ativo";
  member.firstPurchaseConfirmed = true;
  member.firstOrderId = String(paidOrder.id || "");
  member.firstOrderTotal = orderTotal;
  member.firstOrderStatus = String(paidOrder.status || "Pago");
  member.firstPurchaseConfirmedAt = new Date().toISOString();
  if (customerId && !member.trayCustomerId) member.trayCustomerId = customerId;
  saveClubData();

  return {
    confirmed: true,
    message: `Pedido #${member.firstOrderId} confirmado! Floractive Academy liberada.`,
    order: {
      id: member.firstOrderId,
      total: orderTotal,
      status: member.firstOrderStatus,
      date: String(paidOrder.payment_date || paidOrder.date || "")
    }
  };
}

// 3. Cache do catálogo público da Floractive Shop
let catalogCache = {
  updatedAt: 0,
  products: []
};

function formatCategoryFromSlug(slug) {
  if (!slug || !slug.includes("/")) return "Floractive Shop";
  const seg = slug.split("/")[0].replace(/-/g, " ").trim();
  const map = {
    tratamento: "Tratamento & Alisamento",
    "home care": "Home Care",
    "home-care": "Home Care",
    finalizadores: "Finalizadores",
    coloracao: "Coloração & Descoloração",
    descoloracao: "Coloração & Descoloração",
    reconstrucao: "Reconstrução",
    lavatorio: "Lavatório",
    kits: "Kits & Combos"
  };
  const key = slug.split("/")[0].toLowerCase();
  return map[key] || seg.replace(/\b\w/g, (c) => c.toUpperCase());
}

async function fetchPublicFloractiveCatalog() {
  const now = Date.now();
  if (catalogCache.products.length > 0 && now - catalogCache.updatedAt < 15 * 60 * 1000) {
    return catalogCache.products;
  }

  const baseShop = trayAuth.storeUrl || "https://www.floractiveshop.com.br";
  const allProducts = [];
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages && page <= 10) {
    const data = await requestTray(
      "GET",
      `${baseShop}/web_api/products?limit=50&page=${page}`
    );
    const paging = data.paging || {};
    const total = Number(paging.total || 0);
    const limit = Number(paging.limit || 50);
    totalPages = Math.max(1, Math.ceil(total / limit));

    for (const entry of data.Products || []) {
      const p = entry.Product || entry;
      const basePrice = parseFloat(p.price) || 0;
      const promoPrice = parseFloat(p.promotional_price) || 0;
      const retailPrice = promoPrice > 0 && promoPrice < basePrice ? promoPrice : basePrice;
      const disponivel = p.available === "1" && p.available_for_purchase !== "0" && retailPrice > 0;

      const imgObj = Array.isArray(p.ProductImage) && p.ProductImage[0] ? p.ProductImage[0] : null;
      const imageUrl = imgObj ? (imgObj.https || imgObj.http || "") : "";
      const metaDesc = Array.isArray(p.metatag)
        ? (p.metatag.find((m) => m.type === "description") || {}).content || ""
        : "";

      allProducts.push({
        id: "tray-" + p.id,
        trayProductId: String(p.id),
        nome: p.name,
        categoria: formatCategoryFromSlug(p.slug),
        descricao: (metaDesc || "Produto oficial Floractive Shop").slice(0, 110),
        imagem: imageUrl,
        urlLoja: p.url ? (p.url.https || p.url.http || "") : "",
        hasVariation: p.has_variation === "1",
        defaultVariantId: Array.isArray(p.Variant) && p.Variant[0] ? String(p.Variant[0].id) : "0",
        disponivel,
        precoVarejo: retailPrice,
        precoClub: retailPrice > 0 ? Number((retailPrice * 0.6).toFixed(2)) : 0
      });
    }
    page++;
  }

  catalogCache = { updatedAt: now, products: allProducts };
  return allProducts;
}

// 4. Rotas da API
async function handleApi(req, res, urlPath, searchParams) {
  // Status da integração
  if (req.method === "GET" && urlPath === "/api/tray/status") {
    return sendJson(res, 200, {
      cartReady: true,
      storeUrl: trayAuth.storeUrl,
      storeId: trayAuth.storeId || null,
      configured: Boolean(trayAuth.consumerKey && trayAuth.consumerSecret && trayAuth.apiAddress),
      hasAccessToken: Boolean(trayAuth.accessToken),
      apiAddress: trayAuth.apiAddress || null
    });
  }

  const normalizeTrayUrl = (raw, fallback = "") => {
    const val = String(raw || fallback || "").trim().replace(/\/+$/, "");
    if (!val) return "";
    return /^https?:\/\//i.test(val) ? val : `https://${val}`;
  };

  // Etapa 1 OAuth: Redireciona lojista para autorizar o App na Tray
  if (req.method === "GET" && urlPath === "/api/tray/auth") {
    if (!trayAuth.consumerKey) {
      return sendJson(res, 400, { error: "Defina TRAY_CONSUMER_KEY no .env antes de autenticar." });
    }
    const storeBase = normalizeTrayUrl(searchParams.get("url"), trayAuth.storeUrl);
    const authUrl = `${storeBase}/auth.php?response_type=code&consumer_key=${encodeURIComponent(
      trayAuth.consumerKey
    )}&callback=${encodeURIComponent(trayAuth.callbackUrl)}`;
    res.writeHead(302, { Location: authUrl });
    return res.end();
  }

  // Etapa 2 e 3 OAuth: Entrada via Meus Aplicativos (sem code) OU retorno com code + api_address
  if (req.method === "GET" && urlPath === "/api/tray/callback") {
    const code = searchParams.get("code");
    if (!code) {
      if (!trayAuth.consumerKey) {
        return sendJson(res, 400, { error: "Defina TRAY_CONSUMER_KEY no Ambiente antes de autenticar." });
      }
      const storeBase = normalizeTrayUrl(searchParams.get("url"), trayAuth.storeUrl);
      const authUrl = `${storeBase}/auth.php?response_type=code&consumer_key=${encodeURIComponent(
        trayAuth.consumerKey
      )}&callback=${encodeURIComponent(trayAuth.callbackUrl)}`;
      const safeHref = authUrl.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
      const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <title>Conectar Floractive Club à Tray</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background:#f8f5f1; color:#2b1c14; display:flex; align-items:center; justify-content:center; min-height:100vh; margin:0; padding:24px; }
    .box { max-width:440px; background:#fff; border:1px solid #e3d6ca; border-radius:12px; padding:28px; text-align:center; }
    a.btn { display:inline-block; margin-top:16px; padding:12px 20px; border-radius:999px; background:#4B3122; color:#EAD8CA; text-decoration:none; font-weight:600; font-size:14px; }
  </style>
</head>
<body>
  <div class="box">
    <h2 style="margin:0 0 8px;font-size:18px;">Autorizar integração Floractive Club</h2>
    <p style="margin:0;font-size:14px;color:#5c4a3f;">Redirecionando para a autorização oficial na Tray...</p>
    <a class="btn" target="_top" href="${safeHref}">Autorizar aplicativo na Tray →</a>
  </div>
  <script>
    try { (window.top || window).location.href = ${JSON.stringify(authUrl)}; } catch (_) { window.location.href = ${JSON.stringify(authUrl)}; }
  </script>
</body>
</html>`;
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
      return res.end(html);
    }

    const apiAddress = normalizeTrayUrl(
      searchParams.get("api_address"),
      trayAuth.apiAddress || `${trayAuth.storeUrl}/web_api`
    );
    if (!apiAddress) {
      return sendJson(res, 400, { error: "Parâmetro api_address ausente no callback." });
    }
    try {
      const tokenRes = await requestTray("POST", `${apiAddress}/auth`, {
        consumer_key: trayAuth.consumerKey,
        consumer_secret: trayAuth.consumerSecret,
        code
      });
      trayAuth.apiAddress = normalizeTrayUrl(tokenRes.api_host, apiAddress);
      trayAuth.storeId = tokenRes.store_id
        ? String(tokenRes.store_id)
        : searchParams.get("store") || trayAuth.storeId;
      trayAuth.accessToken = tokenRes.access_token;
      trayAuth.refreshToken = tokenRes.refresh_token;
      trayAuth.expiresAt = parseTrayExpiration(tokenRes.date_expiration_access_token);
      saveTokens();

      res.writeHead(302, { Location: "/pedidos.html?tray=connected" });
      return res.end();
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  // Listar produtos reais da Floractive Shop (público via web_api/products)
  if (req.method === "GET" && urlPath === "/api/tray/produtos") {
    try {
      if (searchParams.get("refresh") === "1") {
        catalogCache.updatedAt = 0;
      }
      const products = await fetchPublicFloractiveCatalog();
      let sourceHost = "floractiveshop.com.br";
      try {
        sourceHost = new URL(trayAuth.storeUrl).hostname;
      } catch (_) {}
      const payload = Buffer.from(
        JSON.stringify({
          source: sourceHost,
          total: products.length,
          products
        }),
        "utf8"
      );
      return sendCompressed(req, res, 200, { "Content-Type": "application/json; charset=utf-8" }, payload);
    } catch (err) {
      return sendJson(res, 503, { error: err.message });
    }
  }

  // Gerar Carrinho Oficial na Tray (POST /carts)
  if (req.method === "POST" && urlPath === "/api/tray/gerar-pedido") {
    try {
      const body = await readRequestBody(req);
      const items = Array.isArray(body.items) ? body.items : [];
      if (items.length === 0) {
        return sendJson(res, 400, { error: "Nenhum item informado no pedido." });
      }

      const cartApiBase = (trayAuth.apiAddress || `${trayAuth.storeUrl}/web_api`).replace(/\/$/, "");
      const sessionId = crypto.randomBytes(12).toString("hex");
      let cartUrl = "";
      for (const item of items) {
        const cartRes = await requestTray(
          "POST",
          `${cartApiBase}/carts`,
          {
            Cart: {
              session_id: sessionId,
              product_id: String(item.trayProductId),
              variant_id: String(item.variantId || "0"),
              quantity: String(item.quantity)
            }
          }
        );
        if (cartRes && cartRes.cart_url) {
          cartUrl = String(cartRes.cart_url);
        }
      }
      const checkoutUrl = cartUrl
        ? cartUrl.replace(/^http:\/\//i, "https://")
        : `${trayAuth.storeUrl}/checkout/cart?session_id=${sessionId}`;
      return sendJson(res, 200, {
        orderId: "CART-" + sessionId.slice(0, 8).toUpperCase(),
        status: "CARRINHO CRIADO NA TRAY",
        sessionId,
        paymentUrl: checkoutUrl,
        message: "Itens enviados ao carrinho oficial da Tray. Clique em 'Ir para Checkout Oficial' para concluir o pedido."
      });
    } catch (err) {
      return sendJson(res, 503, { error: err.message });
    }
  }

  // ------------------------------------------------------------------------
  // Rotas do Floractive Club (Inscrição pública, Login de Membros & Admin)
  // ------------------------------------------------------------------------
  if (req.method === "POST" && urlPath === "/api/club/inscricoes") {
    try {
      const body = await readRequestBody(req);
      const nome = String(body.nome || "").trim();
      const email = String(body.email || "").trim().toLowerCase();
      const documento = String(body.documento || "").trim();
      if (!nome || !email || !documento) {
        return sendJson(res, 400, { error: "Informe nome, e-mail e CPF/CNPJ." });
      }

      const docClean = cleanDigits(documento);
      const existing = clubData.members.find(
        (m) =>
          (email && m.email && m.email.toLowerCase() === email) ||
          (docClean && cleanDigits(m.documento) === docClean)
      );

      if (existing) {
        existing.nome = nome;
        existing.salao = String(body.salao || existing.salao || "").trim();
        existing.documento = documento;
        existing.cidade_uf = String(body.cidade_uf || existing.cidade_uf || "").trim();
        existing.whatsapp = String(body.whatsapp || existing.whatsapp || "").trim();
        existing.email = email;
        existing.instagram = String(body.instagram || existing.instagram || "").trim();
        existing.tempo_atuacao = String(body.tempo_atuacao || existing.tempo_atuacao || "").trim();
        existing.usa_floractive = String(body.usa_floractive || existing.usa_floractive || "").trim();
        existing.compromisso_conteudo = String(
          body.compromisso_conteudo || existing.compromisso_conteudo || ""
        ).trim();
        existing.interesses = Array.isArray(body.interesses) ? body.interesses : existing.interesses || [];
        existing.detalhes = String(body.detalhes || existing.detalhes || "").trim();
        existing.updatedAt = new Date().toISOString();
        saveClubData();
        return sendJson(res, 200, { ok: true, id: existing.id, protocolo: existing.protocolo, status: existing.status });
      }

      const protocolo = String(body.protocolo || `FLC-${Math.floor(100000 + Math.random() * 900000)}`).trim();
      const record = {
        id: crypto.randomBytes(6).toString("hex"),
        protocolo,
        nome,
        salao: String(body.salao || "").trim(),
        documento,
        cidade_uf: String(body.cidade_uf || "").trim(),
        whatsapp: String(body.whatsapp || "").trim(),
        email,
        instagram: String(body.instagram || "").trim(),
        tempo_atuacao: String(body.tempo_atuacao || "").trim(),
        usa_floractive: String(body.usa_floractive || "").trim(),
        compromisso_conteudo: String(body.compromisso_conteudo || "").trim(),
        interesses: Array.isArray(body.interesses) ? body.interesses : [],
        detalhes: String(body.detalhes || "").trim(),
        status: "pendente",
        accessCode: "",
        trayCustomerId: "",
        trayAction: "",
        trayProfileId: "",
        traySyncedAt: null,
        trayError: "",
        createdAt: new Date().toISOString()
      };
      clubData.members.unshift(record);
      saveClubData();
      return sendJson(res, 201, { ok: true, id: record.id, protocolo: record.protocolo, status: record.status });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === "POST" && urlPath === "/api/club/login") {
    try {
      const body = await readRequestBody(req);
      const allowDemo = process.env.ALLOW_DEMO_LOGIN !== "false" && clubData.settings.allowTestUsers !== false;
      const identifier = String(body.identifier || "").trim();
      const password = String(body.password || "").trim();

      if (allowDemo) {
        const testAccounts = {
          "teste1@floraclub.com.br": {
            password: "floraclub1",
            member: {
              id: "teste-1",
              displayName: "Convidado Teste 1",
              email: "teste1@floraclub.com.br",
              salao: "Salão Teste 1",
              status: "ativo",
              academyAccess: true,
              pedidosAccess: true,
              isDemo: true
            }
          },
          "teste2@floraclub.com.br": {
            password: "floraclub2",
            member: {
              id: "teste-2",
              displayName: "Convidado Teste 2",
              email: "teste2@floraclub.com.br",
              salao: "Salão Teste 2",
              status: "ativo",
              academyAccess: true,
              pedidosAccess: true,
              isDemo: true
            }
          }
        };

        const testAccount = testAccounts[identifier.toLowerCase()];
        if (testAccount && password === testAccount.password) {
          return sendJson(res, 200, {
            ok: true,
            member: testAccount.member
          });
        }
      }

      if (!identifier || !password) {
        return sendJson(res, 400, { error: "Informe seu e-mail ou CPF/CNPJ e sua senha de acesso." });
      }

      const idLower = identifier.toLowerCase();
      const idDigits = cleanDigits(identifier);
      const match = clubData.members.find(
        (m) =>
          (m.email && m.email.toLowerCase() === idLower) ||
          (idDigits && cleanDigits(m.documento) === idDigits)
      );

      if (!match) {
        return sendJson(res, 401, { error: "Cadastro não encontrado. Solicite sua inscrição no Floractive Club." });
      }
      if (match.status === "pendente") {
        return sendJson(res, 401, {
          error: "Seu cadastro ainda está em análise pelas equipes da Floractive. Aguarde a pré-aprovação."
        });
      }
      if (!isMemberPedidosAllowed(match)) {
        return sendJson(res, 401, { error: "Este cadastro não está ativo no Floractive Club." });
      }
      if (String(match.accessCode || "").toUpperCase() !== password.toUpperCase()) {
        return sendJson(res, 401, { error: "Senha de acesso inválida." });
      }

      return sendJson(res, 200, {
        ok: true,
        member: {
          id: match.id,
          displayName: match.nome,
          email: match.email,
          salao: match.salao,
          documento: match.documento,
          status: match.status,
          academyAccess: isMemberAcademyActive(match),
          pedidosAccess: true,
          firstOrderId: match.firstOrderId || "",
          isDemo: false
        }
      });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === "POST" && urlPath === "/api/club/status") {
    try {
      const body = await readRequestBody(req);
      const allowDemo = process.env.ALLOW_DEMO_LOGIN !== "false" && clubData.settings.allowTestUsers !== false;
      const identifier = String(body.identifier || "").trim();
      const checkTray = Boolean(body.checkTray);
      const idLower = identifier.toLowerCase();

      if (allowDemo && (idLower === "teste1@floraclub.com.br" || idLower === "teste2@floraclub.com.br")) {
        return sendJson(res, 200, {
          ok: true,
          status: "ativo",
          academyAccess: true,
          pedidosAccess: true,
          firstOrderId: "",
          trayCheckMessage: ""
        });
      }

      const idDigits = cleanDigits(identifier);
      const match = clubData.members.find(
        (m) =>
          (m.email && m.email.toLowerCase() === idLower) ||
          (idDigits && cleanDigits(m.documento) === idDigits)
      );

      if (!match || !isMemberPedidosAllowed(match)) {
        return sendJson(res, 200, {
          ok: false,
          status: match ? match.status : "none",
          academyAccess: false,
          pedidosAccess: false,
          firstOrderId: "",
          trayCheckMessage: ""
        });
      }

      let trayCheckMessage = "";
      if (checkTray && match.status === "aguardando_compra") {
        try {
          const checkRes = await checkTrayFirstPurchase(match);
          trayCheckMessage = checkRes.message || "";
        } catch (err) {
          trayCheckMessage = err.message || "Ainda não foi possível validar automaticamente na Tray.";
        }
      }

      return sendJson(res, 200, {
        ok: true,
        status: match.status,
        academyAccess: isMemberAcademyActive(match),
        pedidosAccess: true,
        firstOrderId: match.firstOrderId || "",
        trayCheckMessage
      });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (req.method === "GET" && urlPath === "/api/academy/aulas") {
    return sendJson(res, 200, {
      modules: academyData.modules,
      updatedAt: academyData.updatedAt
    });
  }

  if (req.method === "GET" && urlPath === "/api/admin/status") {
    const modList = Array.isArray(academyData.modules) ? academyData.modules : [];
    const lessonTotal = modList.reduce(
      (acc, m) => acc + (Array.isArray(m && m.lessons) ? m.lessons.length : 0),
      0
    );
    return sendJson(res, 200, {
      adminConfigured: Boolean(CLUB_ADMIN_KEY),
      authorized: isAdminAuthorized(req),
      trayConnected: Boolean(trayAuth.accessToken),
      trayClubProfileId: clubData.settings.trayClubProfileId || DEFAULT_TRAY_CLUB_PROFILE_ID || "",
      minFirstOrderValue: Number(clubData.settings.minFirstOrderValue || 0),
      allowTestUsers: clubData.settings.allowTestUsers !== false,
      academyCount: { modules: modList.length, lessons: lessonTotal }
    });
  }

  if (urlPath.startsWith("/api/admin/")) {
    if (!CLUB_ADMIN_KEY) {
      return sendJson(res, 503, { error: "Defina CLUB_ADMIN_KEY nas variáveis de ambiente para ativar o painel admin." });
    }
    if (!isAdminAuthorized(req)) {
      return sendJson(res, 401, { error: "Chave de administrador inválida ou ausente." });
    }

    if (req.method === "GET" && urlPath === "/api/admin/inscricoes") {
      return sendJson(res, 200, {
        settings: clubData.settings,
        trayConnected: Boolean(trayAuth.accessToken),
        members: clubData.members
      });
    }

    if (req.method === "POST" && urlPath === "/api/admin/inscricoes") {
      try {
        const body = await readRequestBody(req);
        const nome = String(body.nome || "").trim();
        const email = String(body.email || "").trim().toLowerCase();
        const documento = String(body.documento || "").trim();
        if (!nome || !email || !documento) {
          return sendJson(res, 400, { error: "Nome, e-mail e CPF/CNPJ são obrigatórios." });
        }
        const record = {
          id: crypto.randomBytes(6).toString("hex"),
          protocolo: `FLC-${Math.floor(100000 + Math.random() * 900000)}`,
          nome,
          salao: String(body.salao || "").trim(),
          documento,
          cidade_uf: String(body.cidade_uf || "").trim(),
          whatsapp: String(body.whatsapp || "").trim(),
          email,
          instagram: String(body.instagram || "").trim(),
          tempo_atuacao: String(body.tempo_atuacao || "").trim(),
          usa_floractive: String(body.usa_floractive || "").trim(),
          compromisso_conteudo: String(body.compromisso_conteudo || "").trim(),
          interesses: [],
          detalhes: String(body.detalhes || "").trim(),
          status: "pendente",
          accessCode: "",
          trayCustomerId: "",
          trayAction: "",
          trayProfileId: "",
          traySyncedAt: null,
          trayError: "",
          createdAt: new Date().toISOString()
        };
        clubData.members.unshift(record);
        saveClubData();
        return sendJson(res, 201, { ok: true, member: record });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    if (req.method === "POST" && urlPath === "/api/admin/settings") {
      try {
        const body = await readRequestBody(req);
        if (body.trayClubProfileId !== undefined) {
          clubData.settings.trayClubProfileId = String(body.trayClubProfileId || "").trim();
        }
        if (body.minFirstOrderValue !== undefined) {
          clubData.settings.minFirstOrderValue = Math.max(0, Number(body.minFirstOrderValue) || 0);
        }
        if (body.allowTestUsers !== undefined) {
          clubData.settings.allowTestUsers = Boolean(body.allowTestUsers);
        }
        saveClubData();
        return sendJson(res, 200, { ok: true, settings: clubData.settings });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    if (req.method === "GET" && urlPath === "/api/admin/tray-profiles") {
      try {
        const profiles = await listTrayCustomerProfiles();
        return sendJson(res, 200, { profiles });
      } catch (err) {
        return sendJson(res, 503, { error: err.message });
      }
    }

    const approveMatch = urlPath.match(/^\/api\/admin\/inscricoes\/([^/]+)\/aprovar$/);
    if (req.method === "POST" && approveMatch) {
      const id = decodeURIComponent(approveMatch[1]);
      const member = clubData.members.find((m) => m.id === id);
      if (!member) return sendJson(res, 404, { error: "Cadastro não encontrado." });

      let body = {};
      try {
        body = await readRequestBody(req);
      } catch (_) {}

      const customCode = String(body.accessCode || "").trim();
      if (customCode) member.accessCode = customCode;
      if (!member.accessCode) member.accessCode = generateAccessCode();

      const mode = String(body.mode || "aguardando_compra").trim();
      if (mode === "ativo") {
        member.status = "ativo";
        member.firstPurchaseConfirmed = true;
        if (body.orderId) member.firstOrderId = String(body.orderId).trim();
        member.firstPurchaseConfirmedAt = member.firstPurchaseConfirmedAt || new Date().toISOString();
      } else {
        member.status = "aguardando_compra";
      }
      member.approvedAt = member.approvedAt || new Date().toISOString();

      const activeProfileId =
        String(body.profileId || "").trim() ||
        clubData.settings.trayClubProfileId ||
        DEFAULT_TRAY_CLUB_PROFILE_ID;

      try {
        const syncRes = await syncMemberToTray(member, activeProfileId);
        member.trayCustomerId = syncRes.trayCustomerId;
        member.trayAction = syncRes.action;
        member.trayProfileId = syncRes.profileId;
        member.traySyncedAt = new Date().toISOString();
        member.trayError = "";
      } catch (err) {
        member.trayError = err.message || "Erro ao sincronizar com a Tray.";
      }

      saveClubData();
      return sendJson(res, 200, { ok: true, member });
    }

    const confirmOrderMatch = urlPath.match(/^\/api\/admin\/inscricoes\/([^/]+)\/confirmar-compra$/);
    if (req.method === "POST" && confirmOrderMatch) {
      const id = decodeURIComponent(confirmOrderMatch[1]);
      const member = clubData.members.find((m) => m.id === id);
      if (!member) return sendJson(res, 404, { error: "Cadastro não encontrado." });

      let body = {};
      try {
        body = await readRequestBody(req);
      } catch (_) {}

      if (!member.accessCode) member.accessCode = generateAccessCode();
      member.status = "ativo";
      member.approvedAt = member.approvedAt || new Date().toISOString();
      member.firstPurchaseConfirmed = true;
      member.firstOrderId = String(body.orderId || member.firstOrderId || "").trim();
      if (body.orderTotal !== undefined) {
        member.firstOrderTotal = Math.max(0, Number(body.orderTotal) || 0);
      }
      member.firstPurchaseConfirmedAt = new Date().toISOString();
      saveClubData();
      return sendJson(res, 200, { ok: true, member });
    }

    const checkTrayMatch = urlPath.match(/^\/api\/admin\/inscricoes\/([^/]+)\/verificar-tray$/);
    if (req.method === "POST" && checkTrayMatch) {
      const id = decodeURIComponent(checkTrayMatch[1]);
      const member = clubData.members.find((m) => m.id === id);
      if (!member) return sendJson(res, 404, { error: "Cadastro não encontrado." });

      try {
        const checkRes = await checkTrayFirstPurchase(member);
        return sendJson(res, 200, {
          ok: true,
          confirmed: Boolean(checkRes.confirmed),
          message: checkRes.message || "",
          order: checkRes.order || null,
          member
        });
      } catch (err) {
        return sendJson(res, 200, {
          ok: false,
          confirmed: false,
          message: err.message || "Erro ao consultar pedidos na Tray.",
          member
        });
      }
    }

    const rejectMatch = urlPath.match(/^\/api\/admin\/inscricoes\/([^/]+)\/recusar$/);
    if (req.method === "POST" && rejectMatch) {
      const id = decodeURIComponent(rejectMatch[1]);
      const member = clubData.members.find((m) => m.id === id);
      if (!member) return sendJson(res, 404, { error: "Cadastro não encontrado." });

      member.status = "recusado";
      member.rejectedAt = new Date().toISOString();
      saveClubData();
      return sendJson(res, 200, { ok: true, member });
    }

    if (req.method === "GET" && urlPath === "/api/admin/academy/aulas") {
      return sendJson(res, 200, {
        modules: academyData.modules,
        updatedAt: academyData.updatedAt
      });
    }

    if (req.method === "PUT" && urlPath === "/api/admin/academy/aulas") {
      try {
        const body = await readRequestBody(req);
        const modules = body && body.modules;
        if (!Array.isArray(modules)) {
          return sendJson(res, 400, { error: "Lista de módulos inválida." });
        }
        academyData = {
          modules,
          updatedAt: new Date().toISOString()
        };
        saveAcademyData();
        const totalLessons = modules.reduce(
          (acc, m) => acc + (Array.isArray(m && m.lessons) ? m.lessons.length : 0),
          0
        );
        return sendJson(res, 200, {
          ok: true,
          modulesCount: modules.length,
          totalLessons,
          updatedAt: academyData.updatedAt
        });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }

    return sendJson(res, 404, { error: "Endpoint admin não encontrado." });
  }

  return sendJson(res, 404, { error: "Endpoint da API não encontrado." });
}

// 5. Servidor HTTP principal (API + Arquivos Estáticos)
const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url, `http://${req.headers.host || "127.0.0.1"}`);
  const urlPath = decodeURIComponent(reqUrl.pathname);

  if (urlPath.startsWith("/api/")) {
    return handleApi(req, res, urlPath, reqUrl.searchParams);
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD" });
    return res.end("Método não permitido");
  }

  const targetPath =
    urlPath === "/"
      ? "/index.html"
      : urlPath === "/pedidos"
      ? "/pedidos.html"
      : urlPath === "/admin" || urlPath === "/admin-club"
      ? "/admin-club.html"
      : urlPath;
  const safePath = path.normalize(targetPath).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(ROOT_DIR, safePath);

  if (!filePath.startsWith(ROOT_DIR)) {
    res.writeHead(403);
    return res.end("Acesso negado");
  }

  fs.stat(filePath, (statErr, stats) => {
    if (statErr || !stats.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end(req.method === "HEAD" ? undefined : "Arquivo não encontrado");
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    const etag = `W/"${stats.size}-${Math.floor(stats.mtimeMs)}"`;
    const lastModified = stats.mtime.toUTCString();
    const cacheControl =
      ext === ".html" || ext === ".css" || ext === ".js"
        ? "public, max-age=0, must-revalidate"
        : "public, max-age=86400, stale-while-revalidate=604800";

    const ifNoneMatch = req.headers["if-none-match"];
    if (ifNoneMatch && ifNoneMatch.split(",").map((s) => s.trim()).includes(etag)) {
      res.writeHead(304, { ETag: etag, "Last-Modified": lastModified, "Cache-Control": cacheControl });
      return res.end();
    }

    const baseHeaders = {
      "Content-Type": contentType,
      ETag: etag,
      "Last-Modified": lastModified,
      "Cache-Control": cacheControl
    };

    if (COMPRESSIBLE_EXTS.has(ext)) {
      return fs.readFile(filePath, (readErr, content) => {
        if (readErr) {
          res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
          return res.end("Erro interno ao ler arquivo");
        }
        return sendCompressed(req, res, 200, baseHeaders, content);
      });
    }

    const total = stats.size;
    baseHeaders["Accept-Ranges"] = "bytes";
    const rangeHeader = req.headers.range;

    if (rangeHeader) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(String(rangeHeader).trim());
      if (!match) {
        res.writeHead(416, { "Content-Range": `bytes */${total}` });
        return res.end();
      }
      let start = match[1] ? parseInt(match[1], 10) : 0;
      let end = match[2] ? parseInt(match[2], 10) : total - 1;
      if (!match[1] && match[2]) {
        start = Math.max(0, total - parseInt(match[2], 10));
        end = total - 1;
      }
      if (isNaN(start) || isNaN(end) || start > end || start >= total) {
        res.writeHead(416, { "Content-Range": `bytes */${total}` });
        return res.end();
      }
      end = Math.min(end, total - 1);
      res.writeHead(206, {
        ...baseHeaders,
        "Content-Range": `bytes ${start}-${end}/${total}`,
        "Content-Length": end - start + 1
      });
      if (req.method === "HEAD") return res.end();
      return fs.createReadStream(filePath, { start, end }).pipe(res);
    }

    res.writeHead(200, { ...baseHeaders, "Content-Length": total });
    if (req.method === "HEAD") return res.end();
    return fs.createReadStream(filePath).pipe(res);
  });
});

const HOST = process.env.HOST || "0.0.0.0";
server.listen(PORT, HOST, () => {
  console.log(`Floractive Club + Tray API server running on http://${HOST}:${PORT}`);
});

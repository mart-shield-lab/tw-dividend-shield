import { readFile, rename, unlink, writeFile } from "node:fs/promises";

const endpoints = [
  ["證交所收盤價", "https://openapi.twse.com.tw/v1/exchangeReport/STOCK_DAY_ALL"],
  ["櫃買中心收盤價", "https://www.tpex.org.tw/openapi/v1/tpex_mainboard_daily_close_quotes"],
  ["證交所除權息預告", "https://openapi.twse.com.tw/v1/exchangeReport/TWT48U_ALL"],
];

async function fetchJson(url) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(15_000),
    headers: { "User-Agent": "TW-Dividend-Shield/1.0 (public market data updater)" },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function fetchRows(url) {
  const rows = await fetchJson(url);
  if (!Array.isArray(rows)) throw new Error("資料格式異常");
  return rows;
}

async function fetchEtfNav() {
  const data = await fetchJson("https://mis.twse.com.tw/stock/data/all_etf.txt");
  if (!Array.isArray(data?.a1)) throw new Error("資料格式異常");
  const navByCode = new Map();
  for (const issuer of data.a1) {
    if (!Array.isArray(issuer?.msgArray)) continue;
    for (const row of issuer.msgArray) {
      const code = String(row?.a ?? "").trim();
      const nav = marketNumber(row?.f);
      if (code && nav > 0) navByCode.set(code, nav);
    }
  }
  return navByCode;
}

function marketNumber(value) {
  const cleaned = String(value ?? "").trim().replaceAll(",", "").replaceAll("−", "-");
  if (!/^[+-]?\d+(?:\.\d+)?$/.test(cleaned)) return null;
  const number = Number(cleaned);
  return Number.isFinite(number) ? number : null;
}

function marketDate(value) {
  const match = /^(\d{3,4})[/-]?(\d{2})[/-]?(\d{2})$/.exec(String(value ?? "").trim());
  if (!match) return null;
  const [, year, month, day] = match;
  const iso = `${Number(year) + (year.length === 3 ? 1911 : 0)}-${month}-${day}`;
  const date = new Date(iso);
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(iso) ? iso : null;
}

async function main() {
  const presets = await readFile(new URL("../data/etf-presets.js", import.meta.url), "utf8");
  const codes = new Set(Array.from(presets.matchAll(/^\s*code:\s*["']([\dA-Z]+)["']/gm), match => match[1]));
  if (!codes.size) throw new Error("找不到追蹤標的代號");

  const results = await Promise.allSettled([
    ...endpoints.map(([, url]) => fetchRows(url)),
    fetchEtfNav(),
  ]);
  const navResult = results.pop();
  const sources = [];
  const [twse, tpex, dividends] = results.map((result, index) => {
    const [label] = endpoints[index];
    if (result.status === "fulfilled") {
      sources.push(label);
      return result.value;
    }
    console.warn(`${label}暫時無法取得（${result.reason.message}）。`);
    return [];
  });

  const quotes = {};
  for (const row of [...twse, ...tpex]) {
    const code = String(row?.Code ?? row?.SecuritiesCompanyCode ?? "").trim();
    if (!codes.has(code)) continue;
    const price = marketNumber(row.ClosingPrice ?? row.Close);
    const tradeDate = marketDate(row.Date);
    if (price === null || price <= 0 || !tradeDate || quotes[code]?.tradeDate > tradeDate) continue;
    quotes[code] = { price, change: marketNumber(row.Change), tradeDate };
  }
  const quoteCount = Object.keys(quotes).length;
  if (!quoteCount) throw new Error("這次沒有取得有效收盤價，已保留原有行情資料");

  if (navResult.status === "fulfilled") {
    let hasNav = false;
    for (const [code, nav] of navResult.value) {
      if (!codes.has(code)) continue;
      (quotes[code] ??= {}).nav = nav;
      hasNav = true;
    }
    if (hasNav) sources.push("證交所 ETF 預估淨值");
  } else {
    console.warn(`證交所 ETF 預估淨值暫時無法取得（${navResult.reason.message}）。`);
  }

  const now = new Date();
  const today = new Date(now.getTime() + 8 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const upcomingExDiv = [];
  for (const row of dividends) {
    const code = String(row?.Code ?? "").trim();
    if (!codes.has(code)) continue;
    const exDate = marketDate(row.Date);
    if (!exDate || exDate < today) continue;
    upcomingExDiv.push({ code, name: row.Name, exDate, cashDiv: marketNumber(row.CashDividend) });
  }
  upcomingExDiv.sort((a, b) => a.exDate.localeCompare(b.exDate));

  const market = { fetchedAt: now.toISOString(), source: sources.join("、"), quotes, upcomingExDiv };
  const output = `window.APP_DATA = window.APP_DATA || {};
window.APP_DATA.LIVE_MARKET = ${JSON.stringify(market, null, 2)};

// 頁面先載入 PRESETS，再套用官方收盤價與 ETF 淨值。
(function () {
  const { PRESETS, LIVE_MARKET } = window.APP_DATA;
  if (!Array.isArray(PRESETS)) return;
  for (const preset of PRESETS) {
    if (!preset || !Object.prototype.hasOwnProperty.call(LIVE_MARKET.quotes, preset.code)) continue;
    const quote = LIVE_MARKET.quotes[preset.code];
    const { price } = quote;
    if (Number.isFinite(price) && price > 0) preset.price = price;
    if (Number.isFinite(quote.nav) && quote.nav > 0) {
      preset.nav = quote.nav;
      preset.navSynced = true;
    }
  }
})();
`;
  const target = new URL("../data/live-market.js", import.meta.url);
  const temporary = new URL(`./live-market.js.${process.pid}.tmp`, target);
  try {
    await writeFile(temporary, output, "utf8");
    await rename(temporary, target);
  } finally {
    await unlink(temporary).catch(error => { if (error.code !== "ENOENT") throw error; });
  }
  console.log(`行情已更新：${quoteCount}/${codes.size} 檔收盤價、${upcomingExDiv.length} 筆除權息預告。`);
}

main().catch(error => {
  console.error(`行情更新未完成：${error.message}。`);
  process.exitCode = 1;
});

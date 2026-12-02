import { readFile, rename, unlink, writeFile } from "node:fs/promises";

const feedUrl = "https://www.ptt.cc/atom/Lifeismoney.xml";
const keywords = /iPhone|手機|耳機|螢幕|筆電|\bSSD\b|鍵盤|滑鼠|家電|清淨機|除濕機|吹風機|\bSwitch\b|\bPS5\b|iPad|充電器|行動電源/i;
const start = "// BEGIN PTT LIFEISMONEY PUBLIC DEALS";
const end = "// END PTT LIFEISMONEY PUBLIC DEALS";

function decodeXml(value) {
  const cdata = /^<!\[CDATA\[([\s\S]*)\]\]>$/.exec(value);
  if (cdata) return cdata[1];
  const named = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
  return value.replace(/&(amp|lt|gt|quot|apos|#\d+|#x[\da-fA-F]+);/g, (entity, key) => {
    if (key in named) return named[key];
    const point = key.startsWith("#x") ? parseInt(key.slice(2), 16) : Number(key.slice(1));
    return point <= 0x10ffff ? String.fromCodePoint(point) : entity;
  });
}

function atomText(entry, tag) {
  const match = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`).exec(entry);
  return match ? decodeXml(match[1].trim()).trim() : "";
}

async function main() {
  const response = await fetch(feedUrl, {
    signal: AbortSignal.timeout(15_000),
    headers: { "User-Agent": "TW-Dividend-Shield/1.0 (public Atom feed reader)" },
  });
  if (!response.ok) throw new Error(`PTT 暫時無法取得（HTTP ${response.status}）`);
  const feed = await response.text();
  const articles = [];
  for (const [, entry] of feed.matchAll(/<entry(?:\s[^>]*)?>([\s\S]*?)<\/entry>/g)) {
    const title = atomText(entry, "title");
    const url = atomText(entry, "id");
    const published = Date.parse(atomText(entry, "published") || atomText(entry, "updated"));
    if (!keywords.test(title) || !Number.isFinite(published)) continue;
    if (!/^https:\/\/www\.ptt\.cc\/bbs\/Lifeismoney\/M\.[\w.]+\.html$/.test(url)) continue;
    articles.push({ title, url, postedAt: new Date(published).toISOString() });
  }
  articles.sort((a, b) => b.postedAt.localeCompare(a.postedAt));
  const seen = new Set();
  const deals = [];
  for (const article of articles) {
    if (seen.has(article.url)) continue;
    seen.add(article.url);
    deals.push(article);
    if (deals.length === 6) break;
  }
  if (!deals.length) {
    console.log("這次沒有找到符合關鍵字的 3C／家電情報，已保留原有資料。");
    process.exitCode = 1;
    return;
  }

  const target = new URL("../data/deals-3c.js", import.meta.url);
  const original = await readFile(target, "utf8");
  const eol = original.includes("\r\n") ? "\r\n" : "\n";
  const lines = original.split(/\r?\n/);
  const first = lines.indexOf(start);
  const last = lines.indexOf(end);
  const updatedAt = new Date(Date.now() + 8 * 60 * 60 * 1000)
    .toISOString().slice(0, 16).replace("T", " ");
  const json = JSON.stringify(deals, null, 2).replaceAll("<", "\\u003c");
  const block = [
    start,
    "// PTT 省錢板公開文章，包含標題、原文連結與發布時間。",
    ...`window.APP_DATA.DEALS_3C_PUBLIC = ${json};`.split("\n"),
    `window.APP_DATA.DEALS_META.updatedAt = ${JSON.stringify(updatedAt)};`,
    end,
  ];
  if (first === -1 && last === -1) {
    lines.push("", ...block, "");
  } else {
    if (first < 0 || last <= first || first !== lines.lastIndexOf(start) || last !== lines.lastIndexOf(end)) {
      throw new Error("公開情報區塊標記不完整");
    }
    lines.splice(first, last - first + 1, ...block);
  }

  const temporary = new URL(`./deals-3c.js.${process.pid}.tmp`, target);
  try {
    await writeFile(temporary, lines.join(eol), "utf8");
    await rename(temporary, target);
  } finally {
    await unlink(temporary).catch(error => { if (error.code !== "ENOENT") throw error; });
  }
  console.log(`3C 情報已更新：${deals.length} 筆 PTT 省錢板公開文章。`);
}

main().catch(error => {
  console.error(`3C 情報更新未完成，已保留原有資料（${error.message}）。`);
  process.exitCode = 1;
});

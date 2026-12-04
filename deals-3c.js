(function () {
  "use strict";

  const app = window.APP_DATA;
  const $ = (id) => document.getElementById(id);
  const format = new Intl.NumberFormat("zh-TW", { maximumFractionDigits: 2 });
  const money = (value) => "NT$" + format.format(value);
  const hubKey = "tw-dividend-shield.hub";
  const dealsKey = "tw-dividend-shield.localDeals";

  const isAdmin = new URLSearchParams(window.location.search).get("admin") === "1";
  const adminDealTools = $("adminDealTools");
  adminDealTools.hidden = !isAdmin;
  adminDealTools.open = isAdmin;

  function read(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  }

  function save(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  function element(tag, label, className) {
    const node = document.createElement(tag);
    if (label != null) node.textContent = label;
    if (className) node.className = className;
    return node;
  }

  const hubs = { stock: $("btnHubStock"), deals: $("btnHubDeals") };
  function showHub(active) {
    Object.entries(hubs).forEach(([name, button]) => {
      $("hub-" + name).hidden = name !== active;
      button.setAttribute("aria-pressed", String(name === active));
    });
  }
  showHub(read(hubKey, "stock") === "deals" ? "deals" : "stock");
  Object.entries(hubs).forEach(([name, button]) => {
    button.addEventListener("click", () => {
      showHub(name);
      save(hubKey, name);
    });
  });

  function highlight(title, content) {
    const card = element("article", null, "highlight-card");
    card.append(element("h3", title), ...content);
    return card;
  }

  function marketRow(left, right, badge, pending = false) {
    const row = element("div", null, "live-row");
    const label = element("span", null, "live-row-label");
    if (badge) label.append(element("span", badge, "live-date"));
    label.append(element("span", left, "live-row-name"));
    const value = element("span", pending ? "待公告" : (right || ""), "live-row-value");
    if (pending) value.style.color = "var(--muted)";
    row.append(label, value);
    return row;
  }

  function renderMarket() {
    const market = app.LIVE_MARKET || {};
    const quotes = market.quotes || {};
    const quoteEntries = Object.entries(quotes);
    const hasQuotes = quoteEntries.length > 0;
    const presets = app.PRESETS;
    if (hasQuotes) {
      presets.forEach((item) => {
        const quote = quotes[item.code];
        const close = Number(typeof quote === "object" && quote !== null ? (quote.price ?? quote.close) : quote);
        if (Number.isFinite(close) && close > 0) item.price = close;
      });
      $("etfSearchInput")?.dispatchEvent(new Event("input"));
    }
    const date = new Date(market.fetchedAt);
    let updated = "更新時間未提供";
    if (market.fetchedAt && Number.isFinite(date.getTime())) {
      const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Taipei", year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", hourCycle: "h23"
      }).formatToParts(date).map(({ type, value }) => [type, value]));
      updated = `${parts.year}/${parts.month}/${parts.day} ${parts.hour}:${parts.minute}`;
    }
    const message = hasQuotes
      ? `🟢 已載入證交所真實最新數據（${updated}）`
      : "📌 盤後公開參考資訊（每交易日 14:30 自動同步）";
    $("snapshotMeta").textContent = message;
    const badge = $("liveUpdatedBadge");
    badge.textContent = message;
    badge.className = "badge " + (hasQuotes ? "badge-green" : "badge-neutral");

    const prices = ["00878", "00919", "0050", "2330"].map((code) => {
      const item = presets.find((preset) => preset.code === code);
      return item ? marketRow(code + " " + item.name, money(item.price)) : marketRow(code + " 暫無資料", "");
    });
    const syncedQuotes = Object.values(quotes).filter((quote) => {
      const nav = Number(quote?.nav);
      return Number.isFinite(nav) && nav > 0;
    });
    const redCount = syncedQuotes.filter((quote) => {
      const price = Number(quote.price ?? quote.close);
      return Number.isFinite(price) && price / Number(quote.nav) > 1.025;
    }).length;
    const warning = syncedQuotes.length
      ? [element("p", `⚠️ 溢價超過 2.5%：${redCount} 檔`), element("p", "🟢 已同步官方最新淨值")]
      : [element("p", hasQuotes
        ? `📊 已同步證交所 ${quoteEntries.length} 檔真實收盤價（即時淨值待同步後自動精算）`
        : "📌 尚未同步官方淨值")];

    let reminders;
    if (market.upcomingExDiv?.length) {
      reminders = market.upcomingExDiv.slice(0, 5).map(({ code, name, exDate, date, cashDividend, cashDiv }) => {
        const day = exDate || date || "";
        const cash = cashDividend ?? cashDiv;
        return marketRow([code, name].filter(Boolean).join(" "), cash == null ? "" : money(cash), day ? day.slice(5).replace("-", "/") : "", cash == null);
      });
    } else {
      const month = Number(new Intl.DateTimeFormat("en", { timeZone: "Asia/Taipei", month: "numeric" }).format(new Date()));
      reminders = [element("p", "📅 以下為預估配息月份")];
      [month, month % 12 + 1].forEach((payMonth) => {
        const codes = presets.filter((item) => item.payMonths.includes(payMonth)).map((item) => item.code);
        reminders.push(element("p", `${payMonth} 月：${codes.join("、") || "暫無資料"}`));
      });
    }
    $("liveHighlights").replaceChildren(
      highlight("今日最新收盤價快訊", prices),
      highlight("溢價買貴警戒", warning),
      highlight("近期除息預告", reminders)
    );
  }
  renderMarket();

  const stored = read(dealsKey, []);
  const localDeals = Array.isArray(stored) ? stored.filter((deal) =>
    typeof deal?.title === "string" && Number.isFinite(deal.originalPrice) &&
    deal.originalPrice > 0 && Number.isFinite(deal.dealPrice) && deal.dealPrice >= 0
  ) : [];
  const categoryButtons = [...$("dealsCategoryBar").querySelectorAll("button[data-category]")];
  const historicButton = $("btnDealsHistoricOnly");
  const sortSelect = $("dealsSortSelect");
  const searchInput = $("dealsSearchInput");
  const dealsList = $("dealsListContainer");
  dealsList.classList.add("deal-grid");
  let category = "all";
  let historicOnly = false;

  const isShopOffer = (deal) => deal.isShopOffer || !(deal.dealPrice > 0);
  const saving = (deal) => deal.originalPrice - deal.dealPrice;
  const priceRatio = (deal) => deal.dealPrice / deal.originalPrice;
  const comparePrice = (compare) => (a, b) => {
    const aIsShop = isShopOffer(a);
    const bIsShop = isShopOffer(b);
    if (aIsShop || bIsShop) return Number(Boolean(aIsShop)) - Number(Boolean(bIsShop));
    return compare(a, b);
  };
  const timestamp = (deal) => Date.parse(String(deal.postedAt).replace(" ", "T").replace(
    /^(\d{4}-\d\d-\d\dT\d\d:\d\d)$/, "$1:00+08:00"
  )) || 0;
  const comparators = {
    saving: comparePrice((a, b) => saving(b) - saving(a)),
    discount: comparePrice((a, b) => priceRatio(a) - priceRatio(b)),
    latest: (a, b) => timestamp(b) - timestamp(a),
  };

  function purchaseUrl(value) {
    let url;
    try {
      url = new URL(value);
    } catch {
      return null;
    }
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) return null;
    if (url.hostname === "s.shopee.tw") return url.href;
    const config = app.AFFILIATE_CONFIG || {};
    const markets = [
      ["shopee.tw", "shopeeId", "affiliate_id"],
      ["momoshop.com.tw", "momoId", "affiliate_id"],
      ["pchome.com.tw", "pchomeId", "affiliate_id"],
    ];
    const match = markets.find(([domain]) =>
      url.hostname === domain || url.hostname.endsWith("." + domain)
    );
    if (match && config[match[1]]) url.searchParams.set(match[2], config[match[1]]);
    return url.href;
  }

  async function copyText(value) {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(value);
        return;
      } catch {
        // 本機頁面若無剪貼簿權限，改用瀏覽器的選取複製。
      }
    }
    const previousFocus = document.activeElement;
    const field = element("textarea");
    field.value = value;
    field.readOnly = true;
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.append(field);
    try {
      field.select();
      if (!document.execCommand("copy")) throw new Error("複製失敗");
    } finally {
      field.remove();
      previousFocus?.focus();
    }
  }

  function dealCard(deal) {
    const card = element("article", null, "deal-card");
    const tags = element("div", null, "action-row");
    tags.append(element("span", deal.category, "badge badge-neutral"),
      element("span", deal.store, "badge badge-neutral"));
    if (deal.isHistoricLow) tags.append(element("span", "🏆 破歷史低價", "historic-badge"));
    const prices = element("div", null, "action-row");
    const shopOffer = isShopOffer(deal);
    if (shopOffer) {
      prices.append(element("span", "🏷️ 嚴選特賣專館・進館領券省更多", "saving-badge"));
    } else {
      prices.append(
        element("del", money(deal.originalPrice), "original-price"),
        element("strong", money(deal.dealPrice), "deal-price"),
        element("span", "現省 " + money(saving(deal)), "saving-badge"),
        element("span", format.format(priceRatio(deal) * 10) + " 折", "badge badge-neutral")
      );
    }
    card.append(tags, element("h3", deal.title), prices);
    if (deal.couponTip) card.append(element("p", deal.couponTip, "coupon-tip"));
    if (deal.whyWorthIt) card.append(element("p", deal.whyWorthIt));

    const actions = element("div", null, "action-row");
    const copy = element("button", "一鍵複製攻略", "button");
    copy.type = "button";
    const url = purchaseUrl(deal.url);
    copy.addEventListener("click", async () => {
      try {
        await copyText([
          deal.title, shopOffer ? "" : "神價 " + money(deal.dealPrice),
          deal.couponTip, deal.whyWorthIt, url,
        ].filter(Boolean).join("\n"));
        copy.textContent = "已複製攻略";
      } catch {
        copy.textContent = "無法複製，點此重試";
      }
    });
    actions.append(copy);
    if (url) {
      const link = element("a", "🛒 前往搶購省錢", "button deal-link");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer sponsored";
      actions.append(link);
    }
    card.append(actions);
    return card;
  }

  function renderDeals() {
    categoryButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.category === category));
    });
    historicButton.setAttribute("aria-pressed", String(historicOnly));
    const query = searchInput.value.trim().toLowerCase();
    const deals = [...app.DEALS_3C, ...localDeals].filter((deal) =>
      (category === "all" || deal.category === category) &&
      (!historicOnly || deal.isHistoricLow) &&
      [deal.title, deal.category, deal.store, deal.couponTip, deal.whyWorthIt]
        .join(" ").toLowerCase().includes(query)
    ).sort(comparators[sortSelect.value] || comparators.saving);
    dealsList.replaceChildren(...(deals.length ? deals.map(dealCard) :
      [element("p", "查無符合條件的優惠。")]));
    const updatedAt = app.DEALS_META?.updatedAt;
    $("dealsUpdatedBadge").textContent = [
      updatedAt ? "優惠更新 " + updatedAt : "3C 優惠清單",
      localDeals.length ? "站長自訂 " + localDeals.length + " 筆" : "",
    ].filter(Boolean).join(" · ");
  }

  categoryButtons.forEach((button) => button.addEventListener("click", () => {
    category = button.dataset.category;
    renderDeals();
  }));
  historicButton.addEventListener("click", () => {
    historicOnly = !historicOnly;
    renderDeals();
  });
  sortSelect.addEventListener("change", renderDeals);
  searchInput.addEventListener("input", renderDeals);

  const titleInput = $("newDealTitle");
  const originalInput = $("newDealOrig");
  const priceInput = $("newDealPrice");
  const categoryInput = $("newDealCategory");
  const storeInput = $("newDealStore");
  const tipInput = $("newDealTip");
  const urlInput = $("newDealUrl");
  const addButton = $("btnAddLocalDeal");
  const status = element("p");
  status.setAttribute("role", "status");
  addButton.after(status);

  addButton.addEventListener("click", () => {
    const title = titleInput.value.trim();
    const originalPrice = originalInput.valueAsNumber;
    const dealPrice = priceInput.valueAsNumber;
    const url = urlInput.value.trim();
    const invalid = [
      [titleInput, !title, "請輸入商品名稱。"],
      [originalInput, !Number.isFinite(originalPrice) || originalPrice <= 0, "原價須大於 0。"],
      [priceInput, !Number.isFinite(dealPrice) || dealPrice < 0 || dealPrice > originalPrice,
        "優惠價須介於 0 元與原價之間。"],
      [urlInput, url && !purchaseUrl(url), "請輸入有效的 HTTP 或 HTTPS 商品連結。"],
    ].find(([, failed]) => failed);
    if (invalid) {
      status.textContent = invalid[2];
      invalid[0].focus();
      return;
    }

    localDeals.push({
      title, originalPrice, dealPrice, url,
      category: categoryInput.value,
      store: storeInput.value.trim() || "站長自訂",
      couponTip: tipInput.value.trim(),
      whyWorthIt: "",
      isHistoricLow: false,
      postedAt: new Date().toISOString(),
    });
    const persisted = save(dealsKey, localDeals);
    status.textContent = persisted ? "已新增優惠。" : "已新增優惠，本機儲存目前無法使用。";
    [titleInput, originalInput, priceInput, storeInput, tipInput, urlInput]
      .forEach((field) => { field.value = ""; });
    categoryInput.selectedIndex = 0;
    category = "all";
    historicOnly = false;
    searchInput.value = "";
    sortSelect.value = "latest";
    renderDeals();
  });
  renderDeals();
}());

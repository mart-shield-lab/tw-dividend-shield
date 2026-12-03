(function () {
  "use strict";

  const { TAX_RULES, PRESETS, DATA_SNAPSHOT } = window.APP_DATA;
  const { nhi, incomeTax } = TAX_RULES;
  const $ = (id) => document.getElementById(id);
  const all = (selector) => Array.from(document.querySelectorAll(selector));
  const click = (id, handler) => $(id).addEventListener("click", handler);
  const formatter = new Intl.NumberFormat("zh-TW", { maximumFractionDigits: 2 });
  const number = (value, max = Infinity) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? Math.min(max, Math.max(0, parsed)) : 0;
  };

  function read(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem("dividendShield." + key)) ?? fallback;
    } catch {
      return fallback;
    }
  }

  function write(key, value, notifyOnFailure = true) {
    try {
      localStorage.setItem("dividendShield." + key, JSON.stringify(value));
      return true;
    } catch {
      if (notifyOnFailure) alert("瀏覽器無法儲存本機資料。本次操作仍可使用，關閉頁面前可下載持股備份。");
      return false;
    }
  }

  const state = { uiMode: read("uiMode", "simple") === "pro" ? "pro" : "simple", selectedPlan: read("selectedPlan", "365d") };
  let masked = read("mask", false) === true;
  let vip = read("vip", false) === true;
  let holdings = [];
  const subscribers = new Set();
  try {
    holdings = validateHoldings(read("holdings", []));
  } catch {
    alert("本機持股資料格式有誤，請使用備份檔還原。");
  }

  const amount = (value) => masked ? "******" : formatter.format(value) + " 元";
  const formatMoney = (value) => "NT$ " + (masked ? "******" : formatter.format(value));
  const notifyBridge = () => subscribers.forEach((fn) => { try { fn(window.APP_BRIDGE.getState()); } catch (error) { console.error(error); } });
  window.APP_BRIDGE = {
    getState: () => Object.freeze({ holdings: holdings.map((item) => ({ ...item, payMonths: [...item.payMonths] })), vipUnlocked: vip, privacyMask: masked, uiMode: state.uiMode, selectedPlan: state.selectedPlan }),
    formatMoney,
    applyHoldingsFromGoal(items) {
      const validated = validateHoldings(items);
      saveHoldings(validated);
      renderPortfolio();
      notifyBridge();
      return true;
    },
    subscribe(fn) { if (typeof fn !== "function") throw new TypeError("subscribe expects a function"); subscribers.add(fn); return () => subscribers.delete(fn); },
  };
  const percent = (value) => value.toFixed(2) + "%";
  const preset = (code) => PRESETS.find((item) => item.code === code);

  function node(tag, label, classes) {
    const element = document.createElement(tag);
    if (label != null) element.textContent = label;
    if (classes) element.className = classes;
    return element;
  }

  function button(label, handler, classes = "") {
    const element = node("button", label, "button " + classes);
    element.type = "button";
    element.addEventListener("click", handler);
    return element;
  }

  function details(entries) {
    const list = node("dl");
    entries.forEach(([label, value]) => {
      const row = node("div");
      row.append(node("dt", label), node("dd", value));
      list.append(row);
    });
    return list;
  }

  const tabs = all("[data-tab]");
  function selectTab(name, focus = false) {
    const changed = tabs.find((tab) => tab.dataset.tab === name);
    tabs.forEach((tab) => {
      const active = tab === changed;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      const panel = $("tab-" + tab.dataset.tab);
      panel.hidden = !active;
      panel.classList.toggle("active", active);
    });
    if (focus) changed.focus();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(tab.dataset.tab));
    tab.addEventListener("keydown", (event) => {
      const offset = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      let next = index + (offset || 0);
      if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      else if (!offset) return;
      event.preventDefault();
      selectTab(tabs[(next + tabs.length) % tabs.length].dataset.tab, true);
    });
  });

  let openDialog = null;
  let returnFocus = null;
  function closeModal() {
    if (!openDialog) return;
    if (openDialog === $("modalBackup")) clearBackupText();
    openDialog.hidden = true;
    openDialog = null;
    all(".site-header, #mainContent, .site-footer").forEach((section) => {
      section.inert = false;
    });
    if (returnFocus && returnFocus.isConnected && returnFocus.getClientRects().length) {
      returnFocus.focus();
    } else {
      document.querySelector(".tab-btn.active").focus();
    }
  }

  function showModal(id) {
    closeModal();
    returnFocus = document.activeElement;
    openDialog = $(id);
    openDialog.hidden = false;
    all(".site-header, #mainContent, .site-footer").forEach((section) => {
      section.inert = true;
    });
    openDialog.querySelector(".modal-close").focus();
  }

  ["btnOpenGuide", "btnWelcomeOpenGuide"].forEach((id) => $(id).addEventListener("click", () => showModal("modalGuide")));
  $("welcomeBanner").hidden = read("welcomeDismissed", false) === true;
  click("btnDismissWelcome", () => {
    $("welcomeBanner").hidden = true;
    write("welcomeDismissed", true, false);
  });
  all(".guide-jump-btn").forEach((button) => button.addEventListener("click", () => {
    selectTab(button.dataset.jumpTab);
    closeModal();
    $("tab-btn-" + button.dataset.jumpTab).focus();
  }));  all("[data-close-modal]").forEach((control) => control.addEventListener("click", closeModal));
  all(".modal-backdrop").forEach((backdrop) => {
    backdrop.addEventListener("click", (event) => {
      if (event.target === backdrop) closeModal();
    });
  });
  document.addEventListener("keydown", (event) => {
    if (!openDialog) return;
    if (event.key === "Escape") closeModal();
    if (event.key !== "Tab") return;
    const controls = Array.from(openDialog.querySelectorAll("button, input, select, textarea"))
      .filter((control) => !control.disabled && control.getClientRects().length);
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  const sensitiveInputs = [
    "nhiDivInput", "nhiStockDivInput", "nhiSimThreshold", "holdingPrice", "holdingDiv",
    "taxNetIncomeInput", "taxNetIncomeRange", "taxDividendInput",
  ].map((id) => {
    const input = $(id);
    const cover = node("span", "******");
    input.after(cover);
    return { input, cover };
  });

  function renderPrivacy() {
    if (masked) clearBackupText();
    const control = $("btnPrivacyMask");
    control.setAttribute("aria-pressed", String(masked));
    control.textContent = masked ? "👁️ 顯示金額" : "👁️ 隱藏金額";
    sensitiveInputs.forEach(({ input, cover }) => {
      input.hidden = masked;
      cover.hidden = !masked || input.type === "range";
    });
    all(".tax-quick-btn").forEach((quick) => {
      if (!quick.dataset.label) quick.dataset.label = quick.textContent;
      quick.textContent = masked ? "******" : quick.dataset.label;
      quick.disabled = masked;
    });
    renderNhi();
    renderEtfs();
    renderPortfolio();
    renderTax();
    notifyBridge();
  }

  click("btnPrivacyMask", () => {
    masked = !masked;
    write("mask", masked);
    renderPrivacy();
  });

  function setTheme(theme) {
    const dark = theme === "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    $("btnThemeToggle").setAttribute("aria-pressed", String(dark));
    $("btnThemeToggle").textContent = dark ? "☀️ 淺色切換" : "🌙 深色切換";
  }

  click("btnThemeToggle", () => {
    const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    setTheme(theme);
    write("theme", theme);
  });

  const changelogKey = TAX_RULES.version + "@" + TAX_RULES.updatedAt;
  $("changelogDot").hidden = read("changelog", "") === changelogKey;
  click("btnChangelog", () => {
    $("changelogList").replaceChildren(...TAX_RULES.changelog.map((entry) => {
      const item = node("li");
      item.append(node("strong", entry.title), node("small", entry.date + " · " + entry.version),
        node("p", entry.detail));
      return item;
    }));
    $("changelogDot").hidden = true;
    write("changelog", changelogKey);
    showModal("modalChangelog");
  });

  let otp = null;
  const otpHint = node("p");
  otpHint.setAttribute("role", "status");
  $("vipOtpBox").append(otpHint);
  const freePreview = button("切回免費版預覽", () => setVip(false));
  $("btnInstantDemoUnlock").after(freePreview);

  function renderVip() {
    $("vipBadge").textContent = vip ? (state.selectedPlan === "demo" ? "💎 VIP 體驗中" : "💎 VIP " + ({ "30d": "30日通行證", "90d": "90日通行證", "365d": "1年通行證" }[state.selectedPlan] || "1年通行證")) : "免費版";
    $("vipBadge").className = "badge " + (vip ? "badge-vip" : "badge-neutral");
    $("btnOpenVip").textContent = vip ? "💎 VIP 管理" : "💎 升級 VIP";
    freePreview.hidden = !vip;
    ["portfolioVipGate", "taxVipGate", "plannerVipGate"].forEach((id) => {
      const gate = $(id);
      gate.hidden = vip;
      gate.nextElementSibling.inert = !vip;
      gate.parentElement.classList.toggle("is-locked", !vip);
      const content = gate.nextElementSibling;
      if (content) content.inert = !vip;
    });
    notifyBridge();
  }

  function setVip(value) {
    closeModal();
    vip = value;
    if (!value) state.selectedPlan = read("selectedPlan", "365d");
    else if (state.selectedPlan !== "demo") write("selectedPlan", state.selectedPlan, false);
    otp = null;
    $("vipOtpBox").hidden = true;
    $("vipOtpInput").value = "";
    $("vipAgreeCheckbox").checked = false;
    write("vip", vip);
    renderVip();
    if (vip) document.querySelector(".tab-btn.active").focus();
  }

  function requireConsent() {
    if ($("vipAgreeCheckbox").checked) return true;
    alert("請先閱讀事前告知並勾選同意。");
    $("vipAgreeCheckbox").focus();
    return false;
  }

  click("btnOpenVip", () => showModal("modalVip"));
  all(".pricing-grid [data-plan]").forEach((card) => {
    const input = card.querySelector('input[type="radio"]');
    const choose = () => {
      state.selectedPlan = card.dataset.plan;
      write("selectedPlan", state.selectedPlan, false);
      all(".pricing-grid [data-plan]").forEach((item) => {
        const selected = item === card;
        item.classList.toggle("is-selected", selected);
        item.setAttribute("aria-pressed", String(selected));
        const radio = item.querySelector('input[type="radio"]');
        if (radio) radio.checked = selected;
      });
    };
    card.addEventListener("click", choose);
    if (input) input.addEventListener("change", choose);
  });
  const initialPlan = all(".pricing-grid [data-plan]").find((card) => card.dataset.plan === state.selectedPlan) || all(".pricing-grid [data-plan]").find((card) => card.dataset.plan === "365d");
  if (initialPlan) initialPlan.click();
  all("[data-open-vip]").forEach((item) => item.addEventListener("click", () => showModal("modalVip")));
  all("[data-demo-unlock]").forEach((item) => item.addEventListener("click", () => { state.selectedPlan = "demo"; setVip(true); }));
  click("btnInstantDemoUnlock", () => setVip(true));
  click("btnSendMockOtp", () => {
    if (!requireConsent()) return;
    const email = $("vipEmailInput");
    if (!email.value || !email.checkValidity()) {
      alert("請輸入有效的 Email。");
      email.focus();
      return;
    }
    otp = { email: email.value, code: String(Math.floor(100000 + Math.random() * 900000)) };
    otpHint.textContent = "示範驗證碼 " + otp.code + "（本機模擬）";
    $("vipOtpBox").hidden = false;
    $("vipOtpInput").value = "";
    $("vipOtpInput").focus();
  });
  click("btnVerifyMockOtp", () => {
    if (!requireConsent()) return;
    if (!otp || otp.email !== $("vipEmailInput").value || otp.code !== $("vipOtpInput").value.trim()) {
      alert("驗證碼或 Email 不符，請確認或重新取得驗證碼。");
      return;
    }
    setVip(true);
  });
  click("btnLineSupport", () => {
    alert("您好！目前為本機示範版，LINE 售後客服將於正式上線後提供。");
  });

  function syncRange(inputId, rangeId, render) {
    const input = $(inputId);
    const range = $(rangeId);
    const defaultMax = Number(range.max);
    function sync() {
      const value = number(input.value, input.max === "" ? Infinity : Number(input.max));
      if (input.max === "") range.max = String(Math.max(defaultMax, value));
      range.value = String(value);
    }
    input.addEventListener("input", () => { sync(); render(); });
    input.addEventListener("change", () => {
      if (input.value !== "") input.value = number(input.value, input.max === "" ? Infinity : Number(input.max));
      sync();
      render();
    });
    range.addEventListener("input", () => { input.value = range.value; render(); });
    sync();
    return sync;
  }

  const syncShares = syncRange("nhiSharesInput", "nhiSharesRange", renderNhi);
  const syncRatio = syncRange("nhiRatio54cInput", "nhiRatio54cRange", renderNhi);
  const syncIncome = syncRange("taxNetIncomeInput", "taxNetIncomeRange", renderTax);
  const findNhiPreset = () => {
    const query = $("nhiStockName").value.trim().toUpperCase();
    return PRESETS.find(({ code, name }) => [code, name, code + " " + name].includes(query));
  };

  function loadNhi(item) {
    if (state.uiMode === "simple") $("nhiSimToggle").checked = false;
    $("nhiStockName").value = item.code + " " + item.name;
    $("nhiDivInput").value = item.divPerShare;
    $("nhiStockDivInput").value = "";
    $("nhiRatio54cInput").value = +(item.ratio54C * 100).toFixed(1);
    syncRatio();
    renderNhi();
  }

  PRESETS.forEach((item) => $("nhiPresetChips").append(
    button(item.code + " " + item.name, () => loadNhi(item), "chip")
  ));

  // 金額顯示以分為單位，門檻使用原始所得比對。
  const cents = (value) => Math.round(value * 100) / 100;
  const hitsThreshold = (base, threshold) => base > 0 && base >= threshold;
  const feeFor = (base, threshold, rate) => hitsThreshold(base, threshold)
    ? Math.round(Math.min(base, nhi.maxCap) * rate) : 0;

  function renderNhi() {
    const simple = state.uiMode === "simple";
    const shares = Math.round(number($("nhiSharesInput").value) * 1000);
    const cashPerShare = number($("nhiDivInput").value);
    const stockPerShare = number($("nhiStockDivInput").value);
    const cash = cents(shares * cashPerShare);
    // 先依面額換算配股股數，再以同一面額換算股票股利所得。
    const stock = cents((shares * stockPerShare / nhi.stockDividendParValue) * nhi.stockDividendParValue);
    const ratio = number($("nhiRatio54cInput").value, 100) / 100;
    const taxablePerShare = (cashPerShare + stockPerShare) * ratio;
    const simulated = $("nhiSimToggle").checked;
    const annual = simulated && $("nhiSimAnnualMode").checked;
    const periods = annual ? (findNhiPreset()?.payMonths.length || 1) : 1;
    const base = shares * taxablePerShare * periods;
    const threshold = simulated ? number($("nhiSimThreshold").value) : nhi.threshold;
    const rate = simulated ? number($("nhiSimRate").value, 100) / 100 : nhi.rate;
    const hit = hitsThreshold(base, threshold) && rate > 0;
    const fee = feeFor(base, threshold, rate);
    $("nhiSimBox").hidden = !simulated;
    $("nhiSimToggle").setAttribute("aria-expanded", String(simulated));
    const showWarning = simple ? fee > 0 : hit;
    $("nhiResultCard").classList.toggle("status-safe", !showWarning);
    $("nhiResultCard").classList.toggle("status-danger", showWarning);
    $("nhiResultHeading").textContent = simple
      ? (fee > 0 ? "🔴 注意！這次會被多扣 " + formatMoney(fee) + " 健保費"
        : "🟢 太棒了！這次領股息不會被多扣健保費")
      : "股息到手有多少？";
    $("nhiStatusBadge").hidden = simple;
    $("nhiStatusBadge").textContent = hit ? "紅燈・達扣繳門檻" : "綠燈・免扣";
    const totalCash = cash * periods;
    $("nhiNetAmount").textContent = amount(Math.max(0, totalCash - fee));
    $("nhiTotalDiv").textContent = amount((cash + stock) * periods);
    $("nhiTaxable54c").textContent = amount(base);
    $("nhiFee").textContent = amount(fee);
    const resultCard = $("nhiResultCard");
    $("nhiTotalDiv").closest("dl > div").hidden = simple;
    resultCard.querySelectorAll("dt")[0].textContent = annual ? "年度總股息" : "單次總股息";
    $("nhiFee").closest("dd").previousElementSibling.textContent =
      simple ? "政府扣除健保費" : "預估扣掉的健保費";
    resultCard.querySelector(".result-hero p").textContent = simple
      ? (annual ? "今年預計實拿股息" : "本次預計實拿股息")
      : (annual ? "預估年度實拿現金" : "預估實拿金額");
    resultCard.querySelector(".simulation-note").textContent = annual
      ? "這裡試算的是整年股息，會把 " + periods + " 次配息加起來算。"
      : "這次試算沿用你在專業版設定的扣費條件。";

    const advice = $("nhiAdviceBox");
    advice.classList.remove("pro-only");
    advice.replaceChildren();
    if (!simple) advice.append(node("strong", "安全張數建議"));
    if (ratio === 0) {
      advice.append(node("p", simple ? "這檔屬於海外收益，免扣台灣二代健保喔！" :
        "本次無 54C 股利所得。若配息屬海外所得（如美債 ETF 示範資料），免扣補充保費。"));
    } else if (taxablePerShare === 0 || rate === 0) {
      advice.append(node("p", simple
        ? (rate === 0 ? "依照你設定的扣費條件，這次不用扣健保費。" : "先選一檔熱門股，就能看看買幾張以內免扣健保費。")
        : (rate === 0 ? "模擬費率為 0%，本次免扣。" : "輸入配息條件即可估算安全張數。")));
    } else {
      // 以相同的原始所得尋找嚴格低於門檻的最大整股股數。
      let low = 0;
      let high = Math.min(Number.MAX_SAFE_INTEGER,
         Math.ceil(threshold / (taxablePerShare * periods)) + 1);
      while (high - low > 1) {
        const middle = low + Math.floor((high - low) / 2);
        if (hitsThreshold(middle * taxablePerShare * periods, threshold)) high = middle;
        else low = middle;
      }
      const safeLots = (low / 1000).toLocaleString("zh-TW", { maximumFractionDigits: 3 });
      if (simple) {
        advice.append(node("p", fee > 0
          ? "💡 省錢提醒：這檔控制在 " + safeLots + " 張以內，就能多省下 " + formatMoney(fee) + " 健保費！"
          : "這檔最多買到 " + safeLots + " 張都免扣健保費喔！"));
      } else {
        advice.append(node("p", "最多可持有 " + low.toLocaleString("zh-TW") + " 股（" +
          safeLots + " 張）。" +
          (hit ? "目前已達門檻。" : "距門檻尚有 " + amount(Math.max(0, threshold - base)) + "。")));
      }
    }
    if (simple) {
      if (totalCash < fee) advice.append(node("p", "這次拿到的現金不夠扣，剩下的 " +
        formatMoney(fee - totalCash) + " 會另外寄帳單。"));
      return;
    }
    if (annual) advice.append(node("p", "模擬未來假設改採年度累計制（非 2026 現行單筆制）。按 " + periods + " 次相同配息累計。" +
      (findNhiPreset() ? "" : "未選預設標的，按 1 次估算。")));
    if (stock > 0) advice.append(node("p", "股票股利計入股利所得，實拿以現金股利扣除保費計算。"));
    if (totalCash < fee) advice.append(node("p", "當次現金股利不足扣繳，不足之二代健保費（NT$ " +
      (masked ? "******" : formatter.format(fee - totalCash)) + "）依健保署實務將另行開單補繳。"));
  }

  ["nhiStockName", "nhiDivInput", "nhiStockDivInput", "nhiSimToggle", "nhiSimRate",
    "nhiSimThreshold", "nhiSimAnnualMode"].forEach((id) => $(id).addEventListener("input", renderNhi));

  let category = "";
  const etfs = PRESETS.filter((item) => Number.isFinite(item.nav) && item.nav > 0);
  $("snapshotMeta").textContent = DATA_SNAPSHOT.date + " · " + DATA_SNAPSHOT.source;
  ["", ...new Set(etfs.map((item) => item.category))].forEach((label) => {
    const filter = button(label || "全部", () => { category = label; renderEtfs(); }, "chip");
    filter.dataset.category = label;
    $("etfFilterBar").append(filter);
  });

  function renderEtfs() {
    const simple = state.uiMode === "simple";
    const query = $("etfSearchInput").value.trim().toLowerCase();
    all("#etfFilterBar button").forEach((filter) => {
      const active = filter.dataset.category === category;
      filter.classList.toggle("active", active);
      filter.setAttribute("aria-pressed", String(active));
    });
    const cards = etfs.filter((item) => (!category || item.category === category) &&
      (item.code + " " + item.name).toLowerCase().includes(query)).map((item) => {
      const navPending = window.APP_DATA.LIVE_MARKET &&
        Object.keys(window.APP_DATA.LIVE_MARKET.quotes || {}).length > 0 && !item.navSynced;
      const premium = navPending ? null : (item.price - item.nav) / item.nav * 100;
      const comparison = navPending ? null : Math.round(premium * 1e10) / 1e10;
      const [label, color, plainLabel] = navPending
        ? ["📊 今日真實收盤價（官方淨值待盤中同步）", "neutral", "📊 今日真實收盤價（官方淨值待盤中同步）"]
        : comparison > 2.5
        ? ["紅燈", "red", "🔴 現在買太貴（貴約 " + percent(premium) + "，別急著追！）"]
        : comparison >= 1 ? ["黃燈", "yellow", "🟡 稍微貴一點（貴約 " + percent(premium) + "）"]
          : ["綠燈", "green", "🟢 價格合理（沒買貴）"];
      const card = node("article");
      const heading = node("div", null, "card-heading");
      heading.append(node("h3", item.code + " " + item.name),
        node("span", simple ? plainLabel : label, "badge badge-" + color));
      const actions = node("div", null, "action-row");
      actions.append(button(simple ? "⚡ 算算會不會被扣費" : "算二代健保",
        () => { loadNhi(item); selectTab("nhi", true); }));
      const entries = [["每股市價", amount(item.price)]];
      if (!simple) {
        actions.append(button("加入持股", () => openHolding(item)));
        entries.push(["每股淨值", amount(item.nav)]);
        if (!navPending) entries.push(["折溢價", (premium > 0 ? "+" : "") + percent(premium)]);
        entries.push(["54C 占比", percent(item.ratio54C * 100)]);
      }
      card.append(heading, node("p", simple ? item.freq : item.category + " · " + item.freq, "muted"),
        details(entries), actions);
      return card;
    });
    $("etfListContainer").replaceChildren(...(cards.length ? cards : [node("p", "查無符合條件的 ETF。")]));
  }

  $("etfSearchInput").addEventListener("input", renderEtfs);

  const holdingFields = {
    broker: "holdingBroker", code: "holdingCode", name: "holdingName", lots: "holdingShares",
    price: "holdingPrice", divPerShare: "holdingDiv", ratio54C: "holdingRatio54c",
  };
  const monthInputs = all('[name="holdingMonths"]');
  let editing = -1;
  PRESETS.forEach((item) => $("holdingPresetSelect").append(
    new Option(item.code + " " + item.name, item.code)
  ));

  function fillHolding(item) {
    Object.entries(holdingFields).forEach(([key, id]) => {
      $(id).value = key === "ratio54C" ? +(100 * (item[key] ?? 1)).toFixed(4) : item[key] ?? "";
    });
    monthInputs.forEach((control) => { control.checked = (item.payMonths || []).includes(+control.value); });
  }

  function openHolding(item = {}, index = -1) {
    selectTab("portfolio");
    if (!vip) {
      showModal("modalVip");
      return;
    }
    editing = index;
    $("addHoldingTitle").textContent = index < 0 ? "新增持股" : "編輯持股";
    $("holdingPresetSelect").value = "";
    fillHolding(item);
    if (index < 0) {
      const broker = $("holdingBroker");
      if (!broker.value) broker.value = broker.options[1]?.value || broker.options[1]?.textContent || "";
      const initialPreset = preset(item.code) || preset("00878") || PRESETS[0];
      if (initialPreset) {
        $("holdingPresetSelect").value = initialPreset.code;
        $("holdingPresetSelect").dispatchEvent(new Event("change"));
      }
    }
    showModal("modalAddHolding");
  }

  $("holdingPresetSelect").addEventListener("change", () => {
    const item = preset($("holdingPresetSelect").value);
    if (item) fillHolding({ ...item, broker: $("holdingBroker").value, lots: $("holdingShares").value });
    renderHoldingPreview();
  });
  function renderHoldingPreview() {
    const item = preset($("holdingPresetSelect").value);
    $("holdingAutoPreview").textContent = item
      ? "✅ 系統已自動帶入 " + item.code + " 參考價 " + formatMoney(item.price) + "、" + item.freq + "（" + item.payMonths.join("/") + " 月），不需要自己填！"
      : "";
  }
  $("holdingShares").addEventListener("input", renderHoldingPreview);
  click("btnOpenAddHolding", () => openHolding());
  click("btnQuickAddFromNhi", () => {
    const item = findNhiPreset();
    const name = $("nhiStockName").value.trim();
    openHolding({ ...item, code: item?.code || name.split(/\s+/)[0], name: item?.name || name,
      lots: Math.round(number($("nhiSharesInput").value) * 1000) / 1000,
      divPerShare: number($("nhiDivInput").value), ratio54C: number($("nhiRatio54cInput").value, 100) / 100 });
  });

  function validateHoldings(items) {
    if (!Array.isArray(items)) throw new Error("備份須包含持股清單。");
    return items.map((item, index) => {
      const invalid = () => new Error("第 " + (index + 1) + " 筆持股的欄位格式有誤。");
      if (!item || typeof item !== "object") throw invalid();
      const { broker, code, name, lots, price, divPerShare, ratio54C, payMonths } = item;
      const validText = [broker, code, name].every((value) => typeof value === "string" && value.trim());
      const validNumbers = [lots, price, divPerShare, ratio54C].every((value) =>
        typeof value === "number" && Number.isFinite(value) && value >= 0);
      if (!validText || !validNumbers || lots <= 0 || ratio54C > 1 ||
        !Number.isSafeInteger(Math.round(lots * 1000)) ||
        Math.abs(lots * 1000 - Math.round(lots * 1000)) > 1e-7 ||
        !Number.isFinite(lots * 12000 * (price + divPerShare)) ||
        !Array.isArray(payMonths) || !payMonths.length ||
        payMonths.some((month) => !Number.isInteger(month) || month < 1 || month > 12)) throw invalid();
      return { broker: broker.trim(), code: code.trim().toUpperCase(), name: name.trim(),
        lots, price, divPerShare, ratio54C, payMonths: [...new Set(payMonths)].sort((a, b) => a - b) };
    });
  }

  function saveHoldings(items, notifyOnFailure = true) {
    holdings = items;
    const saved = write("holdings", holdings, notifyOnFailure);
    renderPortfolio();
    notifyBridge();
    notifyBridge();
    return saved;
  }

  click("btnSaveHolding", () => {
    if (!vip) return;
    const item = {};
    Object.entries(holdingFields).forEach(([key, id]) => {
      const input = $(id);
      item[key] = input.type === "number" ? input.valueAsNumber : input.value.trim();
    });
    item.ratio54C /= 100;
    item.payMonths = monthInputs.filter((control) => control.checked).map((control) => +control.value);
    try {
      const [validated] = validateHoldings([item]);
      const next = holdings.slice();
      if (editing < 0) next.push(validated);
      else next[editing] = validated;
      saveHoldings(next);
      closeModal();
    } catch (error) {
      alert("請填妥券商、代號、名稱、張數、市價、配息與 54C 占比，並選擇發放月份。");
    }
  });

  click("btnLoadDemo", () => {
    if (!vip || (holdings.length && !confirm("載入示範會取代目前持股，確定載入？"))) return;
    saveHoldings([
      ["0050", "元大證券", 10], ["0056", "凱基證券", 50],
      ["00878", "國泰證券", 20], ["2330", "富邦證券", 2],
    ].map(([code, broker, lots]) => {
      const { name, price, divPerShare, ratio54C, payMonths } = preset(code);
      return { broker, code, name, lots, price, divPerShare, ratio54C, payMonths };
    }));
  });

  click("btnClearHoldings", () => {
    if (vip && holdings.length && confirm("確定清空所有持股？")) saveHoldings([]);
  });

  function payment(item) {
    const rawGross = Math.round(item.lots * 1000) * item.divPerShare;
    const gross = cents(rawGross);
    const rawTaxable = rawGross * item.ratio54C;
    const fee = feeFor(rawTaxable, nhi.threshold, nhi.rate);
    return { gross, taxable: cents(rawTaxable), fee, net: gross - fee, hit: hitsThreshold(rawTaxable, nhi.threshold) };
  }

  function renderPortfolio() {
    const months = Array.from({ length: 12 }, () => ({ net: 0, warnings: [] }));
    let value = 0;
    let dividend = 0;
    let fees = 0;
    const cards = holdings.map((item, index) => {
      const current = payment(item);
      const marketValue = Math.round(item.lots * 1000) * item.price;
      value += marketValue;
      dividend += current.gross * item.payMonths.length;
      fees += current.fee * item.payMonths.length;
      item.payMonths.forEach((month) => {
        months[month - 1].net += current.net;
        if (current.hit) months[month - 1].warnings.push(item.code + " · " + item.broker);
      });
      const card = node("article");
      const actions = node("div", null, "action-row");
      actions.append(button("編輯", () => openHolding(item, index)),
        button("刪除", () => {
          if (vip && confirm("確定刪除 " + item.code + " " + item.name + "？")) {
            saveHoldings(holdings.filter((_, position) => position !== index));
          }
        }, "button-danger"));
      card.append(node("h3", item.code + " " + item.name), node("p", item.broker, "muted"),
        details([["持有張數", item.lots.toLocaleString("zh-TW") + " 張"],
          ["持股市值", amount(marketValue)], ["單次每股配息", amount(item.divPerShare)],
          ["54C 占比", percent(item.ratio54C * 100)], ["發放月份", item.payMonths.join("、") + " 月"]]),
        actions);
      return card;
    });
    $("kpiTotalValue").textContent = amount(value);
    $("kpiAnnualDiv").textContent = amount(dividend);
    $("kpiAvgYield").textContent = percent(value ? dividend / value * 100 : 0);
    $("kpiAnnualNhi").textContent = amount(fees);
    $("holdingsList").replaceChildren(...(cards.length ? cards : [node("p", "尚未新增持股。")]));
    const max = Math.max(...months.map((month) => month.net));
    const today = new Date();
    $("monthlyCalendar").replaceChildren(...months.map((_, index) => {
      const date = new Date(today.getFullYear(), today.getMonth() + index, 1);
      const month = months[date.getMonth()];
      const tile = node("article");
      const track = node("div", null, "month-bar-track");
      const bar = node("div", null, "month-bar");
      bar.style.width = (!masked && max > 0 ? Math.max(0, month.net) / max * 100 : 0) + "%";
      track.setAttribute("aria-hidden", "true");
      track.append(bar);
      tile.append(node("h3", date.getFullYear() + " 年 " + (date.getMonth() + 1) + " 月"),
        node("p", "實拿 " + amount(month.net)), track);
      if (month.warnings.length) {
        const warning = node("span", "紅燈 " + month.warnings.length + " 筆", "badge badge-red");
        warning.title = month.warnings.join("、");
        tile.append(warning);
      }
      return tile;
    }));
  }

  function backupText() {
    return JSON.stringify({ version: 1, holdings }, null, 2);
  }

  function clearBackupText() {
    const area = $("modalBackup").querySelector("textarea");
    if (!area) return;
    area.value = "";
    area.hidden = true;
  }

  click("btnOpenBackup", () => { if (vip) showModal("modalBackup"); });
  click("btnExportBackup", () => {
    if (!vip) return;
    try {
      const url = URL.createObjectURL(new Blob([backupText()], { type: "application/json;charset=utf-8" }));
      const link = node("a");
      link.href = url;
      link.download = "股息神盾-持股備份.json";
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      alert("無法下載備份，請改用複製純文字備份。");
    }
  });

  click("btnCopyBackupText", async () => {
    if (!vip) return;
    const backup = backupText();
    try {
      await navigator.clipboard.writeText(backup);
      alert("已複製純文字備份。");
      return;
    } catch {
      if (!vip || openDialog !== $("modalBackup")) return;
      if (masked) {
        alert("清除隱私遮罩後可手動複製，或下載 JSON 備份。");
        return;
      }
      const dialog = $("modalBackup").querySelector(".modal-card");
      const area = dialog.querySelector("textarea") || node("textarea");
      area.setAttribute("aria-label", "純文字 JSON 備份");
      area.readOnly = true;
      area.value = backup;
      area.hidden = false;
      dialog.append(area);
      area.select();
      let copied = false;
      try { copied = document.execCommand("copy"); } catch { /* 改由使用者手動複製。 */ }
      if (copied) clearBackupText();
      alert(copied ? "已複製純文字備份。" :
        "瀏覽器未允許自動複製，請手動複製已選取的備份文字。");
    }
  });

  $("inputImportBackup").addEventListener("change", async (event) => {
    const input = event.currentTarget;
    const file = input.files[0];
    input.value = "";
    if (!vip || !file) return;
    try {
      const backup = JSON.parse(await file.text());
      if (!backup || backup.version !== 1) throw new Error("備份版本不支援。");
      const restored = validateHoldings(backup.holdings);
      if (vip && openDialog === $("modalBackup") && confirm("以備份取代目前持股，共 " +
        restored.length + " 筆？")) {
        const saved = saveHoldings(restored, false);
        closeModal();
        alert(saved ? "持股已還原並存於本機" : "已載入目前畫面，但瀏覽器設定限制寫入本機永久保存");
      }
    } catch (error) {
      alert("無法匯入備份。請確認檔案為股息神盾的有效 JSON 備份。");
    }
  });

  function marginalTax(income) {
    const bracket = incomeTax.brackets.find(({ max }) => max === null || income <= max);
    return income * bracket.rate - bracket.progDiff;
  }

  function renderTax() {
    const income = number($("taxNetIncomeInput").value);
    const dividends = number($("taxDividendInput").value);
    const credit = Math.min(dividends * incomeTax.mergeCreditRate, incomeTax.mergeCreditCap);
    const mergedTax = Math.round(marginalTax(income + dividends) - credit);
    const dividendTax = dividends * incomeTax.separateRate;
    const separateTax = Math.round(marginalTax(income) + dividendTax);
    const difference = Math.abs(mergedTax - separateTax);
    const comparison = [
      { title: "合併計稅", tax: mergedTax, explanation: "把股息和其他收入一起算。",
        extra: ["股利抵減稅額（" + percent(incomeTax.mergeCreditRate * 100) + "）", amount(credit)] },
      { title: "分開計稅", tax: separateTax, explanation: "把股息另外算，再加上其他收入的稅。",
        extra: ["股利分開計稅額（" + percent(incomeTax.separateRate * 100) + "）", amount(dividendTax)] },
    ];
    if (state.uiMode === "simple") {
      const winner = mergedTax < separateTax ? comparison[0] : comparison[1];
      const conclusion = node("h2", difference
        ? "🏆 幫你比好了！2027 年 5 月報稅選「" + winner.title +
          "」最划算，直接多省下 " + formatMoney(difference) + "！"
        : "兩種方式算出來一樣，選哪一種都可以。");
      conclusion.style.gridColumn = "1 / -1";
      $("taxCompareContainer").replaceChildren(conclusion, ...comparison.map(({ title, tax, explanation }) => {
        const card = node("article", null, difference && tax === winner.tax ? "is-winner" : "");
        const result = tax < 0 ? "預計可退 " + formatMoney(-tax)
          : tax > 0 ? "預計要繳 " + formatMoney(tax) : "預計不用繳稅";
        card.append(node("h3", title), node("p", explanation), node("strong", result));
        return card;
      }));
      return;
    }
    $("taxCompareContainer").replaceChildren(...comparison.map(({ title, tax, extra }) => {
      const winner = difference > 0 && tax === Math.min(mergedTax, separateTax);
      const card = node("article", null, winner ? "is-winner" : "");
      card.append(node("h3", title), details([extra, [tax < 0 ? "總應納稅額（可退稅）" : "總應納稅額",
        amount(tax)]]));
      if (winner) card.append(node("strong", "推薦方案・省下 " + amount(difference)));
      if (!difference) card.append(node("p", "兩方案稅額相同。"));
      return card;
    }));
  }

  all(".tax-quick-btn").forEach((quick) => quick.addEventListener("click", () => {
    $("taxNetIncomeInput").value = quick.dataset.income;
    syncIncome();
    renderTax();
    notifyBridge();
  }));
  all("#taxSalaryTiers .salary-tier-btn").forEach((tier) => tier.addEventListener("click", () => {
    all("#taxSalaryTiers .salary-tier-btn").forEach((button) => button.setAttribute("aria-pressed", String(button === tier)));
    $("taxNetIncomeInput").value = tier.dataset.net;
    $("taxNetIncomeRange").value = tier.dataset.net;
    renderTax();
    $("taxSimpleSummary").textContent = "已依您選擇的年薪等級自動扣除 2026 標準免稅額估算，並納入預估股利 " + formatMoney(number($("taxDividendInput").value)) + " 試算。";
  }));
  $("taxDividendInput").addEventListener("input", renderTax);
  click("btnSyncPortfolioDiv", () => {
    if (!vip) return;
    $("taxDividendInput").value = Math.round(holdings.reduce((total, item) =>
      total + payment(item).taxable * item.payMonths.length, 0));
    renderTax();
  });

  const modeButtons = [$("btnModeSimple"), $("btnModePro")];
  function applyUiMode(mode) {
    state.uiMode = mode;
    document.body.classList.toggle("mode-simple", mode === "simple");
    document.body.classList.toggle("mode-pro", mode === "pro");
    modeButtons.forEach((control) => {
      const selected = control.dataset.mode === mode;
      control.classList.toggle("is-active", selected);
      control.setAttribute("aria-pressed", String(selected));
    });
    $("modeHint").textContent = mode === "simple"
      ? "已隱藏複雜術語，只要選股票＋拉張數就能秒懂"
      : "已展開自訂配息、54C 股利所得占比與法規模擬參數";
    write("uiMode", mode, false);
    renderNhi();
    renderEtfs();
    renderTax();
    notifyBridge();
  }

  modeButtons.forEach((control) => control.addEventListener("click", (event) => {
    // index.html 也綁定了模式按鈕，避免其處理器覆寫模式提示。
    event.stopImmediatePropagation();
    applyUiMode(control.dataset.mode);
  }));

  selectTab("nhi");
  setTheme(read("theme", "light"));
  renderVip();
  applyUiMode(state.uiMode);
  renderPrivacy();
}());

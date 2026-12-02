(function () {
  "use strict";

  const bridge = window.APP_BRIDGE;
  const data = window.APP_DATA;
  if (!bridge || !data) return;
  const $ = (id) => document.getElementById(id);
  const money = (value) => bridge.formatMoney(Number.isFinite(value) ? value : 0);
  const num = (id) => Math.max(0, Number($(id)?.value) || 0);
  const presets = Array.isArray(data.PRESETS) ? data.PRESETS : [];
  const nhi = data.TAX_RULES?.nhi || { threshold: 20000, rate: 0.0211, maxCap: Infinity };
  const node = (tag, text, cls) => { const el = document.createElement(tag); if (text != null) el.textContent = text; if (cls) el.className = cls; return el; };
  const safe = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const feeFor = (taxable) => taxable >= nhi.threshold && taxable > 0 ? Math.round(Math.min(taxable, nhi.maxCap || Infinity) * nhi.rate) : 0;
  const byCode = (code) => presets.find((p) => p.code === code);
  const lists = { classic: ["0056", "00878", "00919"], growth: ["0050", "00878", "00713"], stable: ["0056", "00878", "00713"] };

  function renderGoal() {
    const box = $("goalTeamResult"); if (!box) return;
    const target = num("goalMonthlyInput"), codes = lists[$("goalStyleSelect")?.value] || lists.classic;
    const team = codes.map(byCode).filter((p) => p && Number.isFinite(p.price) && p.price > 0 && Number.isFinite(p.divPerShare) && p.divPerShare > 0);
    if (!team.length) { box.textContent = "目前沒有可用的 ETF 預設資料。"; return; }
    const annualTarget = target * 12;
    const items = team.map((p) => {
      const payCount = Math.max(1, p.payMonths?.length || 1);
      const lotNeed = annualTarget <= 0 ? 0 : Math.ceil((annualTarget / team.length) / (p.divPerShare * payCount * 1000) * 1000) / 1000;
      return { broker: "", code: p.code, name: p.name, lots: lotNeed, price: p.price, divPerShare: p.divPerShare, ratio54C: p.ratio54C ?? 1, payMonths: [...(p.payMonths || [1, 4, 7, 10])] };
    });
    const annualDividend = items.reduce((s, h) => s + h.lots * 1000 * h.divPerShare * h.payMonths.length, 0);
    const principal = items.reduce((s, h) => s + h.lots * 1000 * h.price, 0);
    const diversifiedFee = items.reduce((s, h) => s + feeFor(h.lots * 1000 * h.divPerShare * (h.ratio54C || 0) ) * h.payMonths.length, 0);
    const single = team.reduce((best, p) => p.divPerShare > best.divPerShare ? p : best, team[0]);
    const singleLots = annualTarget <= 0 || single.divPerShare <= 0 || single.price <= 0 ? 0 : Math.ceil(annualTarget / (single.divPerShare * (single.payMonths?.length || 1) * 1000) * 1000) / 1000;
    const singleFee = feeFor(singleLots * 1000 * single.divPerShare * (single.ratio54C ?? 1)) * (single.payMonths?.length || 1);
    const saved = Math.max(0, singleFee - diversifiedFee);
    const content = node("div");
    const head = node("p", "建議組合：" + team.map((p) => p.code).join("＋") + "；預估月均股息 " + money(annualDividend / 12)); content.append(head);
    const table = node("div", null, "data-list");
    items.forEach((h) => { const card = node("div"); card.append(node("strong", h.code + " " + h.name), node("p", "建議 " + h.lots + " 張｜預估本金 " + money(h.lots * 1000 * h.price))); table.append(card); });
    content.append(table, node("p", "預估總本金：" + money(principal)), node("p", "分散後全年二代健保費：約 " + money(diversifiedFee)), node("p", "單壓 " + single.code + " 年配／季配估計健保費：約 " + money(singleFee)), node("strong", "🎉 分散組隊省下約 " + money(saved) + " 健保費"));
    box.replaceChildren(content);
    box.dataset.goalItems = JSON.stringify(items);
  }

  function pair(rangeId, inputId, render) {
    const range = $(rangeId), input = $(inputId); if (!range || !input) return;
    const sync = (source, target) => { source.addEventListener("input", () => { target.value = source.value; render(); }); };
    sync(range, input); sync(input, range);
  }
  pair("goalMonthlyRange", "goalMonthlyInput", renderGoal);
  $("goalStyleSelect")?.addEventListener("change", renderGoal);
  $("btnApplyGoalTeam")?.addEventListener("click", () => {
    const items = JSON.parse($("goalTeamResult")?.dataset.goalItems || "[]");
    if (items.length && bridge.applyHoldingsFromGoal(items)) window.alert("已將建議組合帶入持股清單！");
  });

  function getHoldings() { return bridge.getState()?.holdings || []; }
  function dividendEvents(monthsAhead) {
    const now = new Date(), end = new Date(now.getFullYear(), now.getMonth() + monthsAhead, now.getDate());
    const result = [];
    getHoldings().forEach((h) => (h.payMonths || []).forEach((month) => {
      let year = now.getFullYear();
      if (month - 1 < now.getMonth()) year++;
      let date = new Date(year, month - 1, 15);
      while (date < now && date <= end) date = new Date(date.getFullYear() + 1, month - 1, 15);
      if (date >= now && date <= end) result.push({ date, h });
    }));
    return result.sort((a, b) => a.date - b.date);
  }
  function renderIcsPreview() {
    const box = $("icsEventPreview"); if (!box) return;
    const events = dividendEvents(6);
    if (!getHoldings().length) { box.replaceChildren(node("p", "目前沒有持股，請先載入範例或新增持股，再查看領息倒數。")); return; }
    if (!events.length) { box.replaceChildren(node("p", "接下來 6 個月沒有預計領息事件。")); return; }
    box.replaceChildren(...events.map(({ date, h }) => {
      const card = node("article");
      card.append(node("strong", "📆 " + date.toLocaleDateString("zh-TW") + "｜" + h.code + " " + h.name), node("p", "預計領息日倒數 " + Math.max(0, Math.ceil((date - new Date()) / 86400000)) + " 天"));
      return card;
    }));
  }
  const icsDate = (d) => d.getUTCFullYear() + String(d.getUTCMonth() + 1).padStart(2, "0") + String(d.getUTCDate()).padStart(2, "0");
  const icsStamp = (d) => icsDate(d) + "T" + String(d.getUTCHours()).padStart(2, "0") + String(d.getUTCMinutes()).padStart(2, "0") + String(d.getUTCSeconds()).padStart(2, "0") + "Z";
  const icsEscape = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
  $("btnDownloadIcs")?.addEventListener("click", () => {
    if (!getHoldings().length) { window.alert("請先載入範例或新增持股，再匯出行事曆。"); return; }
    const events = dividendEvents(12), lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//股息神盾//VIP Dividend Reminders//ZH-TW", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
    events.forEach(({ date, h }, i) => {
      const start = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
      const reminder = new Date(start); reminder.setUTCDate(reminder.getUTCDate() - 5);
      lines.push("BEGIN:VEVENT", "UID:dividend-" + Date.now() + "-" + i + "@dividend-shield", "DTSTAMP:" + icsStamp(new Date()), "DTSTART;VALUE=DATE:" + icsDate(start), "DTEND;VALUE=DATE:" + icsDate(new Date(start.getTime() + 86400000)), "SUMMARY:" + icsEscape(h.code + " 預計領息提醒"), "DESCRIPTION:" + icsEscape(h.name + " 預計領息。提醒：除息日與最後買進日請以公開資訊觀測站及券商公告為準。"), "END:VEVENT", "BEGIN:VEVENT", "UID:last-buy-" + Date.now() + "-" + i + "@dividend-shield", "DTSTAMP:" + icsStamp(new Date()), "DTSTART;VALUE=DATE:" + icsDate(reminder), "DTEND;VALUE=DATE:" + icsDate(new Date(reminder.getTime() + 86400000)), "SUMMARY:" + icsEscape(h.code + " 留意最後買進日"), "DESCRIPTION:" + icsEscape("此為提前 5 日的留意提醒，實際最後買進日依交易所及券商公告。"), "END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    const blob = new Blob(["\uFEFF" + lines.join("\r\n") + "\r\n"], { type: "text/calendar;charset=utf-8" });
    const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.download = "股息神盾_領息提醒行事曆.ics"; link.click(); URL.revokeObjectURL(link.href);
  });

  function renderCompound() {
    const chart = $("compoundChartContainer"), milestones = $("compoundMilestones"); if (!chart || !milestones) return;
    const years = Math.max(1, Math.floor(num("compoundYearsInput"))), monthly = num("compoundMonthlyInput"), initial = num("compoundInitInput"), rate = num("compoundYieldInput") / 100;
    const reinvest = $("compoundReinvestCheck")?.checked, goal = num("compoundSalaryInput");
    let asset = initial; const rows = [{ year: 0, asset }];
    for (let y = 1; y <= years; y++) { for (let m = 0; m < 12; m++) asset = (asset + monthly) * (reinvest ? Math.pow(1 + rate, 1 / 12) : 1); rows.push({ year: y, asset }); }
    const max = Math.max(asset, 1); const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("viewBox", "0 0 900 300"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "逐年預估資產長條圖");
    const step = Math.max(1, Math.ceil(years / 10)), barW = 760 / rows.length;
    rows.forEach((r, i) => {
      const x = 60 + i * barW, height = Math.max(2, r.asset / max * 210);
      const rect = document.createElementNS(svg.namespaceURI, "rect"); rect.setAttribute("x", x + 2); rect.setAttribute("y", 245 - height); rect.setAttribute("width", Math.max(2, barW - 4)); rect.setAttribute("height", height); rect.setAttribute("rx", 4); rect.setAttribute("fill", "currentColor"); rect.setAttribute("opacity", "0.75"); svg.append(rect);
      if (r.year === years || r.year % step === 0) { const label = document.createElementNS(svg.namespaceURI, "text"); label.setAttribute("x", x + barW / 2); label.setAttribute("y", 270); label.setAttribute("text-anchor", "middle"); label.setAttribute("font-size", "12"); label.textContent = "第" + r.year + "年"; svg.append(label); }
    });
    chart.replaceChildren(node("p", "最終預估總資產：" + money(asset) + "｜每月被動股息：約 " + money(asset * rate / 12)), svg);
    const targets = [{ title: "📱 股息破 $2,000，繳手機水電費", value: 2000 }, { title: "🏠 股息破 $15,000，付房租", value: 15000 }, { title: "🎉 超越目標月薪", value: goal }];
    milestones.replaceChildren(...targets.map((m) => {
      let a = initial, reached = a * rate / 12 >= m.value ? 0 : null;
      for (let y = 1; y <= years && reached == null; y++) { for (let month = 0; month < 12; month++) a = (a + monthly) * (reinvest ? Math.pow(1 + rate, 1 / 12) : 1); if (a * rate / 12 >= m.value) reached = y; }
      const progress = Math.min(100, Math.round((asset * rate / 12) / Math.max(1, m.value) * 100));
      return node("article", m.title + "｜" + (reached == null ? "目前進度 " + progress + "%，設定年限內持續累積" : "預計第 " + reached + " 年達成"));
    }));
  }
  pair("compoundMonthlyRange", "compoundMonthlyInput", renderCompound);
  pair("compoundYearsRange", "compoundYearsInput", renderCompound);
  ["compoundInitInput", "compoundYieldInput", "compoundReinvestCheck", "compoundSalaryInput"].forEach((id) => $(id)?.addEventListener("input", renderCompound));
  $("compoundReinvestCheck")?.addEventListener("change", renderCompound);
  const compoundScenarios = {
    small: { monthly: 5000, years: 15, yield: 6, salary: 40000, fallback: 100000 },
    office: { monthly: 15000, years: 15, yield: 6, salary: 55000, fallback: 300000 },
    fire: { monthly: 30000, years: 15, yield: 6.5, salary: 70000, fallback: 500000 }
  };
  $("compoundPresetBtns")?.querySelectorAll(".compound-preset-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const scenario = compoundScenarios[button.dataset.scenario];
      if (!scenario) return;
      $("compoundPresetBtns").querySelectorAll(".compound-preset-btn").forEach((preset) => preset.setAttribute("aria-pressed", String(preset === button)));
      const holdings = getHoldings();
      const marketValue = holdings.reduce((total, holding) => total + (Number(holding.lots) || 0) * 1000 * (Number(holding.price) || 0), 0);
      const values = {
        compoundMonthlyInput: scenario.monthly,
        compoundYearsInput: scenario.years,
        compoundInitInput: marketValue > 0 ? Math.round(marketValue) : scenario.fallback,
        compoundYieldInput: scenario.yield,
        compoundSalaryInput: scenario.salary
      };
      Object.entries(values).forEach(([id, value]) => { if ($(id)) $(id).value = String(value); });
      if ($("compoundMonthlyRange")) $("compoundMonthlyRange").value = String(scenario.monthly);
      if ($("compoundYearsRange")) $("compoundYearsRange").value = String(scenario.years);
      if ($("compoundReinvestCheck")) $("compoundReinvestCheck").checked = true;
      renderCompound();
    });
  });

  function renderRebalance() {
    const box = $("rebalanceResult"); if (!box) return;
    const holdings = getHoldings();
    if (!holdings.length) { box.replaceChildren(node("p", "目前沒有持股，先新增或載入範例，幫手就能依配置建議分錢。")); return; }
    const budget = num("rebalanceBudgetInput"), mode = $("rebalanceMode")?.value || "equal";
    const values = holdings.map((h) => h.lots * 1000 * h.price), total = values.reduce((a, b) => a + b, 0);
    let weights = holdings.map(() => 1 / holdings.length);
    if (mode === "proportional" && total > 0) weights = values.map((v) => v / total);
    if (mode === "smallest") { const min = Math.min(...values); weights = values.map((v) => v === min ? 1 : 0); const count = weights.filter(Boolean).length; weights = weights.map((v) => v / count); }
    box.replaceChildren(...holdings.map((h, i) => {
      const alloc = budget * weights[i], shares = h.price > 0 ? Math.floor(alloc / h.price) : 0, spent = shares * h.price;
      const card = node("article"); card.append(node("strong", h.code + " " + h.name), node("p", "建議分配 " + money(alloc)), node("p", "約買進 " + shares.toLocaleString("zh-TW") + " 股（" + money(spent) + "）"), node("p", "此檔零頭現金 " + money(alloc - spent))); return card;
    }), node("p", "總預算 " + money(budget) + "｜配置後未投入零頭 " + money(budget - holdings.reduce((sum, h, i) => sum + Math.floor(budget * weights[i] / Math.max(h.price, 1)) * h.price, 0))));
  }
  pair("rebalanceBudgetRange", "rebalanceBudgetInput", renderRebalance);
  $("rebalanceMode")?.addEventListener("change", renderRebalance);
  ["goalMonthlyInput", "compoundMonthlyInput", "compoundYearsInput", "rebalanceBudgetInput"].forEach((id) => $(id)?.addEventListener("input", () => {}));

  renderGoal(); renderCompound(); renderIcsPreview(); renderRebalance();
  bridge.subscribe(() => { renderGoal(); renderCompound(); renderIcsPreview(); renderRebalance(); });
})();

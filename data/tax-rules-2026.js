window.APP_DATA = window.APP_DATA || {};

window.APP_DATA.TAX_RULES = {
  version: "v1.0.0",
  lawYear: 2026,
  updatedAt: "2026-12-02",
  nhi: {
    rate: 0.0211,
    threshold: 20000,
    maxCap: 10000000,
    stockDividendParValue: 10,
    note: "2026 現行單筆給付達 20,000 元（含）以上全額扣繳 2.11%；ETF 僅計入 54C 股利所得，平準金與資本利得免扣。",
  },
  incomeTax: {
    mergeCreditRate: 0.085,
    mergeCreditCap: 80000,
    separateRate: 0.28,
    brackets: [
      { max: 610000, rate: 0.05, progDiff: 0 },
      { max: 1380000, rate: 0.12, progDiff: 42700 },
      { max: 2770000, rate: 0.20, progDiff: 153100 },
      { max: 5190000, rate: 0.30, progDiff: 430100 },
      { max: null, rate: 0.40, progDiff: 949100 },
    ],
  },
  changelog: [
    { date: "2026-12-02", version: "v1.0.0", title: "建立補充保費參數", detail: "收錄費率、單筆扣繳門檻、計費上限與股票股利面額。" },
    { date: "2026-12-02", version: "v1.0.0", title: "收錄股利課稅參數", detail: "納入合併計稅抵減比率與上限，以及分開計稅稅率。" },
    { date: "2026-12-02", version: "v1.0.0", title: "建立綜合所得稅級距", detail: "新增五個級距的上限、稅率與累進差額。" },
  ],
};

window.APP_DATA = window.APP_DATA || {};
window.APP_DATA.LIVE_MARKET = {
  "fetchedAt": "2026-12-21T07:53:45.632Z",
  "source": "證交所收盤價、櫃買中心收盤價、證交所除權息預告、證交所 ETF 預估淨值",
  "quotes": {
    "2330": {
      "price": 2125,
      "change": 35,
      "tradeDate": "2026-12-18"
    },
    "2412": {
      "price": 172.5,
      "change": 1.5,
      "tradeDate": "2026-12-18"
    },
    "2884": {
      "price": 38,
      "change": 0.05,
      "tradeDate": "2026-12-18"
    },
    "2886": {
      "price": 44.75,
      "change": -1.45,
      "tradeDate": "2026-12-18"
    },
    "2891": {
      "price": 52.8,
      "change": -1.8,
      "tradeDate": "2026-12-18"
    },
    "0050": {
      "price": 90,
      "change": 0.05,
      "tradeDate": "2026-12-18",
      "nav": 92.95
    },
    "0056": {
      "price": 44.97,
      "change": -0.34,
      "tradeDate": "2026-12-18",
      "nav": 45.67
    },
    "006208": {
      "price": 202.55,
      "change": 0.4,
      "tradeDate": "2026-12-18",
      "nav": 209.12
    },
    "00662": {
      "price": 23.05,
      "change": 0.56,
      "tradeDate": "2026-12-18",
      "nav": 23.56
    },
    "00713": {
      "price": 59.1,
      "change": 0.35,
      "tradeDate": "2026-12-18",
      "nav": 58.24
    },
    "00757": {
      "price": 133.4,
      "change": 3.65,
      "tradeDate": "2026-12-18",
      "nav": 137.49
    },
    "00830": {
      "price": 71.85,
      "change": 1.9,
      "tradeDate": "2026-12-18",
      "nav": 74.4
    },
    "00878": {
      "price": 27.66,
      "change": -0.07,
      "tradeDate": "2026-12-18",
      "nav": 28.18
    },
    "00881": {
      "price": 38.04,
      "change": 0.04,
      "tradeDate": "2026-12-18",
      "nav": 39.15
    },
    "00891": {
      "price": 27.5,
      "change": -0.2,
      "tradeDate": "2026-12-18",
      "nav": 28.38
    },
    "00892": {
      "price": 28.76,
      "change": -0.2,
      "tradeDate": "2026-12-18",
      "nav": 29.71
    },
    "00900": {
      "price": 16.39,
      "change": 0.05,
      "tradeDate": "2026-12-18",
      "nav": 16.74
    },
    "00915": {
      "price": 27.61,
      "change": 0.03,
      "tradeDate": "2026-12-18",
      "nav": 28.37
    },
    "00918": {
      "price": 27.36,
      "change": 0,
      "tradeDate": "2026-12-18",
      "nav": 28.02
    },
    "00919": {
      "price": 25.64,
      "change": 0.07,
      "tradeDate": "2026-12-18",
      "nav": 26.22
    },
    "00922": {
      "price": 32.77,
      "change": -0.01,
      "tradeDate": "2026-12-18",
      "nav": 33.78
    },
    "00923": {
      "price": 32.52,
      "change": 0.04,
      "tradeDate": "2026-12-18",
      "nav": 33.5
    },
    "00929": {
      "price": 22.61,
      "change": 0.05,
      "tradeDate": "2026-12-18",
      "nav": 23.25
    },
    "00934": {
      "price": 25.28,
      "change": 0.05,
      "tradeDate": "2026-12-18",
      "nav": 25.94
    },
    "00936": {
      "price": 18.84,
      "change": 0,
      "tradeDate": "2026-12-18",
      "nav": 19.28
    },
    "00939": {
      "price": 20.44,
      "change": 0.13,
      "tradeDate": "2026-12-18",
      "nav": 20.77
    },
    "00940": {
      "price": 11.15,
      "change": 0.03,
      "tradeDate": "2026-12-18",
      "nav": 11.46
    },
    "00679B": {
      "price": 26.5,
      "change": -0.06,
      "tradeDate": "2026-12-18",
      "nav": 26.3917
    },
    "00687B": {
      "price": 27.5,
      "change": -0.09,
      "tradeDate": "2026-12-18",
      "nav": 27.372
    },
    "00720B": {
      "price": 32.26,
      "change": 0.09,
      "tradeDate": "2026-12-18",
      "nav": 32.3172
    },
    "00751B": {
      "price": 31,
      "change": 0.09,
      "tradeDate": "2026-12-18",
      "nav": 30.5483
    },
    "00937B": {
      "price": 14.28,
      "change": 0.06,
      "tradeDate": "2026-12-18",
      "nav": 14.3182
    }
  },
  "upcomingExDiv": [
    {
      "code": "00713",
      "name": "元大台灣高息低波",
      "exDate": "2026-12-21",
      "cashDiv": 1.25
    },
    {
      "code": "00939",
      "name": "統一台灣高息動能",
      "exDate": "2027-01-04",
      "cashDiv": null
    }
  ]
};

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

window.APP_DATA = window.APP_DATA || {};
window.APP_DATA.LIVE_MARKET = {
  "fetchedAt": "2026-12-25T07:41:34.136Z",
  "source": "證交所收盤價、證交所除權息預告、證交所 ETF 預估淨值",
  "quotes": {
    "2330": {
      "price": 2120,
      "change": 55,
      "tradeDate": "2026-12-24"
    },
    "2412": {
      "price": 170,
      "change": 0.5,
      "tradeDate": "2026-12-24"
    },
    "2884": {
      "price": 36.7,
      "change": -0.3,
      "tradeDate": "2026-12-24"
    },
    "2886": {
      "price": 42.7,
      "change": 0,
      "tradeDate": "2026-12-24"
    },
    "2891": {
      "price": 56.4,
      "change": 1.2,
      "tradeDate": "2026-12-24"
    },
    "0050": {
      "price": 89.25,
      "change": 2.2,
      "tradeDate": "2026-12-24",
      "nav": 89.07
    },
    "0056": {
      "price": 44.76,
      "change": 0.44,
      "tradeDate": "2026-12-24",
      "nav": 44.83
    },
    "006208": {
      "price": 200.95,
      "change": 4.8,
      "tradeDate": "2026-12-24",
      "nav": 200.41
    },
    "00662": {
      "price": 23.68,
      "change": 0.39,
      "tradeDate": "2026-12-24",
      "nav": 23.64
    },
    "00713": {
      "price": 57.8,
      "change": 0.3,
      "tradeDate": "2026-12-24",
      "nav": 57.81
    },
    "00757": {
      "price": 138.85,
      "change": 2.15,
      "tradeDate": "2026-12-24",
      "nav": 138.25
    },
    "00830": {
      "price": 71.75,
      "change": 2,
      "tradeDate": "2026-12-24",
      "nav": 71.82
    },
    "00878": {
      "price": 27.71,
      "change": 0.26,
      "tradeDate": "2026-12-24",
      "nav": 27.72
    },
    "00881": {
      "price": 37.19,
      "change": 0.9,
      "tradeDate": "2026-12-24",
      "nav": 37.09
    },
    "00891": {
      "price": 26.95,
      "change": 0.48,
      "tradeDate": "2026-12-24",
      "nav": 26.84
    },
    "00892": {
      "price": 28.02,
      "change": 0.12,
      "tradeDate": "2026-12-24",
      "nav": 27.99
    },
    "00900": {
      "price": 16.67,
      "change": 0.23,
      "tradeDate": "2026-12-24",
      "nav": 16.78
    },
    "00915": {
      "price": 27.9,
      "change": 0.24,
      "tradeDate": "2026-12-24",
      "nav": 28.01
    },
    "00918": {
      "price": 27.71,
      "change": 0.28,
      "tradeDate": "2026-12-24",
      "nav": 27.76
    },
    "00919": {
      "price": 26.16,
      "change": 0.29,
      "tradeDate": "2026-12-24",
      "nav": 26.27
    },
    "00922": {
      "price": 32.26,
      "change": 0.63,
      "tradeDate": "2026-12-24",
      "nav": 32.34
    },
    "00923": {
      "price": 31.99,
      "change": 0.69,
      "tradeDate": "2026-12-24",
      "nav": 31.95
    },
    "00929": {
      "price": 23.08,
      "change": 0.19,
      "tradeDate": "2026-12-24",
      "nav": 23.05
    },
    "00934": {
      "price": 26.08,
      "change": 0.19,
      "tradeDate": "2026-12-24",
      "nav": 26.1
    },
    "00936": {
      "price": 19.22,
      "change": 0.26,
      "tradeDate": "2026-12-24",
      "nav": 19.38
    },
    "00939": {
      "price": 20.44,
      "change": 0.17,
      "tradeDate": "2026-12-24",
      "nav": 20.44
    },
    "00940": {
      "price": 11.4,
      "change": 0.1,
      "tradeDate": "2026-12-24",
      "nav": 11.44
    },
    "00679B": {
      "nav": 26.2513
    },
    "00720B": {
      "nav": 32.2007
    },
    "00751B": {
      "nav": 30.4161
    },
    "00687B": {
      "nav": 27.2325
    },
    "00937B": {
      "nav": 14.2579
    }
  },
  "upcomingExDiv": [
    {
      "code": "00939",
      "name": "統一台灣高息動能",
      "exDate": "2027-01-04",
      "cashDiv": null
    },
    {
      "code": "00940",
      "name": "元大台灣價值高息",
      "exDate": "2027-01-07",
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

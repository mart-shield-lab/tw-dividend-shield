window.APP_DATA = window.APP_DATA || {};
window.APP_DATA.LIVE_MARKET = {
  "fetchedAt": "2026-12-29T07:48:34.265Z",
  "source": "證交所收盤價、櫃買中心收盤價、證交所除權息預告、證交所 ETF 預估淨值",
  "quotes": {
    "2330": {
      "price": 2120,
      "change": 0,
      "tradeDate": "2026-12-28"
    },
    "2412": {
      "price": 169,
      "change": -1,
      "tradeDate": "2026-12-28"
    },
    "2884": {
      "price": 36.2,
      "change": -0.5,
      "tradeDate": "2026-12-28"
    },
    "2886": {
      "price": 42.3,
      "change": -0.4,
      "tradeDate": "2026-12-28"
    },
    "2891": {
      "price": 55.7,
      "change": -0.7,
      "tradeDate": "2026-12-28"
    },
    "0050": {
      "price": 88.85,
      "change": -0.4,
      "tradeDate": "2026-12-28",
      "nav": 90.73
    },
    "0056": {
      "price": 44.66,
      "change": -0.1,
      "tradeDate": "2026-12-28",
      "nav": 45.69
    },
    "006208": {
      "price": 199.9,
      "change": -1.05,
      "tradeDate": "2026-12-28",
      "nav": 204.14
    },
    "00662": {
      "price": 23.6,
      "change": -0.08,
      "tradeDate": "2026-12-28",
      "nav": 23.71
    },
    "00713": {
      "price": 57.45,
      "change": -0.35,
      "tradeDate": "2026-12-28",
      "nav": 57.83
    },
    "00757": {
      "price": 138.55,
      "change": -0.3,
      "tradeDate": "2026-12-28",
      "nav": 137.97
    },
    "00830": {
      "price": 70,
      "change": -1.75,
      "tradeDate": "2026-12-28",
      "nav": 71.74
    },
    "00878": {
      "price": 27.62,
      "change": -0.09,
      "tradeDate": "2026-12-28",
      "nav": 28.25
    },
    "00881": {
      "price": 37.12,
      "change": -0.07,
      "tradeDate": "2026-12-28",
      "nav": 38.19
    },
    "00891": {
      "price": 26.77,
      "change": -0.18,
      "tradeDate": "2026-12-28",
      "nav": 27.59
    },
    "00892": {
      "price": 27.92,
      "change": -0.1,
      "tradeDate": "2026-12-28",
      "nav": 29.04
    },
    "00900": {
      "price": 16.68,
      "change": 0.01,
      "tradeDate": "2026-12-28",
      "nav": 16.96
    },
    "00915": {
      "price": 27.74,
      "change": -0.16,
      "tradeDate": "2026-12-28",
      "nav": 28.22
    },
    "00918": {
      "price": 27.64,
      "change": -0.07,
      "tradeDate": "2026-12-28",
      "nav": 27.98
    },
    "00919": {
      "price": 25.97,
      "change": -0.19,
      "tradeDate": "2026-12-28",
      "nav": 26.38
    },
    "00922": {
      "price": 32.21,
      "change": -0.05,
      "tradeDate": "2026-12-28",
      "nav": 33.06
    },
    "00923": {
      "price": 31.83,
      "change": -0.16,
      "tradeDate": "2026-12-28",
      "nav": 32.71
    },
    "00929": {
      "price": 22.94,
      "change": -0.14,
      "tradeDate": "2026-12-28",
      "nav": 23.45
    },
    "00934": {
      "price": 26.09,
      "change": 0.01,
      "tradeDate": "2026-12-28",
      "nav": 26.54
    },
    "00936": {
      "price": 19.22,
      "change": 0,
      "tradeDate": "2026-12-28",
      "nav": 19.53
    },
    "00939": {
      "price": 20.27,
      "change": -0.17,
      "tradeDate": "2026-12-28",
      "nav": 20.62
    },
    "00940": {
      "price": 11.35,
      "change": -0.05,
      "tradeDate": "2026-12-28",
      "nav": 11.59
    },
    "00679B": {
      "price": 26.25,
      "change": -0.04,
      "tradeDate": "2026-12-28",
      "nav": 26.0175
    },
    "00687B": {
      "price": 27.23,
      "change": -0.04,
      "tradeDate": "2026-12-28",
      "nav": 26.995
    },
    "00720B": {
      "price": 32.22,
      "change": -0.01,
      "tradeDate": "2026-12-28",
      "nav": 32.1242
    },
    "00751B": {
      "price": 30.47,
      "change": 0,
      "tradeDate": "2026-12-28",
      "nav": 30.3499
    },
    "00937B": {
      "price": 14.27,
      "change": 0,
      "tradeDate": "2026-12-28",
      "nav": 14.2356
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

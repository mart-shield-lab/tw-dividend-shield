window.APP_DATA = window.APP_DATA || {};
window.APP_DATA.LIVE_MARKET = {
  "fetchedAt": "2026-12-24T07:41:48.146Z",
  "source": "證交所收盤價、櫃買中心收盤價、證交所除權息預告、證交所 ETF 預估淨值",
  "quotes": {
    "2330": {
      "price": 2065,
      "change": -80,
      "tradeDate": "2026-12-23"
    },
    "2412": {
      "price": 169.5,
      "change": -3,
      "tradeDate": "2026-12-23"
    },
    "2884": {
      "price": 37,
      "change": -1.05,
      "tradeDate": "2026-12-23"
    },
    "2886": {
      "price": 42.7,
      "change": 0.5,
      "tradeDate": "2026-12-23"
    },
    "2891": {
      "price": 55.2,
      "change": 0.1,
      "tradeDate": "2026-12-23"
    },
    "0050": {
      "price": 87.05,
      "change": -3.4,
      "tradeDate": "2026-12-23",
      "nav": 89.07
    },
    "0056": {
      "price": 44.32,
      "change": -0.91,
      "tradeDate": "2026-12-23",
      "nav": 44.83
    },
    "006208": {
      "price": 196.15,
      "change": -7.4,
      "tradeDate": "2026-12-23",
      "nav": 200.41
    },
    "00662": {
      "price": 23.29,
      "change": -0.29,
      "tradeDate": "2026-12-23",
      "nav": 23.6
    },
    "00713": {
      "price": 57.5,
      "change": -0.5,
      "tradeDate": "2026-12-23",
      "nav": 57.81
    },
    "00757": {
      "price": 136.7,
      "change": -1.2,
      "tradeDate": "2026-12-23",
      "nav": 137.99
    },
    "00830": {
      "price": 69.75,
      "change": -2.65,
      "tradeDate": "2026-12-23",
      "nav": 71.84
    },
    "00878": {
      "price": 27.45,
      "change": -0.52,
      "tradeDate": "2026-12-23",
      "nav": 27.72
    },
    "00881": {
      "price": 36.29,
      "change": -1.66,
      "tradeDate": "2026-12-23",
      "nav": 37.09
    },
    "00891": {
      "price": 26.47,
      "change": -1.33,
      "tradeDate": "2026-12-23",
      "nav": 26.84
    },
    "00892": {
      "price": 27.9,
      "change": -1.63,
      "tradeDate": "2026-12-23",
      "nav": 27.99
    },
    "00900": {
      "price": 16.44,
      "change": -0.19,
      "tradeDate": "2026-12-23",
      "nav": 16.78
    },
    "00915": {
      "price": 27.66,
      "change": -0.45,
      "tradeDate": "2026-12-23",
      "nav": 28.01
    },
    "00918": {
      "price": 27.43,
      "change": -0.42,
      "tradeDate": "2026-12-23",
      "nav": 27.76
    },
    "00919": {
      "price": 25.87,
      "change": -0.28,
      "tradeDate": "2026-12-23",
      "nav": 26.27
    },
    "00922": {
      "price": 31.63,
      "change": -1.37,
      "tradeDate": "2026-12-23",
      "nav": 32.34
    },
    "00923": {
      "price": 31.3,
      "change": -1.41,
      "tradeDate": "2026-12-23",
      "nav": 31.95
    },
    "00929": {
      "price": 22.89,
      "change": -0.4,
      "tradeDate": "2026-12-23",
      "nav": 23.05
    },
    "00934": {
      "price": 25.89,
      "change": -0.14,
      "tradeDate": "2026-12-23",
      "nav": 26.1
    },
    "00936": {
      "price": 18.96,
      "change": -0.29,
      "tradeDate": "2026-12-23",
      "nav": 19.38
    },
    "00939": {
      "price": 20.27,
      "change": -0.31,
      "tradeDate": "2026-12-23",
      "nav": 20.44
    },
    "00940": {
      "price": 11.3,
      "change": -0.15,
      "tradeDate": "2026-12-23",
      "nav": 11.44
    },
    "00679B": {
      "price": 26.27,
      "change": -0.08,
      "tradeDate": "2026-12-23",
      "nav": 26.2704
    },
    "00687B": {
      "price": 27.29,
      "change": -0.05,
      "tradeDate": "2026-12-23",
      "nav": 27.2546
    },
    "00720B": {
      "price": 32.16,
      "change": -0.12,
      "tradeDate": "2026-12-23",
      "nav": 32.2075
    },
    "00751B": {
      "price": 30.39,
      "change": -0.12,
      "tradeDate": "2026-12-23",
      "nav": 30.4226
    },
    "00937B": {
      "price": 14.25,
      "change": -0.06,
      "tradeDate": "2026-12-23",
      "nav": 14.2609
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

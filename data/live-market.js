window.APP_DATA = window.APP_DATA || {};
window.APP_DATA.LIVE_MARKET = {
  "fetchedAt": "2026-12-22T07:41:43.273Z",
  "source": "證交所收盤價、證交所除權息預告、證交所 ETF 預估淨值",
  "quotes": {
    "2330": {
      "price": 2195,
      "change": 70,
      "tradeDate": "2026-12-21"
    },
    "2412": {
      "price": 172.5,
      "change": 0,
      "tradeDate": "2026-12-21"
    },
    "2884": {
      "price": 38.2,
      "change": 0.2,
      "tradeDate": "2026-12-21"
    },
    "2886": {
      "price": 44.35,
      "change": -0.4,
      "tradeDate": "2026-12-21"
    },
    "2891": {
      "price": 55.3,
      "change": 2.5,
      "tradeDate": "2026-12-21"
    },
    "0050": {
      "price": 93.15,
      "change": 3.15,
      "tradeDate": "2026-12-21",
      "nav": 90.53
    },
    "0056": {
      "price": 45.92,
      "change": 0.95,
      "tradeDate": "2026-12-21",
      "nav": 45.09
    },
    "006208": {
      "price": 209.8,
      "change": 7.25,
      "tradeDate": "2026-12-21",
      "nav": 203.67
    },
    "00662": {
      "price": 23.69,
      "change": 0.64,
      "tradeDate": "2026-12-21",
      "nav": 23.72
    },
    "00713": {
      "price": 58.4,
      "change": 0,
      "tradeDate": "2026-12-21",
      "nav": 57.93
    },
    "00757": {
      "price": 137.65,
      "change": 4.25,
      "tradeDate": "2026-12-21",
      "nav": 137.6
    },
    "00830": {
      "price": 74.75,
      "change": 2.9,
      "tradeDate": "2026-12-21",
      "nav": 74.13
    },
    "00878": {
      "price": 28.27,
      "change": 0.61,
      "tradeDate": "2026-12-21",
      "nav": 27.87
    },
    "00881": {
      "price": 39.29,
      "change": 1.25,
      "tradeDate": "2026-12-21",
      "nav": 38.01
    },
    "00891": {
      "price": 28.48,
      "change": 0.98,
      "tradeDate": "2026-12-21",
      "nav": 27.83
    },
    "00892": {
      "price": 29.8,
      "change": 1.04,
      "tradeDate": "2026-12-21",
      "nav": 29.53
    },
    "00900": {
      "price": 16.65,
      "change": 0.26,
      "tradeDate": "2026-12-21",
      "nav": 16.73
    },
    "00915": {
      "price": 28.39,
      "change": 0.78,
      "tradeDate": "2026-12-21",
      "nav": 28.08
    },
    "00918": {
      "price": 28.1,
      "change": 0.74,
      "tradeDate": "2026-12-21",
      "nav": 27.79
    },
    "00919": {
      "price": 26.29,
      "change": 0.65,
      "tradeDate": "2026-12-21",
      "nav": 26.12
    },
    "00922": {
      "price": 33.83,
      "change": 1.06,
      "tradeDate": "2026-12-21",
      "nav": 32.92
    },
    "00923": {
      "price": 33.62,
      "change": 1.1,
      "tradeDate": "2026-12-21",
      "nav": 32.61
    },
    "00929": {
      "price": 23.25,
      "change": 0.64,
      "tradeDate": "2026-12-21",
      "nav": 23.34
    },
    "00934": {
      "price": 25.97,
      "change": 0.69,
      "tradeDate": "2026-12-21",
      "nav": 26.07
    },
    "00936": {
      "price": 19.2,
      "change": 0.36,
      "tradeDate": "2026-12-21",
      "nav": 19.32
    },
    "00939": {
      "price": 20.84,
      "change": 0.4,
      "tradeDate": "2026-12-21",
      "nav": 20.54
    },
    "00940": {
      "price": 11.4,
      "change": 0.25,
      "tradeDate": "2026-12-21",
      "nav": 11.5
    },
    "00679B": {
      "nav": 26.3935
    },
    "00720B": {
      "nav": 32.3188
    },
    "00751B": {
      "nav": 30.5245
    },
    "00687B": {
      "nav": 27.3814
    },
    "00937B": {
      "nav": 14.3313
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

window.APP_DATA = window.APP_DATA || {};
window.APP_DATA.LIVE_MARKET = {
  "fetchedAt": "2026-12-23T07:41:40.282Z",
  "source": "證交所收盤價、證交所除權息預告、證交所 ETF 預估淨值",
  "quotes": {
    "2330": {
      "price": 2145,
      "change": -50,
      "tradeDate": "2026-12-22"
    },
    "2412": {
      "price": 172.5,
      "change": 0,
      "tradeDate": "2026-12-22"
    },
    "2884": {
      "price": 38.05,
      "change": -0.15,
      "tradeDate": "2026-12-22"
    },
    "2886": {
      "price": 42.2,
      "change": -2.15,
      "tradeDate": "2026-12-22"
    },
    "2891": {
      "price": 55.1,
      "change": -0.2,
      "tradeDate": "2026-12-22"
    },
    "0050": {
      "price": 90.45,
      "change": -2.7,
      "tradeDate": "2026-12-22",
      "nav": 86.97
    },
    "0056": {
      "price": 45.23,
      "change": -0.69,
      "tradeDate": "2026-12-22",
      "nav": 44.32
    },
    "006208": {
      "price": 203.55,
      "change": -6.25,
      "tradeDate": "2026-12-22",
      "nav": 195.65
    },
    "00662": {
      "price": 23.58,
      "change": -0.11,
      "tradeDate": "2026-12-22",
      "nav": 23.41
    },
    "00713": {
      "price": 58,
      "change": -0.4,
      "tradeDate": "2026-12-22",
      "nav": 57.5
    },
    "00757": {
      "price": 137.9,
      "change": 0.25,
      "tradeDate": "2026-12-22",
      "nav": 137.24
    },
    "00830": {
      "price": 72.4,
      "change": -2.35,
      "tradeDate": "2026-12-22",
      "nav": 70.71
    },
    "00878": {
      "price": 27.97,
      "change": -0.3,
      "tradeDate": "2026-12-22",
      "nav": 27.44
    },
    "00881": {
      "price": 37.95,
      "change": -1.34,
      "tradeDate": "2026-12-22",
      "nav": 36.25
    },
    "00891": {
      "price": 27.8,
      "change": -0.68,
      "tradeDate": "2026-12-22",
      "nav": 26.43
    },
    "00892": {
      "price": 29.53,
      "change": -0.27,
      "tradeDate": "2026-12-22",
      "nav": 27.93
    },
    "00900": {
      "price": 16.63,
      "change": -0.02,
      "tradeDate": "2026-12-22",
      "nav": 16.51
    },
    "00915": {
      "price": 28.11,
      "change": -0.28,
      "tradeDate": "2026-12-22",
      "nav": 27.79
    },
    "00918": {
      "price": 27.85,
      "change": -0.25,
      "tradeDate": "2026-12-22",
      "nav": 27.46
    },
    "00919": {
      "price": 26.15,
      "change": -0.14,
      "tradeDate": "2026-12-22",
      "nav": 25.92
    },
    "00922": {
      "price": 33,
      "change": -0.83,
      "tradeDate": "2026-12-22",
      "nav": 31.61
    },
    "00923": {
      "price": 32.71,
      "change": -0.91,
      "tradeDate": "2026-12-22",
      "nav": 31.24
    },
    "00929": {
      "price": 23.29,
      "change": 0.04,
      "tradeDate": "2026-12-22",
      "nav": 22.88
    },
    "00934": {
      "price": 26.03,
      "change": 0.06,
      "tradeDate": "2026-12-22",
      "nav": 25.86
    },
    "00936": {
      "price": 19.25,
      "change": 0.05,
      "tradeDate": "2026-12-22",
      "nav": 19.1
    },
    "00939": {
      "price": 20.58,
      "change": -0.26,
      "tradeDate": "2026-12-22",
      "nav": 20.32
    },
    "00940": {
      "price": 11.45,
      "change": 0.05,
      "tradeDate": "2026-12-22",
      "nav": 11.36
    },
    "00679B": {
      "nav": 26.3004
    },
    "00720B": {
      "nav": 32.2322
    },
    "00751B": {
      "nav": 30.4439
    },
    "00687B": {
      "nav": 27.2826
    },
    "00937B": {
      "nav": 14.2767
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

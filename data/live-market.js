window.APP_DATA = window.APP_DATA || {};
window.APP_DATA.LIVE_MARKET = {
  "fetchedAt": "2026-12-18T07:39:20.368Z",
  "source": "證交所收盤價、證交所除權息預告、證交所 ETF 預估淨值",
  "quotes": {
    "2330": {
      "price": 2090,
      "change": 70,
      "tradeDate": "2026-12-17"
    },
    "2412": {
      "price": 171,
      "change": -2.5,
      "tradeDate": "2026-12-17"
    },
    "2884": {
      "price": 37.95,
      "change": 0.55,
      "tradeDate": "2026-12-17"
    },
    "2886": {
      "price": 46.2,
      "change": -0.75,
      "tradeDate": "2026-12-17"
    },
    "2891": {
      "price": 54.6,
      "change": 0,
      "tradeDate": "2026-12-17"
    },
    "0050": {
      "price": 89.95,
      "change": 3.45,
      "tradeDate": "2026-12-17",
      "nav": 90.19
    },
    "0056": {
      "price": 45.31,
      "change": 1.14,
      "tradeDate": "2026-12-17",
      "nav": 44.74
    },
    "006208": {
      "price": 202.15,
      "change": 7.9,
      "tradeDate": "2026-12-17",
      "nav": 202.92
    },
    "00662": {
      "price": 22.49,
      "change": 0.39,
      "tradeDate": "2026-12-17",
      "nav": 23.26
    },
    "00713": {
      "price": 58.75,
      "change": 0.15,
      "tradeDate": "2026-12-17",
      "nav": 58.95
    },
    "00757": {
      "price": 129.75,
      "change": 2.15,
      "tradeDate": "2026-12-17",
      "nav": 132.86
    },
    "00830": {
      "price": 69.95,
      "change": 3.35,
      "tradeDate": "2026-12-17",
      "nav": 74.49
    },
    "00878": {
      "price": 27.73,
      "change": 0.5,
      "tradeDate": "2026-12-17",
      "nav": 27.63
    },
    "00881": {
      "price": 38,
      "change": 1.63,
      "tradeDate": "2026-12-17",
      "nav": 38.1
    },
    "00891": {
      "price": 27.7,
      "change": 1.2,
      "tradeDate": "2026-12-17",
      "nav": 27.58
    },
    "00892": {
      "price": 28.96,
      "change": 0.93,
      "tradeDate": "2026-12-17",
      "nav": 28.81
    },
    "00900": {
      "price": 16.34,
      "change": 0.29,
      "tradeDate": "2026-12-17",
      "nav": 16.41
    },
    "00915": {
      "price": 27.58,
      "change": 0.52,
      "tradeDate": "2026-12-17",
      "nav": 27.69
    },
    "00918": {
      "price": 28.9,
      "change": 0.57,
      "tradeDate": "2026-12-17",
      "nav": 27.27
    },
    "00919": {
      "price": 25.57,
      "change": 0.75,
      "tradeDate": "2026-12-17",
      "nav": 25.62
    },
    "00922": {
      "price": 32.78,
      "change": 1.28,
      "tradeDate": "2026-12-17",
      "nav": 32.83
    },
    "00923": {
      "price": 32.48,
      "change": 1.32,
      "tradeDate": "2026-12-17",
      "nav": 32.5
    },
    "00929": {
      "price": 22.56,
      "change": 0,
      "tradeDate": "2026-12-17",
      "nav": 22.64
    },
    "00934": {
      "price": 25.23,
      "change": 0.53,
      "tradeDate": "2026-12-17",
      "nav": 25.28
    },
    "00936": {
      "price": 18.84,
      "change": 0.62,
      "tradeDate": "2026-12-17",
      "nav": 18.9
    },
    "00939": {
      "price": 20.31,
      "change": 0.26,
      "tradeDate": "2026-12-17",
      "nav": 20.37
    },
    "00940": {
      "price": 11.12,
      "change": 0.23,
      "tradeDate": "2026-12-17",
      "nav": 11.19
    },
    "00679B": {
      "nav": 26.4888
    },
    "00720B": {
      "nav": 32.2261
    },
    "00751B": {
      "nav": 30.9188
    },
    "00687B": {
      "nav": 27.4704
    },
    "00937B": {
      "nav": 14.2583
    }
  },
  "upcomingExDiv": [
    {
      "code": "00918",
      "name": "大華優利高填息30",
      "exDate": "2026-12-18",
      "cashDiv": 1.55
    },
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

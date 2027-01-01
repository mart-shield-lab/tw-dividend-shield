window.APP_DATA = window.APP_DATA || {};
window.APP_DATA.LIVE_MARKET = {
  "fetchedAt": "2027-01-01T07:44:27.158Z",
  "source": "證交所收盤價、櫃買中心收盤價、證交所除權息預告、證交所 ETF 預估淨值",
  "quotes": {
    "2330": {
      "price": 2150,
      "change": -25,
      "tradeDate": "2026-12-31"
    },
    "2412": {
      "price": 174.5,
      "change": -0.5,
      "tradeDate": "2026-12-31"
    },
    "2884": {
      "price": 36.9,
      "change": 0.05,
      "tradeDate": "2026-12-31"
    },
    "2886": {
      "price": 43.15,
      "change": 0,
      "tradeDate": "2026-12-31"
    },
    "2891": {
      "price": 57.9,
      "change": -0.4,
      "tradeDate": "2026-12-31"
    },
    "0050": {
      "price": 90.9,
      "change": -0.6,
      "tradeDate": "2026-12-31",
      "nav": 90.91
    },
    "0056": {
      "price": 45.46,
      "change": -0.3,
      "tradeDate": "2026-12-31",
      "nav": 45.32
    },
    "006208": {
      "price": 204.15,
      "change": -1.75,
      "tradeDate": "2026-12-31",
      "nav": 204.51
    },
    "00662": {
      "price": 23.41,
      "change": -0.24,
      "tradeDate": "2026-12-31",
      "nav": 23.33
    },
    "00713": {
      "price": 58.35,
      "change": 0.05,
      "tradeDate": "2026-12-31",
      "nav": 58.43
    },
    "00757": {
      "price": 135.6,
      "change": -2,
      "tradeDate": "2026-12-31",
      "nav": 134.82
    },
    "00830": {
      "price": 69.55,
      "change": -1.7,
      "tradeDate": "2026-12-31",
      "nav": 69.43
    },
    "00878": {
      "price": 28.35,
      "change": -0.07,
      "tradeDate": "2026-12-31",
      "nav": 28.3
    },
    "00881": {
      "price": 38.35,
      "change": 0.02,
      "tradeDate": "2026-12-31",
      "nav": 38.35
    },
    "00891": {
      "price": 27.72,
      "change": -0.03,
      "tradeDate": "2026-12-31",
      "nav": 27.63
    },
    "00892": {
      "price": 29.11,
      "change": 0.16,
      "tradeDate": "2026-12-31",
      "nav": 29.18
    },
    "00900": {
      "price": 16.88,
      "change": 0.06,
      "tradeDate": "2026-12-31",
      "nav": 16.95
    },
    "00915": {
      "price": 28.14,
      "change": 0.02,
      "tradeDate": "2026-12-31",
      "nav": 28.25
    },
    "00918": {
      "price": 28.18,
      "change": 0.06,
      "tradeDate": "2026-12-31",
      "nav": 28.2
    },
    "00919": {
      "price": 26.2,
      "change": -0.17,
      "tradeDate": "2026-12-31",
      "nav": 26.09
    },
    "00922": {
      "price": 33.1,
      "change": -0.14,
      "tradeDate": "2026-12-31",
      "nav": 33.09
    },
    "00923": {
      "price": 32.71,
      "change": -0.2,
      "tradeDate": "2026-12-31",
      "nav": 32.77
    },
    "00929": {
      "price": 23.41,
      "change": 0.06,
      "tradeDate": "2026-12-31",
      "nav": 23.39
    },
    "00934": {
      "price": 26.58,
      "change": 0.08,
      "tradeDate": "2026-12-31",
      "nav": 26.57
    },
    "00936": {
      "price": 19.31,
      "change": -0.05,
      "tradeDate": "2026-12-31",
      "nav": 19.37
    },
    "00939": {
      "price": 20.71,
      "change": -0.1,
      "tradeDate": "2026-12-31",
      "nav": 20.71
    },
    "00940": {
      "price": 11.62,
      "change": 0.07,
      "tradeDate": "2026-12-31",
      "nav": 11.68
    },
    "00679B": {
      "price": 25.9,
      "change": -0.17,
      "tradeDate": "2026-12-31",
      "nav": 25.779
    },
    "00687B": {
      "price": 26.86,
      "change": -0.2,
      "tradeDate": "2026-12-31",
      "nav": 26.7417
    },
    "00720B": {
      "price": 31.85,
      "change": -0.18,
      "tradeDate": "2026-12-31",
      "nav": 32.0354
    },
    "00751B": {
      "price": 30.09,
      "change": -0.18,
      "tradeDate": "2026-12-31",
      "nav": 30.2426
    },
    "00937B": {
      "price": 14.13,
      "change": -0.07,
      "tradeDate": "2026-12-31",
      "nav": 14.1881
    }
  },
  "upcomingExDiv": [
    {
      "code": "00939",
      "name": "統一台灣高息動能",
      "exDate": "2027-01-04",
      "cashDiv": 0.15
    },
    {
      "code": "00940",
      "name": "元大台灣價值高息",
      "exDate": "2027-01-07",
      "cashDiv": null
    },
    {
      "code": "0056",
      "name": "元大高股息",
      "exDate": "2027-01-22",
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

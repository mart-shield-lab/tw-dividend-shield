window.APP_DATA = window.APP_DATA || {};
window.APP_DATA.LIVE_MARKET = {
  "fetchedAt": "2026-12-30T07:41:15.810Z",
  "source": "證交所收盤價、櫃買中心收盤價、證交所除權息預告、證交所 ETF 預估淨值",
  "quotes": {
    "2330": {
      "price": 2140,
      "change": 20,
      "tradeDate": "2026-12-29"
    },
    "2412": {
      "price": 172,
      "change": 3,
      "tradeDate": "2026-12-29"
    },
    "2884": {
      "price": 36.2,
      "change": 0,
      "tradeDate": "2026-12-29"
    },
    "2886": {
      "price": 42.6,
      "change": 0.3,
      "tradeDate": "2026-12-29"
    },
    "2891": {
      "price": 57.4,
      "change": 1.7,
      "tradeDate": "2026-12-29"
    },
    "0050": {
      "price": 90.8,
      "change": 1.95,
      "tradeDate": "2026-12-29",
      "nav": 91.66
    },
    "0056": {
      "price": 45.62,
      "change": 0.96,
      "tradeDate": "2026-12-29",
      "nav": 45.75
    },
    "006208": {
      "price": 204.3,
      "change": 4.4,
      "tradeDate": "2026-12-29",
      "nav": 206.2
    },
    "00662": {
      "price": 23.73,
      "change": 0.13,
      "tradeDate": "2026-12-29",
      "nav": 23.61
    },
    "00713": {
      "price": 57.85,
      "change": 0.4,
      "tradeDate": "2026-12-29",
      "nav": 58.25
    },
    "00757": {
      "price": 138.75,
      "change": 0.2,
      "tradeDate": "2026-12-29",
      "nav": 136.56
    },
    "00830": {
      "price": 72.05,
      "change": 2.05,
      "tradeDate": "2026-12-29",
      "nav": 70.45
    },
    "00878": {
      "price": 28.27,
      "change": 0.65,
      "tradeDate": "2026-12-29",
      "nav": 28.34
    },
    "00881": {
      "price": 38.14,
      "change": 1.02,
      "tradeDate": "2026-12-29",
      "nav": 38.43
    },
    "00891": {
      "price": 27.61,
      "change": 0.84,
      "tradeDate": "2026-12-29",
      "nav": 27.76
    },
    "00892": {
      "price": 29.04,
      "change": 1.12,
      "tradeDate": "2026-12-29",
      "nav": 29.09
    },
    "00900": {
      "price": 16.86,
      "change": 0.18,
      "tradeDate": "2026-12-29",
      "nav": 16.89
    },
    "00915": {
      "price": 28.15,
      "change": 0.41,
      "tradeDate": "2026-12-29",
      "nav": 28.28
    },
    "00918": {
      "price": 27.9,
      "change": 0.26,
      "tradeDate": "2026-12-29",
      "nav": 28.15
    },
    "00919": {
      "price": 26.3,
      "change": 0.33,
      "tradeDate": "2026-12-29",
      "nav": 26.37
    },
    "00922": {
      "price": 33.07,
      "change": 0.86,
      "tradeDate": "2026-12-29",
      "nav": 33.28
    },
    "00923": {
      "price": 32.65,
      "change": 0.82,
      "tradeDate": "2026-12-29",
      "nav": 32.93
    },
    "00929": {
      "price": 23.45,
      "change": 0.51,
      "tradeDate": "2026-12-29",
      "nav": 23.29
    },
    "00934": {
      "price": 26.47,
      "change": 0.38,
      "tradeDate": "2026-12-29",
      "nav": 26.51
    },
    "00936": {
      "price": 19.4,
      "change": 0.18,
      "tradeDate": "2026-12-29",
      "nav": 19.42
    },
    "00939": {
      "price": 20.62,
      "change": 0.35,
      "tradeDate": "2026-12-29",
      "nav": 20.79
    },
    "00940": {
      "price": 11.53,
      "change": 0.18,
      "tradeDate": "2026-12-29",
      "nav": 11.6
    },
    "00679B": {
      "price": 26.08,
      "change": -0.17,
      "tradeDate": "2026-12-29",
      "nav": 26.0784
    },
    "00687B": {
      "price": 27.06,
      "change": -0.17,
      "tradeDate": "2026-12-29",
      "nav": 27.0451
    },
    "00720B": {
      "price": 32.04,
      "change": -0.18,
      "tradeDate": "2026-12-29",
      "nav": 32.1081
    },
    "00751B": {
      "price": 30.25,
      "change": -0.22,
      "tradeDate": "2026-12-29",
      "nav": 30.3229
    },
    "00937B": {
      "price": 14.19,
      "change": -0.08,
      "tradeDate": "2026-12-29",
      "nav": 14.2162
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

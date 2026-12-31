window.APP_DATA = window.APP_DATA || {};
window.APP_DATA.LIVE_MARKET = {
  "fetchedAt": "2026-12-31T07:44:08.032Z",
  "source": "證交所收盤價、櫃買中心收盤價、證交所除權息預告、證交所 ETF 預估淨值",
  "quotes": {
    "2330": {
      "price": 2175,
      "change": 35,
      "tradeDate": "2026-12-30"
    },
    "2412": {
      "price": 175,
      "change": 3,
      "tradeDate": "2026-12-30"
    },
    "2884": {
      "price": 36.85,
      "change": 0.65,
      "tradeDate": "2026-12-30"
    },
    "2886": {
      "price": 43.15,
      "change": 0.55,
      "tradeDate": "2026-12-30"
    },
    "2891": {
      "price": 58.3,
      "change": 0.9,
      "tradeDate": "2026-12-30"
    },
    "0050": {
      "price": 91.5,
      "change": 0.7,
      "tradeDate": "2026-12-30",
      "nav": 90.91
    },
    "0056": {
      "price": 45.76,
      "change": 0.14,
      "tradeDate": "2026-12-30",
      "nav": 45.32
    },
    "006208": {
      "price": 205.9,
      "change": 1.6,
      "tradeDate": "2026-12-30",
      "nav": 204.51
    },
    "00662": {
      "price": 23.65,
      "change": -0.08,
      "tradeDate": "2026-12-30",
      "nav": 23.34
    },
    "00713": {
      "price": 58.3,
      "change": 0.45,
      "tradeDate": "2026-12-30",
      "nav": 58.43
    },
    "00757": {
      "price": 137.6,
      "change": -1.15,
      "tradeDate": "2026-12-30",
      "nav": 134.92
    },
    "00830": {
      "price": 71.25,
      "change": -0.8,
      "tradeDate": "2026-12-30",
      "nav": 69.46
    },
    "00878": {
      "price": 28.42,
      "change": 0.15,
      "tradeDate": "2026-12-30",
      "nav": 28.3
    },
    "00881": {
      "price": 38.33,
      "change": 0.19,
      "tradeDate": "2026-12-30",
      "nav": 38.35
    },
    "00891": {
      "price": 27.75,
      "change": 0.14,
      "tradeDate": "2026-12-30",
      "nav": 27.63
    },
    "00892": {
      "price": 28.95,
      "change": -0.09,
      "tradeDate": "2026-12-30",
      "nav": 29.18
    },
    "00900": {
      "price": 16.82,
      "change": -0.04,
      "tradeDate": "2026-12-30",
      "nav": 16.95
    },
    "00915": {
      "price": 28.12,
      "change": -0.03,
      "tradeDate": "2026-12-30",
      "nav": 28.25
    },
    "00918": {
      "price": 28.12,
      "change": 0.22,
      "tradeDate": "2026-12-30",
      "nav": 28.2
    },
    "00919": {
      "price": 26.37,
      "change": 0.07,
      "tradeDate": "2026-12-30",
      "nav": 26.09
    },
    "00922": {
      "price": 33.24,
      "change": 0.17,
      "tradeDate": "2026-12-30",
      "nav": 33.09
    },
    "00923": {
      "price": 32.91,
      "change": 0.26,
      "tradeDate": "2026-12-30",
      "nav": 32.77
    },
    "00929": {
      "price": 23.35,
      "change": -0.1,
      "tradeDate": "2026-12-30",
      "nav": 23.39
    },
    "00934": {
      "price": 26.5,
      "change": 0.03,
      "tradeDate": "2026-12-30",
      "nav": 26.57
    },
    "00936": {
      "price": 19.36,
      "change": -0.04,
      "tradeDate": "2026-12-30",
      "nav": 19.37
    },
    "00939": {
      "price": 20.81,
      "change": 0.19,
      "tradeDate": "2026-12-30",
      "nav": 20.71
    },
    "00940": {
      "price": 11.55,
      "change": 0.02,
      "tradeDate": "2026-12-30",
      "nav": 11.68
    },
    "00679B": {
      "price": 26.07,
      "change": -0.01,
      "tradeDate": "2026-12-30",
      "nav": 25.8636
    },
    "00687B": {
      "price": 27.06,
      "change": 0,
      "tradeDate": "2026-12-30",
      "nav": 26.8187
    },
    "00720B": {
      "price": 32.03,
      "change": -0.01,
      "tradeDate": "2026-12-30",
      "nav": 32.0611
    },
    "00751B": {
      "price": 30.27,
      "change": 0.02,
      "tradeDate": "2026-12-30",
      "nav": 30.2668
    },
    "00937B": {
      "price": 14.2,
      "change": 0.01,
      "tradeDate": "2026-12-30",
      "nav": 14.1937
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

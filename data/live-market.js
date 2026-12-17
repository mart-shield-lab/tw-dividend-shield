window.APP_DATA = window.APP_DATA || {};
window.APP_DATA.LIVE_MARKET = {
  "fetchedAt": "2026-12-17T07:35:03.937Z",
  "source": "證交所收盤價、櫃買中心收盤價、證交所除權息預告、證交所 ETF 預估淨值",
  "quotes": {
    "2330": {
      "price": 2020,
      "change": 20,
      "tradeDate": "2026-12-16"
    },
    "2412": {
      "price": 173.5,
      "change": 1,
      "tradeDate": "2026-12-16"
    },
    "2884": {
      "price": 37.4,
      "change": -0.2,
      "tradeDate": "2026-12-16"
    },
    "2886": {
      "price": 46.95,
      "change": -0.05,
      "tradeDate": "2026-12-16"
    },
    "2891": {
      "price": 54.6,
      "change": -0.7,
      "tradeDate": "2026-12-16"
    },
    "0050": {
      "price": 86.5,
      "change": 1.5,
      "tradeDate": "2026-12-16",
      "nav": 89.55
    },
    "0056": {
      "price": 44.17,
      "change": 0.87,
      "tradeDate": "2026-12-16",
      "nav": 45.22
    },
    "006208": {
      "price": 194.25,
      "change": 2.85,
      "tradeDate": "2026-12-16",
      "nav": 201.49
    },
    "00662": {
      "price": 22.1,
      "change": -0.1,
      "tradeDate": "2026-12-16",
      "nav": 22.28
    },
    "00713": {
      "price": 58.6,
      "change": 0.15,
      "tradeDate": "2026-12-16",
      "nav": 58.63
    },
    "00757": {
      "price": 127.6,
      "change": -0.4,
      "tradeDate": "2026-12-16",
      "nav": 129.47
    },
    "00830": {
      "price": 66.6,
      "change": 0.85,
      "tradeDate": "2026-12-16",
      "nav": 68.69
    },
    "00878": {
      "price": 27.23,
      "change": 0.44,
      "tradeDate": "2026-12-16",
      "nav": 27.65
    },
    "00881": {
      "price": 36.37,
      "change": 0,
      "tradeDate": "2026-12-16",
      "nav": 37.87
    },
    "00891": {
      "price": 26.5,
      "change": 0.93,
      "tradeDate": "2026-12-16",
      "nav": 27.57
    },
    "00892": {
      "price": 28.03,
      "change": 1.3,
      "tradeDate": "2026-12-16",
      "nav": 28.92
    },
    "00900": {
      "price": 16.05,
      "change": 0,
      "tradeDate": "2026-12-16",
      "nav": 16.36
    },
    "00915": {
      "price": 27.06,
      "change": 0,
      "tradeDate": "2026-12-16",
      "nav": 27.61
    },
    "00918": {
      "price": 28.33,
      "change": 0.45,
      "tradeDate": "2026-12-16",
      "nav": 28.79
    },
    "00919": {
      "price": 24.82,
      "change": 0,
      "tradeDate": "2026-12-16",
      "nav": 25.52
    },
    "00922": {
      "price": 31.5,
      "change": 0.7,
      "tradeDate": "2026-12-16",
      "nav": 32.68
    },
    "00923": {
      "price": 31.16,
      "change": 0.7,
      "tradeDate": "2026-12-16",
      "nav": 32.35
    },
    "00929": {
      "price": 22.42,
      "change": 0.74,
      "tradeDate": "2026-12-16",
      "nav": 22.53
    },
    "00934": {
      "price": 24.7,
      "change": 0,
      "tradeDate": "2026-12-16",
      "nav": 25.19
    },
    "00936": {
      "price": 18.22,
      "change": 0.81,
      "tradeDate": "2026-12-16",
      "nav": 18.83
    },
    "00939": {
      "price": 20.05,
      "change": 0.13,
      "tradeDate": "2026-12-16",
      "nav": 20.35
    },
    "00940": {
      "price": 10.89,
      "change": 0.22,
      "tradeDate": "2026-12-16",
      "nav": 11.18
    },
    "00679B": {
      "price": 26.93,
      "change": 0.02,
      "tradeDate": "2026-12-16",
      "nav": 26.6265
    },
    "00687B": {
      "price": 27.95,
      "change": null,
      "tradeDate": "2026-12-16",
      "nav": 27.6154
    },
    "00720B": {
      "price": 32.5,
      "change": -0.06,
      "tradeDate": "2026-12-16",
      "nav": 32.3621
    },
    "00751B": {
      "price": 31.25,
      "change": -0.02,
      "tradeDate": "2026-12-16",
      "nav": 31.0916
    },
    "00937B": {
      "price": 14.35,
      "change": null,
      "tradeDate": "2026-12-16",
      "nav": 14.2976
    }
  },
  "upcomingExDiv": [
    {
      "code": "00929",
      "name": "復華台灣科技優息",
      "exDate": "2026-12-17",
      "cashDiv": 0.38
    },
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
      "cashDiv": null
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

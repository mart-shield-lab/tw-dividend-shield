window.APP_DATA = window.APP_DATA || {};
window.APP_DATA.LIVE_MARKET = {
  "fetchedAt": "2026-12-02T13:59:50.659Z",
  "source": "證交所收盤價、櫃買中心收盤價、證交所除權息預告",
  "quotes": {
    "2330": {
      "price": 2280,
      "change": 0,
      "tradeDate": "2026-12-01"
    },
    "2412": {
      "price": 162.5,
      "change": -2.5,
      "tradeDate": "2026-12-01"
    },
    "2884": {
      "price": 39.15,
      "change": -0.4,
      "tradeDate": "2026-12-01"
    },
    "2886": {
      "price": 49.85,
      "change": 1.95,
      "tradeDate": "2026-12-01"
    },
    "2891": {
      "price": 67.7,
      "change": -1.1,
      "tradeDate": "2026-12-01"
    },
    "0050": {
      "price": 97.9,
      "change": 1,
      "tradeDate": "2026-12-01"
    },
    "0056": {
      "price": 48.96,
      "change": 0.77,
      "tradeDate": "2026-12-01"
    },
    "006208": {
      "price": 220.3,
      "change": 2.95,
      "tradeDate": "2026-12-01"
    },
    "00713": {
      "price": 60.05,
      "change": 0.05,
      "tradeDate": "2026-12-01"
    },
    "00878": {
      "price": 29.97,
      "change": 0.13,
      "tradeDate": "2026-12-01"
    },
    "00915": {
      "price": 29.75,
      "change": 0.18,
      "tradeDate": "2026-12-01"
    },
    "00918": {
      "price": 30.64,
      "change": 0.02,
      "tradeDate": "2026-12-01"
    },
    "00919": {
      "price": 28.93,
      "change": 0.01,
      "tradeDate": "2026-12-01"
    },
    "00929": {
      "price": 23.72,
      "change": 0.27,
      "tradeDate": "2026-12-01"
    },
    "00940": {
      "price": 11.64,
      "change": 0.1,
      "tradeDate": "2026-12-01"
    },
    "00679B": {
      "price": 26.04,
      "change": -0.19,
      "tradeDate": "2026-12-02"
    }
  },
  "upcomingExDiv": [
    {
      "code": "00940",
      "name": "元大台灣價值高息",
      "exDate": "2026-12-10",
      "cashDiv": null
    },
    {
      "code": "2330",
      "name": "台積電",
      "exDate": "2026-12-10",
      "cashDiv": 7.000001
    },
    {
      "code": "00915",
      "name": "凱基優選高股息30",
      "exDate": "2026-12-16",
      "cashDiv": null
    },
    {
      "code": "00919",
      "name": "群益台灣精選高息",
      "exDate": "2026-12-16",
      "cashDiv": null
    },
    {
      "code": "00918",
      "name": "大華優利高填息30",
      "exDate": "2026-12-18",
      "cashDiv": null
    },
    {
      "code": "00713",
      "name": "元大台灣高息低波",
      "exDate": "2026-12-21",
      "cashDiv": null
    }
  ]
};

// 頁面先載入 PRESETS，再套用官方收盤價。
(function () {
  const { PRESETS, LIVE_MARKET } = window.APP_DATA;
  if (!Array.isArray(PRESETS)) return;
  for (const preset of PRESETS) {
    if (!preset || !Object.prototype.hasOwnProperty.call(LIVE_MARKET.quotes, preset.code)) continue;
    const price = LIVE_MARKET.quotes[preset.code].price;
    if (Number.isFinite(price) && price > 0) preset.price = price;
  }
})();

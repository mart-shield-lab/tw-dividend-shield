window.APP_DATA = window.APP_DATA || {};
window.APP_DATA.LIVE_MARKET = {
  "fetchedAt": "2026-12-02T23:39:36.939Z",
  "source": "證交所收盤價、櫃買中心收盤價、證交所除權息預告",
  "quotes": {
    "2330": {
      "price": 2310,
      "change": 30,
      "tradeDate": "2026-12-02"
    },
    "2412": {
      "price": 161,
      "change": -1.5,
      "tradeDate": "2026-12-02"
    },
    "2884": {
      "price": 39.1,
      "change": -0.05,
      "tradeDate": "2026-12-02"
    },
    "2886": {
      "price": 49,
      "change": -0.85,
      "tradeDate": "2026-12-02"
    },
    "2891": {
      "price": 66.5,
      "change": -1.2,
      "tradeDate": "2026-12-02"
    },
    "0050": {
      "price": 97.3,
      "change": -0.6,
      "tradeDate": "2026-12-02"
    },
    "0056": {
      "price": 48.02,
      "change": -0.94,
      "tradeDate": "2026-12-02"
    },
    "006208": {
      "price": 219.5,
      "change": -0.8,
      "tradeDate": "2026-12-02"
    },
    "00713": {
      "price": 59.7,
      "change": -0.35,
      "tradeDate": "2026-12-02"
    },
    "00878": {
      "price": 29.54,
      "change": -0.43,
      "tradeDate": "2026-12-02"
    },
    "00915": {
      "price": 29.49,
      "change": -0.26,
      "tradeDate": "2026-12-02"
    },
    "00918": {
      "price": 30.47,
      "change": -0.17,
      "tradeDate": "2026-12-02"
    },
    "00919": {
      "price": 28.63,
      "change": -0.3,
      "tradeDate": "2026-12-02"
    },
    "00929": {
      "price": 23.37,
      "change": -0.35,
      "tradeDate": "2026-12-02"
    },
    "00940": {
      "price": 11.48,
      "change": -0.16,
      "tradeDate": "2026-12-02"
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

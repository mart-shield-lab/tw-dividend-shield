window.APP_DATA = window.APP_DATA || {};

// 金流審核通過後，將 vipLaunchMode 改為 "paid_lock"，並填入 checkoutUrls 與 lineOfficialUrl，即可切換為正式收費模式。
window.APP_DATA.SITE_CONFIG = {
  vipLaunchMode: "free_beta",
  betaBadgeText: "🎉 限時免費體驗",
  betaBannerText: "新站上線慶！全站 6 合 1 進階功能目前限時免費開放，未來恢復年費 NT$399。",
  checkoutUrls: { "30d": "", "90d": "", "365d": "" },
  lineOfficialUrl: "",
  supportNote: "若有任何功能建議、問題回報或合作洽詢，歡迎透過我們的官方社群聯繫站長！"
};

const languageKey = "wlsa-cca-language";
let language = "en";
try {
  if (localStorage.getItem(languageKey) === "zh-CN") language = "zh-CN";
} catch {
  // The switch still works for this page when storage is unavailable.
}

function tr(english, chinese) {
  return language === "zh-CN" ? chinese : english;
}

const labels = {
  facetNav: ["Explore clubs", "探索社团"],
  overview: ["Overview", "总览"],
  maps: ["Maps", "地图"],
  lottery: ["Lottery", "抽签"],
  announcements: ["Announcements", "公告"],
  announcementDemo: [
    "Sample notices for the school presentation.",
    "以下为学校演示用的示例公告。",
  ],
  noticeFilter: ["Filter notices", "筛选公告"],
  noticeClubSearch: ["Find a club", "查找社团"],
  noticeIncludeSchool: ["Include school-wide notices", "显示全校通知"],
  noticeUseSaved: ["Use saved clubs", "查看已收藏的社团"],
  noticeReset: ["Show all notices", "显示全部公告"],
  noticeTrending: ["Trending", "重点公告"],
  noticeLatest: ["Latest notices", "最新公告"],
  mapTitle: ["Campus map", "校园地图"],
  mapIntro: [
    "Choose a building or venue to see its clubs and meeting rooms.",
    "选择楼栋或场地，查看社团和活动教室。",
  ],
  campus303: ["303 Campus", "303 校区"],
  campus299: ["299 Campus", "299 校区"],
  mapCaption: [
    "2026–27 Semester 1 CCA timetable",
    "2026–27 学年第一学期社团课表",
  ],
  mapAlt: [
    "WLSA’s campus map of the 303 and 299 campuses",
    "WLSA 校园地图，包含 303 校区和 299 校区",
  ],
  mapFullSize: ["Full campus map (PDF)", "查看完整校园地图（PDF）"],
  mapBuildings: ["Buildings and venues", "楼栋和场地"],
  mapView: ["Map view", "地图视图"],
  mapBuildingLayer: ["Buildings", "楼栋"],
  mapVenueLayer: ["Activity venues", "活动场地"],
  ballNumber: ["Ball", "号码球"],
  lotteryTitle: ["Club lottery", "社团抽签"],
  lotteryIntro: [
    "Not sure where to start? Draw a slip from the club list and see what comes out.",
    "还没想好加入哪个社团？抽一张纸条，看看会遇到哪个社团。",
  ],
  drawFirst: ["Spin for a club", "抽一个社团"],
  drawAgain: ["Draw another club", "再抽一个社团"],
  drawing: ["Drawing a club…", "正在抽签…"],
  viewClub: ["Open club profile", "查看社团详情"],
  pageTitle: ["WLSA Clubs | Club directory", "WLSA 社团｜社团索引"],
  metaDescription: [
    "A student-built prototype for exploring clubs at WLSA Shanghai Academy.",
    "浏览 WLSA 上海学校的社团。",
  ],
  skip: ["Skip to content", "跳到正文"],
  home: ["WLSA Clubs home", "WLSA 社团首页"],
  clubs: ["Clubs", "社团"],
  heroTitle: ["The club\nbook", "社团\n手册"],
  heroDescription: [
    "Find a club by name, interest or activity day.",
    "按名称、兴趣或活动日查找社团。",
  ],
  browse: ["Browse clubs", "浏览社团"],
  clubCount: ["clubs", "个社团"],
  index: ["Club index", "社团索引"],
  unavailable: ["Club link unavailable.", "此社团链接已失效。"],
  recovery: [
    "Search by club name or browse the school listings.",
    "你可以搜索社团名称或浏览学校社团列表。",
  ],
  schoolListings: ["Browse school listings", "浏览学校社团"],
  searchHint: ["Club name", "社团名称"],
  searchLabel: ["Search this collection", "搜索当前列表"],
  clear: ["Clear filters", "清除筛选"],
  interest: ["Interest", "兴趣类别"],
  allInterests: ["All interests", "全部类别"],
  dayFilter: ["Filter by activity day", "按活动日筛选"],
  collectionFilter: ["Directory collection", "社团列表"],
  school: ["School listings", "学校社团"],
  saved: ["Saved", "已收藏"],
  subjectFilter: ["Filter clubs by subject", "按兴趣类别筛选社团"],
  close: ["Close profile", "关闭社团详情"],
  footer: ["WLSA Clubs", "WLSA 社团"],
  back: ["Back to top", "返回顶部"],
};

function label(key) {
  return tr(...labels[key]);
}

function updateLanguageControls() {
  document.documentElement.lang = language;
  document.querySelectorAll("[data-label]").forEach((node) => {
    node.textContent = label(node.dataset.label);
  });
  document.querySelectorAll("[data-aria-label]").forEach((node) => {
    node.setAttribute("aria-label", label(node.dataset.ariaLabel));
  });
  document.querySelectorAll("[data-alt-label]").forEach((node) => {
    node.alt = label(node.dataset.altLabel);
  });
  document.querySelector("#search").placeholder = label("searchHint");
  document.querySelector('meta[name="description"]').content =
    label("metaDescription");
  for (const button of document.querySelectorAll("[data-language-switch]")) {
    button.lang = tr("zh-CN", "en");
    button.textContent = tr("中文", "English");
    button.hidden = false;
  }
}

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
  pageTitle: ["WLSA Clubs | Club directory", "WLSA 社团｜社团索引"],
  metaDescription: [
    "A student-built prototype for exploring clubs at WLSA Shanghai Academy.",
    "浏览 WLSA 上海学校的社团。",
  ],
  skip: ["Skip to content", "跳到正文"],
  home: ["WLSA Clubs home", "WLSA 社团首页"],
  clubs: ["Clubs", "社团"],
  schoolName: ["WLSA Shanghai Academy", "WLSA 上海学校"],
  heroFirst: ["The club", "社团"],
  heroSecond: ["book", "手册"],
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
  examples: ["Example ideas", "示例创意"],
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
  document.querySelector("#search").placeholder = label("searchHint");
  document.querySelector('meta[name="description"]').content =
    label("metaDescription");
  for (const button of document.querySelectorAll("[data-language-switch]")) {
    button.lang = tr("zh-CN", "en");
    button.textContent = tr("中文", "English");
    button.hidden = false;
  }
}

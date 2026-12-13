// Sample notices for the administration presentation, ordered by posting date.
const sampleNotices = [
  {
    id: "a-level-mocks",
    date: "2026-12-13",
    priority: 1,
    title: ["A‑Level mock exams", "A‑Level 模考期间社团安排"],
    body: [
      [
        [
          "A-Level students",
          "CCAs are paused from the week of 14 December because of mock exams. The school will announce when activities resume.",
        ],
        ["Sino Global (SG) students", "CCAs continue as scheduled."],
      ],
      [
        [
          "A-Level 学生",
          "自 12 月 14 日当周起，因模考暂停参加社团活动，恢复时间另行通知。",
        ],
        ["Sino Global（SG）学生", "模考期间，社团活动照常进行。"],
      ],
    ],
  },
  {
    id: "winter-break",
    date: "2026-12-13",
    priority: 2,
    title: ["Winter break CCA schedule", "冬假及社团活动调整"],
    body: [
      [
        "Winter break runs from 24 to 27 December.",
        [
          "Wednesday 23 December",
          "Afternoon CCAs are canceled for all students. Students may leave at 3:45 p.m. when the final lesson ends.",
        ],
        [
          "Thursday 24 December",
          "Afternoon CCAs are canceled for all students.",
        ],
      ],
      [
        "冬假为 12 月 24 日至 27 日。",
        [
          "12 月 23 日（周三）",
          "全体学生下午的社团活动取消。最后一节课结束后，学生可于下午 3:45 离校。",
        ],
        ["12 月 24 日（周四）", "全体学生下午的社团活动取消。"],
      ],
    ],
  },
  {
    id: "band-score",
    club: "cca-31",
    date: "2026-12-12",
    priority: 3,
    title: [
      "Check your part before the next rehearsal",
      "下次排练前请确认分谱",
    ],
    body: [
      [
        "Use the version marked 12 December. Check the repeats in bars 16–24 before rehearsal. Mark any changes on your own copy.",
        "The club will share the next rehearsal time once it is confirmed.",
      ],
      [
        "请使用标注 12 月 12 日的版本，排练前核对第 16 至 24 小节的反复记号，并在自己的分谱上标注改动。",
        "下次排练时间确认后，社团会另行通知。",
      ],
    ],
  },
  {
    id: "painting-ink",
    club: "cca-8",
    date: "2026-12-11",
    title: ["Bring one ink study on Monday", "周一请带一张水墨习作"],
    body: [
      [
        "Bring a small ink study of a branch, leaf, or stem. We’ll compare how each piece uses blank space before starting a second version.",
      ],
      [
        "请带一张以枝条、叶片或茎为题的小幅水墨习作。我们会先交流各自的留白处理，再画第二稿。",
      ],
    ],
  },
  {
    id: "chess-review",
    club: "cca-3",
    date: "2026-12-11",
    title: ["Monday game review", "周一棋局复盘"],
    body: [
      [
        "Bring one game you want to revisit. Pick a position where you considered two moves, and be ready to show both lines to your partner.",
      ],
      [
        "请带一盘想复盘的对局，选出一个曾在两种走法之间犹豫的局面，准备和搭档推演两条线路。",
      ],
    ],
  },
  {
    id: "mun-drafts",
    club: "cca-63",
    date: "2026-12-10",
    title: ["Position paper draft review", "立场文件初稿互评"],
    body: [
      [
        "Bring the first page of your position paper and the source for one key claim. Partners will check whether the source supports the proposed policy.",
      ],
      [
        "请带立场文件的第一页，以及一条主要论点所引用的资料。互评时，搭档会检查资料是否支持你提出的政策。",
      ],
    ],
  },
];

const noticeClubIcons = {
  "cca-3": "chess",
  "cca-8": "ink-painting",
  "cca-31": "band",
  "cca-63": "model-un",
};

const noticeFeed = document.querySelector("#notice-feed");
const noticeChooserSummary = document.querySelector("#notice-chooser-summary");
const noticeChooserLabel = document.querySelector("#notice-chooser-label");
const noticeSearch = document.querySelector("#notice-club-search");
const noticeOptions = document.querySelector("#notice-club-options");
const noticeSelected = document.querySelector("#notice-selected-clubs");
const noticeSchool = document.querySelector("#notice-school");
const noticeUseSaved = document.querySelector("#notice-use-saved");
const noticeReset = document.querySelector("#notice-reset");
const noticeTrending = document.querySelector("#notice-trending");
const noticeTrendingItems = document.querySelector("#notice-trending-items");
let announcementClubs = new Set();

function announcementsHref(clubIds = [], includeSchool = true, post = "") {
  const params = new URLSearchParams();
  for (const id of clubIds) params.append("club", id);
  if (!includeSchool) params.set("school", "0");
  if (post) params.set("post", post);
  const query = params.toString();
  return query ? "#announcements?" + query : "#announcements";
}

function announcementSource(item) {
  return item.club
    ? clubName(byId.get(item.club))
    : tr("School-wide", "全校通知");
}

function announcementArticle(item, formatter) {
  const post = element("article", undefined, "notice-article");
  post.id = "notice-" + item.id;
  post.tabIndex = -1;
  const meta = element("div", undefined, "notice-meta");
  const avatar = element("img", undefined, "notice-avatar");
  const icon = noticeClubIcons[item.club] || "bulletin";
  avatar.src = "assets/announcement-icons/" + icon + ".svg";
  avatar.alt = "";
  avatar.width = 38;
  avatar.height = 38;
  const sender = element(
    "strong",
    item.club ? announcementSource(item) : tr("Student Life", "学生活动组"),
    "notice-sender",
  );
  const byline = element("div", undefined, "notice-byline");
  const posted = element("time", formatter.format(new Date(item.date)));
  posted.dateTime = item.date;
  if (!item.club) byline.append(element("span", announcementSource(item)));
  byline.append(posted);
  meta.append(avatar, sender, byline);
  const banner = element("h3", tr(...item.title), "notice-banner");
  banner.id = post.id + "-title";
  post.setAttribute("aria-labelledby", banner.id);
  banner.classList.toggle("notice-banner-school", !item.club);
  const body = element("div", undefined, "notice-body");
  for (const paragraph of tr(...item.body)) {
    if (typeof paragraph === "string") {
      body.append(element("p", paragraph));
    } else {
      const [heading, text] = paragraph;
      const detail = element("p", undefined, "notice-detail");
      detail.append(element("strong", heading), text);
      body.append(detail);
    }
  }
  if (item.club) {
    const club = element(
      "a",
      tr("Club profile", "查看社团详情"),
      "notice-profile",
    );
    club.href = "#club/" + item.club;
    club.dataset.open = item.club;
    body.append(club);
  }
  post.append(meta, banner, body);
  return post;
}

function renderAnnouncementSelections() {
  const count = announcementClubs.size;
  noticeChooserLabel.textContent = count
    ? tr(
        count + (count === 1 ? " club selected" : " clubs selected"),
        "已选 " + count + " 个社团",
      )
    : noticeSchool.checked
      ? tr("All clubs", "全部社团")
      : tr("Club notices only", "仅社团公告");
  noticeSelected.hidden = count === 0;
  noticeSelected.replaceChildren();
  for (const id of announcementClubs) {
    const name = clubName(byId.get(id));
    const button = element("button");
    button.type = "button";
    button.dataset.removeClub = id;
    button.setAttribute(
      "aria-label",
      tr("Remove " + name + " from filter", "从筛选中移除 " + name),
    );
    const cross = element("span", "×");
    cross.setAttribute("aria-hidden", "true");
    button.append(element("span", name), cross);
    noticeSelected.append(button);
  }
  noticeUseSaved.hidden = !schoolDirectory.some(({ id }) => saved.has(id));
  noticeReset.hidden = count === 0 && noticeSchool.checked;
}

function renderAnnouncementFeed() {
  const matchingClubs = sampleNotices.filter(
    ({ club }) =>
      club && (!announcementClubs.size || announcementClubs.has(club)),
  );
  const matching = sampleNotices.filter((item) =>
    item.club ? matchingClubs.includes(item) : noticeSchool.checked,
  );
  const formatter = new Intl.DateTimeFormat(
    language === "en" ? "en-GB" : "zh-CN",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    },
  );
  noticeFeed.replaceChildren(
    ...matching.map((item) => announcementArticle(item, formatter)),
  );
  document.querySelector("#notice-count").textContent = tr(
    matching.length + (matching.length === 1 ? " notice" : " notices"),
    matching.length + " 条公告",
  );
  const empty = document.querySelector("#notice-no-club-posts");
  empty.hidden = matchingClubs.length > 0;
  empty.textContent = tr(
    "No notices from the selected clubs.",
    "所选社团暂无公告。",
  );

  const priority = matching
    .filter(({ priority }) => priority)
    .sort((a, b) => a.priority - b.priority);
  noticeTrendingItems.replaceChildren(
    ...priority.map((item) => {
      const row = element("li");
      const link = element("a");
      link.href = announcementsHref(
        announcementClubs,
        noticeSchool.checked,
        item.id,
      );
      link.append(
        element("strong", tr(...item.title)),
        element("span", announcementSource(item)),
      );
      row.append(link);
      return row;
    }),
  );
  noticeTrending.hidden = !priority.length;
  renderAnnouncementSelections();
}

function renderAnnouncementOptions() {
  const query = normalizeSearch(noticeSearch.value);
  const collator = new Intl.Collator(language);
  const clubs = schoolDirectory
    .filter(({ name, chineseName }) =>
      normalizeSearch(name + " " + chineseName).includes(query),
    )
    .sort((a, b) => collator.compare(clubName(a), clubName(b)));
  const checks = clubs.map((club) => {
    const item = element("label");
    const checkbox = element("input");
    checkbox.type = "checkbox";
    checkbox.value = club.id;
    checkbox.checked = announcementClubs.has(club.id);
    item.append(checkbox, element("span", clubName(club)));
    return item;
  });
  noticeOptions.replaceChildren(...checks);
  if (!checks.length)
    noticeOptions.append(
      element("p", tr("No matching clubs.", "没有匹配的社团。")),
    );
}

function renderAnnouncements() {
  noticeSearch.placeholder = label("searchHint");
  renderAnnouncementOptions();
  renderAnnouncementFeed();
}

function focusNoticePost(id) {
  const post = document.getElementById("notice-" + id);
  if (post && noticeFeed.contains(post)) {
    post.focus({ preventScroll: true });
    post.scrollIntoView({ block: "start", behavior: "instant" });
  }
}

function syncAnnouncementsFromUrl() {
  const params = new URLSearchParams(location.hash.split("?")[1]);
  announcementClubs = new Set(
    params.getAll("club").filter((id) => byId.get(id)?.number),
  );
  noticeSchool.checked = params.get("school") !== "0";
  renderAnnouncements();
  if (params.has("post")) focusNoticePost(params.get("post"));
}

function updateAnnouncementFilters() {
  history.replaceState(
    null,
    "",
    announcementsHref(announcementClubs, noticeSchool.checked),
  );
  renderAnnouncementFeed();
}

function initializeAnnouncements() {
  const narrow = matchMedia("(max-width: 780px)");
  noticeTrending.open = !narrow.matches;
  narrow.addEventListener("change", ({ matches }) => {
    noticeTrending.open = !matches;
  });
  noticeSearch.addEventListener("input", renderAnnouncementOptions);
  noticeOptions.addEventListener("change", ({ target }) => {
    if (target.checked) announcementClubs.add(target.value);
    else announcementClubs.delete(target.value);
    updateAnnouncementFilters();
  });
  noticeSelected.addEventListener("click", ({ target }) => {
    const remove = target.closest("[data-remove-club]");
    if (!remove) return;
    announcementClubs.delete(remove.dataset.removeClub);
    updateAnnouncementFilters();
    renderAnnouncementOptions();
    noticeChooserSummary.focus();
  });
  noticeSchool.addEventListener("change", updateAnnouncementFilters);
  noticeUseSaved.addEventListener("click", () => {
    announcementClubs = new Set(
      schoolDirectory.filter(({ id }) => saved.has(id)).map(({ id }) => id),
    );
    updateAnnouncementFilters();
    renderAnnouncementOptions();
  });
  noticeReset.addEventListener("click", () => {
    announcementClubs.clear();
    noticeSchool.checked = true;
    noticeSearch.value = "";
    updateAnnouncementFilters();
    renderAnnouncementOptions();
    noticeChooserSummary.focus();
  });
  noticeTrendingItems.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (link?.hash === location.hash) {
      event.preventDefault();
      focusNoticePost(new URLSearchParams(link.hash.split("?")[1]).get("post"));
    }
  });
}

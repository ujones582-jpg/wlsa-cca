// catalog.js supplies the listings and their permanent link IDs.
const cards = document.querySelector("#cards");
const search = document.querySelector("#search");
const weekFilter = document.querySelector("#week-filter");
const interest = document.querySelector("#interest");
const dialog = document.querySelector("#club-dialog");
const dialogContent = document.querySelector("#dialog-content");
const directoryControls = document.querySelector("#directory-controls");
const clubLinkNotice = document.querySelector("#club-link-notice");
const collectionButtons = document.querySelectorAll("[data-collection]");
const emptyAction = document.querySelector("#empty-action");
const storageKey = "wlsa-cca-saved-clubs";
const byId = new Map(clubs.map((club) => [club.id, club]));
let collection = "school";
let selectedDay = "";
let saved;
let memoryOnly = false;
function readSaved() {
  const values = JSON.parse(localStorage.getItem(storageKey) || "[]");
  return new Set(
    Array.isArray(values) ? values.filter((id) => byId.has(id)) : [],
  );
}
try {
  saved = readSaved();
} catch {
  saved = new Set();
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function clubName(club) {
  return tr(club.name, club.chineseName || club.name);
}

function clubDescription(club) {
  return tr(club.description, club.chineseDescription || club.description);
}

function inCollection(club) {
  if (collection === "saved") return saved.has(club.id);
  return Boolean(club.meetings?.length);
}

const batchSize = 15;
let shown = batchSize;
const browseState = new Map();

function chooseCollection(next) {
  browseState.set(collection, {
    query: search.value,
    category: interest.value,
    day: selectedDay,
    shown,
  });
  collection = next;
  const state = browseState.get(next);
  search.value = state?.query || "";
  selectedDay = state?.day || "";
  shown = state?.shown || batchSize;
  collectionButtons.forEach((button) =>
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.collection === next),
    ),
  );
  render(state?.category || "");
}

function saveLabel(button, club) {
  const active = saved.has(club.id);
  const name = clubName(club);
  button.textContent = active ? label("saved") : tr("Save", "收藏");
  button.setAttribute(
    "aria-label",
    active
      ? tr("Remove " + name + " from saved", "取消收藏 " + name)
      : tr("Save " + name, "收藏 " + name),
  );
  button.setAttribute("aria-pressed", String(active));
}
async function saveClub(club, shouldSave) {
  const update = () => {
    if (!memoryOnly) {
      try {
        saved = readSaved();
      } catch {
        memoryOnly = true;
      }
    }
    if (shouldSave) saved.add(club.id);
    else saved.delete(club.id);
    try {
      localStorage.setItem(storageKey, JSON.stringify([...saved]));
      memoryOnly = false;
    } catch {
      memoryOnly = true;
    }
  };
  // Lock the read and write together so two open tabs can save different clubs.
  try {
    if (navigator.locks) await navigator.locks.request(storageKey, update);
    else update();
  } catch {
    update();
  }
  render();

  if (dialog.open)
    saveLabel(
      dialog.querySelector("[data-dialog-save]"),
      byId.get(dialog.dataset.clubId),
    );
}
function listingRow(club, showKind) {
  const row = element(
    "article",
    undefined,
    club.number ? "club-row club-row-scheduled" : "club-row",
  );
  const body = element("div", undefined, "club-row-content");
  const title = element("h3");
  const link = element("a", clubName(club));
  link.href = "#club/" + club.id;
  link.dataset.open = club.id;
  title.append(link);
  body.append(title);
  const details = element("p", undefined, "club-row-meta");
  if (!club.number) details.append(element("span", clubDescription(club)));
  if (showKind) {
    const kind =
      collection === "saved" && !club.source
        ? tr("Example idea", "示例创意")
        : categoryName(club.category);
    if (details.childNodes.length) details.append(" / ");
    details.append(element("span", kind, "club-row-category"));
  }
  if (details.childNodes.length) body.append(details);
  row.append(body);
  if (club.number) {
    const scheduled = element("p", undefined, "club-row-day");
    scheduled.append(
      element(
        "span",
        club.meetings.length
          ? clubMeetingDays(club)
          : tr("No current listing", "本学期未列出"),
      ),
    );
    row.append(scheduled);
  }
  const button = element("button", undefined, "save-button");
  button.type = "button";
  button.dataset.save = club.id;
  saveLabel(button, club);
  row.append(button);
  return row;
}
function matchesDay(club, day) {
  return !day || Boolean(club.meetings?.some((meeting) => meeting.day === day));
}

const listedDays = new Map(
  schoolDirectory.flatMap((club) =>
    club.meetings.map((meeting) => [meeting.day, meeting.chineseDay]),
  ),
);
const weekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
const listedWeekdays = weekdays.filter((day) => listedDays.has(day));
const dayChoices = ["", ...listedWeekdays];

function dayName(day) {
  if (!day) return tr("All days", "全部活动日");
  if (day === "Unconfirmed") return tr("Unconfirmed", "待确认");
  return tr(day, listedDays.get(day) || day);
}

function clubMeetingDays(club) {
  return club.meetings
    .map((meeting) => dayName(meeting.day))
    .join(tr(" / ", "、"));
}

function meetingTime(meeting) {
  return meeting.time === "After 16:30"
    ? tr("After 16:30", "16:30 后")
    : meeting.time;
}

function locationName(location) {
  return tr(
    location.roomNumber ? "Room " + location.name : location.name,
    location.chineseName,
  );
}

function showDay(node, day) {
  if (language === "en" && listedDays.has(day)) {
    node.replaceChildren(
      element("span", day, "weekday-full"),
      element("span", day.slice(0, 3), "weekday-short"),
    );
  } else {
    node.textContent = dayName(day);
  }
}

const dayButtons = new Map();
for (const day of dayChoices) {
  const button = element("button");
  button.type = "button";
  button.dataset.day = day;
  button.addEventListener("click", () => {
    selectedDay = day;
    applyFilters();
  });
  weekFilter.append(button);
  dayButtons.set(day, button);
}

document.querySelector("#directory-total").textContent = schoolDirectory.length;

const subjectIndex = document.querySelector("#subject-index");
const subjectGroups = new Map(
  schoolDirectory.map((club) => [club.category, club.chineseCategory]),
);
const otherCategories = {
  Arts: "艺术",
  STEM: "科学与技术",
  Service: "公益服务",
  Ideas: "思辨",
};

function categoryName(category) {
  return tr(
    category,
    subjectGroups.get(category) || otherCategories[category] || category,
  );
}

for (const category of subjectGroups.keys()) {
  const button = element("button");
  button.type = "button";
  button.dataset.subject = category;
  button.append(
    element("span", "", "subject-label"),
    element("span", "", "subject-count"),
  );
  button.addEventListener("click", () => {
    interest.value = interest.value === category ? "" : category;
    applyFilters();
  });
  subjectIndex.append(button);
}

function localizeFilters() {
  for (const [day, button] of dayButtons) {
    showDay(button, day);
    button.title = language === "en" && listedDays.has(day) ? day : "";
  }
  for (const button of subjectIndex.children) {
    button.querySelector(".subject-label").textContent = categoryName(
      button.dataset.subject,
    );
  }
}

function normalizeSearch(text) {
  return text
    .normalize("NFKC")
    .toLocaleLowerCase()
    .replace(/[\p{Pd}'’]/gu, "")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();
}

function render(category = interest.value) {
  const pool = clubs.filter(inCollection);
  weekFilter.hidden = !pool.some((club) => club.number);
  if (weekFilter.hidden) selectedDay = "";
  const day = selectedDay;
  const categories = [...new Set(pool.map((club) => club.category))].sort();
  const available = new Set(
    pool.filter((club) => matchesDay(club, day)).map((club) => club.category),
  );
  const selected = available.has(category) ? category : "";
  interest.replaceChildren(
    new Option(label("allInterests"), ""),
    ...categories.map((name) => {
      const option = new Option(categoryName(name), name);
      option.disabled = !available.has(name);
      return option;
    }),
  );
  interest.value = selected;
  const byInterest = pool.filter(
    (club) => !selected || club.category === selected,
  );
  for (const [choice, button] of dayButtons) {
    button.disabled =
      Boolean(choice) && !byInterest.some((club) => matchesDay(club, choice));
    button.setAttribute("aria-pressed", String(choice === day));
  }
  const showSubjects =
    collection === "school" &&
    categories.every((name) => subjectGroups.has(name));
  subjectIndex.hidden = !showSubjects;
  interest.parentElement.hidden = showSubjects || categories.length < 2;
  if (showSubjects) {
    for (const button of subjectIndex.children) {
      button.disabled = !available.has(button.dataset.subject);
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.subject === selected),
      );
    }
  }
  const phrase = normalizeSearch(search.value);
  const terms = phrase.split(" ").filter(Boolean);
  const queryMatches = terms.length
    ? pool.filter((club) => {
        const words = normalizeSearch(
          [
            club.name,
            club.description,
            club.category,
            club.keywords,
            club.chineseName,
            club.chineseDescription,
            club.chineseCategory || otherCategories[club.category],
            ...(club.chineseActivities || []),
            club.chineseGoodFor,
            ...(club.meetings || []).flatMap((meeting) => [
              meeting.day,
              meeting.chineseDay,
              meeting.time,
              ...meeting.locations.flatMap((location) => [
                location.name,
                location.chineseName,
              ]),
            ]),
            ...(club.activities || []),
            club.goodFor,
          ]
            .filter(Boolean)
            .join(" "),
        );
        return terms.every((term) => words.includes(term));
      })
    : pool;
  const matching = queryMatches.filter((club) => matchesDay(club, day));
  if (showSubjects) {
    const counts = new Map();
    for (const club of matching) {
      counts.set(club.category, (counts.get(club.category) || 0) + 1);
    }
    for (const button of subjectIndex.children) {
      button.querySelector(".subject-count").textContent =
        counts.get(button.dataset.subject) || "0";
    }
  }
  const visible = matching.filter(
    (club) => !selected || club.category === selected,
  );
  if (terms.length) {
    const rank = (club) => {
      const names = [club.name, club.chineseName]
        .filter(Boolean)
        .map(normalizeSearch);
      if (names.includes(phrase)) return 0;
      if (names.some((name) => name.includes(phrase))) return 1;
      const descriptions = [club.description, club.chineseDescription]
        .filter(Boolean)
        .map(normalizeSearch);
      if (descriptions.some((description) => description.includes(phrase))) {
        return 2;
      }
      return 3;
    };
    visible.sort((a, b) => rank(a) - rank(b));
  }
  const batch = visible.slice(0, shown);
  const more = document.querySelector("#show-more");
  more.hidden = batch.length === visible.length;
  const nextCount = Math.min(batchSize, visible.length - batch.length);
  more.textContent = tr(
    "Show next " + nextCount,
    "再显示 " + nextCount + " 条",
  );
  document.querySelector("#clear-filters").hidden =
    !visible.length || !(selected || day || terms.length);
  cards.replaceChildren(
    ...batch.map((club) =>
      listingRow(club, collection === "saved" || categories.length > 1),
    ),
  );
  document.querySelector("#saved-count").textContent = saved.size;
  const total = visible.length;
  const partial = batch.length < total;
  document.querySelector("#count").textContent = tr(
    (partial ? batch.length + " of " : "") +
      total +
      (total === 1 ? " listing" : " listings"),
    (partial ? "已显示 " + batch.length + " 条，" : "") + "共 " + total + " 条",
  );
  renderEmptyState(total, pool.length, queryMatches.length, terms.length > 0);
  document.querySelector("#saved-status").textContent = memoryOnly
    ? tr(
        "Your shortlist will last for this visit only.",
        "本次收藏仅在当前访问期间有效。",
      )
    : "";
}
function renderEmptyState(total, poolSize, queryMatchCount, hasQuery) {
  document.querySelector("#empty").hidden = total > 0;
  if (total > 0) return;

  let message = tr(
    "No listings match these filters.",
    "没有符合筛选条件的社团。",
  );
  let action = label("clear");
  let next = "reset";
  if (collection === "saved" && !poolSize) {
    message = tr("Save a listing to keep it here.", "收藏的社团会显示在这里。");
    action = label("schoolListings");
    next = "browse";
  } else if (queryMatchCount) {
    message = tr(
      "There are matches outside your current filters.",
      "放宽筛选条件后可以找到匹配的社团。",
    );
    action = tr("Show all matches", "显示全部匹配结果");
    next = "widen";
  } else if (hasQuery) {
    message = tr("No club matches that search.", "没有找到匹配的社团。");
    action = tr("Edit search", "修改搜索词");
    next = "edit";
  }

  document.querySelector("#empty-message").textContent = message;
  emptyAction.textContent = action;
  emptyAction.dataset.action = next;
}

collectionButtons.forEach((button) =>
  button.addEventListener("click", () =>
    chooseCollection(button.dataset.collection),
  ),
);
function applyFilters() {
  shown = batchSize;
  render();
}
function resetDayAndInterest() {
  interest.value = "";
  selectedDay = "";
  applyFilters();
}
function clearFilters() {
  search.value = "";
  resetDayAndInterest();
  search.focus();
}
interest.addEventListener("change", applyFilters);
search.addEventListener("input", applyFilters);
document
  .querySelector("#clear-filters")
  .addEventListener("click", clearFilters);
emptyAction.addEventListener("click", () => {
  switch (emptyAction.dataset.action) {
    case "browse":
      chooseCollection("school");
      search.focus();
      break;
    case "widen":
      resetDayAndInterest();
      (cards.querySelector("[data-open]") || search).focus();
      break;
    case "edit":
      search.focus();
      search.select();
      break;
    default:
      clearFilters();
  }
});
document.querySelector("#show-more").addEventListener("click", () => {
  const firstNew = cards.children.length;
  shown += batchSize;
  render();
  cards.children[firstNew]?.querySelector("a").focus();
});

function profileSchedule(club) {
  const schedule = element("section", undefined, "profile-schedule");
  const header = element("div", undefined, "profile-schedule-header");
  const heading = element("h3", tr("Meeting schedule", "活动安排"));
  heading.id = "profile-schedule-title";
  schedule.setAttribute("aria-labelledby", heading.id);

  header.append(heading);
  schedule.append(header);
  if (!club.meetings.length) {
    schedule.append(
      element(
        "p",
        tr(
          "This club is not listed in the final 2026–27 Semester 1 timetable.",
          "本社团未列入 2026–27 学年第一学期最终课表。",
        ),
        "profile-schedule-note",
      ),
    );
    return schedule;
  }
  const browseLinks = element(
    "div",
    undefined,
    "profile-schedule-browse-links",
  );
  for (const meeting of club.meetings) {
    const browse = element(
      "button",
      tr(
        "Browse " + meeting.day + " clubs",
        "浏览" + dayName(meeting.day) + "社团",
      ),
      "profile-schedule-browse",
    );
    browse.type = "button";
    browse.dataset.browseDay = meeting.day;
    browseLinks.append(browse);
  }
  header.append(browseLinks);

  const week = element("ol", undefined, "profile-week");
  week.setAttribute("role", "list");
  for (const day of listedWeekdays) {
    const cell = element("li");
    if (club.meetings.some((meeting) => meeting.day === day)) {
      cell.setAttribute("aria-current", "true");
    }
    showDay(cell, day);
    week.append(cell);
  }
  schedule.append(week);
  const meetings = element("div", undefined, "profile-meetings");
  for (const meeting of club.meetings) {
    const row = element("div", undefined, "profile-meeting");
    const when = element("div", undefined, "profile-meeting-when");
    when.append(
      element("strong", dayName(meeting.day)),
      element("span", meetingTime(meeting)),
    );
    const locations = element("ul", undefined, "profile-meeting-rooms");
    for (const location of meeting.locations) {
      const item = element("li");
      const link = element("a", locationName(location));
      link.href = mapLocationHref(location);
      item.append(link);
      if (location.building) {
        const context = location.floor
          ? buildingName(location.building) + " · " + floorName(location.floor)
          : buildingName(location.building);
        item.append(element("small", context, "profile-room-context"));
      }
      locations.append(item);
    }
    row.append(when, locations);
    meetings.append(row);
  }
  schedule.append(meetings);
  return schedule;
}

function renderDirectoryProfile(club, idea) {
  dialogContent.append(profileSchedule(club));
  const description =
    clubDescription(club) || (idea?.summary && tr(...idea.summary));
  if (description) {
    const about = element("section", undefined, "profile-about");
    about.append(
      element("h3", tr("About the club", "社团简介")),
      element("p", description, "profile-prose"),
    );
    dialogContent.append(about);
  }
  if (idea) {
    const story = element("section", undefined, "profile-story");
    story.append(
      element("h3", tr("Meeting idea", "活动建议")),
      element("p", tr(idea.english, idea.chinese), "profile-prose"),
    );
    dialogContent.append(story);
  }
}

function renderClub(club) {
  const section = document.querySelector("#profile-kind");
  section.textContent = club.number
    ? categoryName(club.category)
    : club.source
      ? tr("Performing groups", "表演团体")
      : tr("Example idea", "示例创意");
  const name = clubName(club);
  document.title = name + " | " + label("footer");
  const title = dialog.querySelector("#dialog-title");
  title.textContent = name;
  title.classList.toggle("profile-title-long", name.length > 55);
  const subtitle = dialog.querySelector("#profile-subtitle");
  subtitle.textContent = club.number ? "" : categoryName(club.category);
  subtitle.hidden = !subtitle.textContent;
  dialogContent.replaceChildren();
  if (club.number) {
    renderDirectoryProfile(club, profileIdeas[club.id]);
  } else if (club.source) {
    dialogContent.append(
      element("p", clubDescription(club), "dialog-description"),
    );
    const source = element(
      "a",
      tr("Read the school’s listing", "查看学校介绍"),
    );
    source.href = club.source;
    const reference = element("p", undefined, "profile-source");
    reference.append(
      source,
      element(
        "small",
        tr("Checked ", "查阅日期：") +
          new Intl.DateTimeFormat(tr("en-GB", "zh-CN"), {
            dateStyle: "long",
            timeZone: "UTC",
          }).format(new Date(club.checked)),
      ),
    );
    dialogContent.append(reference);
  } else {
    dialogContent.append(
      element("p", clubDescription(club), "dialog-description"),
    );
    const list = element("ul");
    const activities = tr(club.activities, club.chineseActivities);
    list.append(...activities.map((activity) => element("li", activity)));
    dialogContent.append(
      element("h3", tr("Try this at a first meeting", "第一次活动可以这样做")),
      list,
      element("p", tr(club.goodFor, club.chineseGoodFor)),
    );
  }
  const actions = element("div", undefined, "dialog-actions");
  const save = element("button", undefined, "dialog-save");
  save.dataset.dialogSave = club.id;
  saveLabel(save, club);
  actions.append(save);
  if (club.number) {
    const notices = element(
      "a",
      tr("Announcements", "社团公告"),
      "dialog-notices",
    );
    notices.href = announcementsHref([club.id]);
    actions.append(notices);
  }
  dialogContent.append(actions);
}

function openClub(club) {
  renderClub(club);
  dialog.dataset.clubId = club.id;
  dialog.returnValue = "";
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function syncProfileFromUrl() {
  const isClubLink = location.hash.startsWith("#club/");
  syncFacetFromUrl(isClubLink);
  const club = isClubLink && byId.get(location.hash.slice(6));
  const unavailable = isClubLink && !club;
  const shouldFocusNotice = unavailable && clubLinkNotice.hidden;
  clubLinkNotice.hidden = !unavailable;
  if (!club) {
    if (dialog.open) dialog.close(unavailable ? "unavailable" : "");
    if (shouldFocusNotice) clubLinkNotice.focus();
  } else if (!dialog.open || dialog.dataset.clubId !== club.id) {
    openClub(club);
  }
}
clubLinkNotice.querySelector("a").addEventListener("click", (event) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  history.replaceState(null, "", "#explore");
  syncProfileFromUrl();
  chooseCollection("school");
  clearFilters();
});
document.querySelector("#main").addEventListener("click", async (event) => {
  const link = event.target.closest("[data-open]");
  const save = event.target.closest("[data-save]");
  if (
    link &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  ) {
    event.preventDefault();
    history.pushState(
      { wlsaClub: link.dataset.open, clubFacet: activeFacet },
      "",
      link.href,
    );
    syncProfileFromUrl();
  }
  if (save) {
    const id = save.dataset.save;
    const position = [...cards.querySelectorAll("[data-save]")].indexOf(save);
    await saveClub(byId.get(id), save.getAttribute("aria-pressed") !== "true");
    const buttons = [...cards.querySelectorAll("[data-save]")];
    (
      buttons.find((button) => button.dataset.save === id) ||
      buttons[position] ||
      buttons.at(-1) ||
      document.querySelector("#empty-action")
    ).focus({ preventScroll: true });
  }
});
dialog.addEventListener("click", async (event) => {
  const day = event.target.closest("[data-browse-day]")?.dataset.browseDay;
  if (day) {
    history.replaceState(null, "", "#explore");
    dialog.close("browse");
    syncFacetFromUrl(false);
    chooseCollection("school");
    search.value = "";
    interest.value = "";
    selectedDay = day;
    applyFilters();
    (dayButtons.get(day) || search).focus();
    return;
  }
  const save = event.target.closest("[data-dialog-save]");
  if (save)
    await saveClub(
      byId.get(save.dataset.dialogSave),
      save.getAttribute("aria-pressed") !== "true",
    );
  if (event.target === dialog || event.target.closest(".dialog-close"))
    dialog.close();
});
dialog.addEventListener("close", () => {
  if (dialog.open) return;
  document.title = facetTitle();
  if (["browse", "unavailable"].includes(dialog.returnValue)) return;
  if (activeFacet === "maps" && location.hash.startsWith("#maps?")) {
    const marker =
      venueId && mapVenuePins.querySelector('[data-venue="' + venueId + '"]');
    (marker || document.querySelector("#building-title")).focus();
    return;
  }
  if (location.hash === "#club/" + dialog.dataset.clubId) {
    if (history.state?.wlsaClub === dialog.dataset.clubId) history.back();
    else {
      chooseCollection("school");
      history.replaceState(null, "", "#explore");
    }
  }
  const targetId = dialog.dataset.clubId;
  const page = facetPanels.get(activeFacet);
  const target = [...page.querySelectorAll("[data-open]")].find(
    (link) => link.dataset.open === targetId,
  );
  (
    target || (activeFacet === "overview" ? search : page.querySelector("h1"))
  ).focus();
});
window.addEventListener("hashchange", syncProfileFromUrl);
window.addEventListener("popstate", syncProfileFromUrl);
window.addEventListener("storage", (event) => {
  if (memoryOnly || (event.key !== storageKey && event.key !== null)) return;
  try {
    saved = readSaved();
  } catch {
    return;
  }
  const active = document.activeElement;
  const rowControl = active?.dataset.open || active?.dataset.save;
  render();
  if (dialog.open) {
    saveLabel(
      dialog.querySelector("[data-dialog-save]"),
      byId.get(dialog.dataset.clubId),
    );
  } else if (rowControl) {
    const key = active.hasAttribute("data-save") ? "save" : "open";
    const replacement = [...cards.querySelectorAll("[data-" + key + "]")].find(
      (node) => node.dataset[key] === rowControl,
    );
    (replacement || search).focus({ preventScroll: true });
  }
});
function applyLanguage() {
  updateLanguageControls();
  localizeFilters();
  document.title = facetTitle();
  renderMap();
  renderLottery();
  if (activeFacet === "announcements") renderAnnouncements();
  render();
  if (dialog.open) {
    const position = dialog.scrollTop;
    renderClub(byId.get(dialog.dataset.clubId));
    dialog.scrollTop = position;
  }
}

for (const button of document.querySelectorAll("[data-language-switch]")) {
  button.addEventListener("click", () => {
    language = tr("zh-CN", "en");
    try {
      localStorage.setItem(languageKey, language);
    } catch {
      // Keep the choice in memory for this visit.
    }
    applyLanguage();
  });
}

updateLanguageControls();
localizeFilters();
document.title = label("pageTitle");
const initialClub =
  location.hash.startsWith("#club/") && byId.get(location.hash.slice(6));
chooseCollection("school");
if (initialClub) {
  const index = clubs.filter(inCollection).indexOf(initialClub);
  if (index >= shown) {
    shown = batchSize * Math.ceil((index + 1) / batchSize);
    render();
  }
}
directoryControls.hidden = false;
document.querySelector("#directory-fallback").hidden = true;
initializeFacets();
initializeAnnouncements();
syncProfileFromUrl();

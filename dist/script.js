// catalog.js supplies the listings and their permanent link IDs.
const cards = document.querySelector("#cards");
const search = document.querySelector("#search");
const weekFilter = document.querySelector("#week-filter");
const interest = document.querySelector("#interest");
const dialog = document.querySelector("#club-dialog");
const directoryTitle = document.title;
const dialogContent = document.querySelector("#dialog-content");
const directoryControls = document.querySelector("#directory-controls");
const clubLinkNotice = document.querySelector("#club-link-notice");
const collectionButtons = document.querySelectorAll("[data-collection]");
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

function inCollection(club) {
  if (collection === "saved") return saved.has(club.id);
  return collection === "school" ? Boolean(club.number) : !club.source;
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
  button.textContent = active ? "Saved" : "Save";
  button.setAttribute(
    "aria-label",
    active ? "Remove " + club.name + " from saved" : "Save " + club.name,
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
  document.querySelector("#saved-status").textContent = memoryOnly
    ? "Your shortlist will last for this visit only."
    : "";
  if (dialog.open)
    saveLabel(
      dialog.querySelector("[data-dialog-save]"),
      byId.get(dialog.dataset.clubId),
    );
}
function chinese(text) {
  const part = element("span", text);
  part.lang = "zh-CN";
  return part;
}

function listingRow(club, showKind) {
  const row = element(
    "article",
    undefined,
    club.number ? "club-row club-row-scheduled" : "club-row",
  );
  const body = element("div", undefined, "club-row-content");
  const title = element("h3");
  const link = element("a", club.name);
  link.href = "#club/" + club.id;
  link.dataset.open = club.id;
  title.append(link);
  body.append(title);
  const details = element("p", undefined, "club-row-meta");
  if (club.number && club.chineseName !== club.name) {
    details.append(chinese(club.chineseName));
  }
  if (!club.number) details.append(element("span", club.description));
  if (showKind) {
    const label =
      collection === "saved" && !club.source ? "Example idea" : club.category;
    if (details.childNodes.length) details.append(" / ");
    details.append(element("span", label, "club-row-category"));
  }
  if (details.childNodes.length) body.append(details);
  row.append(body);
  if (club.number) {
    const scheduled = element("p", undefined, "club-row-day");
    scheduled.append(element("span", club.day), chinese(club.chineseDay));
    if (club.pending) {
      scheduled.append(element("small", "Awaiting confirmation"));
    }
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
  return !day || (day === "Unconfirmed" ? club.pending : club.day === day);
}

const listedDays = new Map(
  schoolDirectory.map((club) => [club.day, club.chineseDay]),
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
const dayLabels = listedWeekdays.map((day) => [day, day.slice(0, 3)]);
dayLabels.unshift(["", "All days"]);
if (schoolDirectory.some((club) => club.pending)) {
  dayLabels.push(["Unconfirmed", "Unconfirmed"]);
}
const dayButtons = new Map();
for (const [day, label] of dayLabels) {
  const button = element("button");
  button.type = "button";
  button.dataset.day = day;
  if (day && day !== label) {
    button.title = day;
    button.append(
      element("span", day, "weekday-full"),
      element("span", label, "weekday-short"),
    );
  } else {
    button.textContent = label;
  }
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

for (const [category, translation] of subjectGroups) {
  const button = element("button");
  button.type = "button";
  button.dataset.subject = category;
  const label = element("span", category, "subject-label");
  label.append(chinese(translation));
  button.append(label, element("span", "", "subject-count"));
  button.addEventListener("click", () => {
    interest.value = interest.value === category ? "" : category;
    applyFilters();
  });
  subjectIndex.append(button);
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
    new Option("All interests", ""),
    ...categories.map((name) => {
      const option = new Option(name, name);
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
  const matching = pool.filter((club) => {
    const words = normalizeSearch(
      [
        club.name,
        club.description,
        club.category,
        club.keywords,
        club.chineseName,
        club.chineseDescription,
        club.chineseCategory,
        club.chineseDay,
        club.day,
        ...(club.activities || []),
        club.goodFor,
      ]
        .filter(Boolean)
        .join(" "),
    );
    return matchesDay(club, day) && terms.every((term) => words.includes(term));
  });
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
      if (normalizeSearch(club.description).includes(phrase)) return 2;
      return 3;
    };
    visible.sort((a, b) => rank(a) - rank(b));
  }
  const batch = visible.slice(0, shown);
  const more = document.querySelector("#show-more");
  more.hidden = batch.length === visible.length;
  more.textContent =
    "Show next " + Math.min(batchSize, visible.length - batch.length);
  document.querySelector("#clear-filters").hidden =
    !visible.length || !(selected || day || terms.length);
  cards.replaceChildren(
    ...batch.map((club) =>
      listingRow(club, collection === "saved" || categories.length > 1),
    ),
  );
  document.querySelector("#saved-count").textContent = saved.size;
  document.querySelector("#count").textContent =
    (batch.length < visible.length ? batch.length + " of " : "") +
    visible.length +
    (visible.length === 1 ? " listing" : " listings");
  document.querySelector("#empty").hidden = visible.length !== 0;
  const noSaved = collection === "saved" && !pool.length;
  document.querySelector("#empty-message").textContent = noSaved
    ? "Save a listing to keep it here."
    : "No listings match this search.";
  document.querySelector("#empty-action").textContent = noSaved
    ? "Browse school listings"
    : "Clear filters";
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
function clearFilters() {
  search.value = "";
  interest.value = "";
  selectedDay = "";
  applyFilters();
  search.focus();
}
interest.addEventListener("change", applyFilters);
search.addEventListener("input", applyFilters);
document
  .querySelector("#clear-filters")
  .addEventListener("click", clearFilters);
document.querySelector("#empty-action").addEventListener("click", () => {
  if (collection === "saved" && !saved.size) {
    chooseCollection("school");
    search.focus();
  } else clearFilters();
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
  const heading = element("h3", "Listed activity day");
  heading.id = "profile-schedule-title";
  schedule.setAttribute("aria-labelledby", heading.id);

  const browse = element(
    "button",
    "Browse " + club.day + " clubs",
    "profile-schedule-browse",
  );
  browse.type = "button";
  browse.dataset.browseDay = club.day;
  header.append(heading, browse);

  const week = element("ol", undefined, "profile-week");
  week.setAttribute("role", "list");
  for (const day of listedWeekdays) {
    const cell = element("li");
    if (day === club.day) {
      cell.setAttribute("aria-current", "true");
      cell.classList.toggle("profile-day-pending", club.pending);
    }
    cell.append(
      element("span", day, "weekday-full"),
      element("span", day.slice(0, 3), "weekday-short"),
      chinese(listedDays.get(day)),
    );
    week.append(cell);
  }
  schedule.append(header, week);
  if (club.pending) {
    schedule.append(
      element(
        "p",
        club.day + " is awaiting confirmation.",
        "profile-schedule-note",
      ),
    );
  }
  return schedule;
}

function directoryProfile(club, idea) {
  const heading = element("header", undefined, "profile-heading");
  const title = element("h2", club.name);
  title.id = "dialog-title";
  const names = element("div", undefined, "profile-names");
  names.append(title);
  if (club.chineseName !== club.name) names.append(chinese(club.chineseName));
  heading.append(names);
  dialogContent.replaceChildren(heading, profileSchedule(club));
  if (!club.description && !idea) return;
  const translation = element("details", undefined, "profile-translation");
  const summary = element("summary", idea ? "活动建议（中文）" : "中文简介");
  translation.lang = "zh-CN";
  translation.append(
    summary,
    element("p", idea ? idea.chinese : club.chineseDescription),
  );
  if (idea) {
    dialogContent.append(element("h3", "Suggested activity"));
  }
  dialogContent.append(
    element("p", idea ? idea.english : club.description, "profile-prose"),
    translation,
  );
}

function openClub(club) {
  const idea = profileIdeas[club.id];
  const section = document.querySelector("#profile-kind");
  section.textContent = club.number
    ? club.category
    : club.source
      ? "Performing groups"
      : "Example idea";
  if (club.number) section.append(" / ", chinese(club.chineseCategory));
  document.title = club.name + " | WLSA Clubs";
  dialog.classList.toggle(
    "profile-compact",
    Boolean(club.number && !club.description && !idea),
  );
  if (!club.number) {
    const title = element("h2", club.name);
    title.id = "dialog-title";
    dialogContent.replaceChildren(
      element("p", club.category, "club-row-category"),
      title,
    );
  }
  if (club.number) {
    directoryProfile(club, idea);
  } else if (club.source) {
    dialogContent.append(element("p", club.description, "dialog-description"));
    const source = element("a", "Read the school’s listing");
    source.href = club.source;
    const reference = element("p", undefined, "profile-source");
    reference.append(
      source,
      element(
        "small",
        "Checked " +
          new Intl.DateTimeFormat("en-GB", {
            dateStyle: "long",
            timeZone: "UTC",
          }).format(new Date(club.checked)),
      ),
    );
    dialogContent.append(reference);
  } else {
    dialogContent.append(element("p", club.description, "dialog-description"));
    const list = element("ul");
    list.append(...club.activities.map((activity) => element("li", activity)));
    dialogContent.append(
      element("h3", "Try this at a first meeting"),
      list,
      element("p", club.goodFor),
    );
  }
  if (club.number) {
    const joining = element("section", undefined, "profile-join");
    const nextStep = element(
      "p",
      "Ask your form tutor or Student Life to confirm the meeting time, room and how to sign up.",
    );
    const info = element("a", "WLSA’s CCA page");
    info.href = "https://www.wlsash.org.cn/campus-life/cca";
    joining.append(element("h3", "How to join"), nextStep, info);
    dialogContent.append(joining);
  }
  const actions = element("div", undefined, "dialog-actions");
  const save = element("button", undefined, "dialog-save");
  save.dataset.dialogSave = club.id;
  saveLabel(save, club);
  const copy = element("button", "Copy profile link", "dialog-copy");
  copy.dataset.copy = club.id;
  const status = element("p", "", "copy-status");
  status.setAttribute("role", "status");
  actions.append(save, copy);
  if (club.number) {
    const source = element("a", "Source directory (CSV)", "profile-csv");
    source.href = club.source;
    source.download = "";
    actions.append(source);
  }
  dialogContent.append(actions, status);
  dialog.scrollTop = 0;
  dialog.dataset.clubId = club.id;
  dialog.returnValue = "";
  if (!dialog.open) dialog.showModal();
}
function syncProfileFromUrl() {
  const isClubLink = location.hash.startsWith("#club/");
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
cards.addEventListener("click", async (event) => {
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
    history.pushState({ wlsaClub: link.dataset.open }, "", link.href);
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
  if (event.target.closest("[data-copy]")) {
    const status = dialog.querySelector(".copy-status");
    try {
      await navigator.clipboard.writeText(location.href);
      status.textContent = "Profile link copied.";
    } catch {
      status.textContent =
        "Select the URL in your address bar to copy this profile.";
    }
  }
  if (event.target === dialog || event.target.closest(".dialog-close"))
    dialog.close();
});
dialog.addEventListener("close", () => {
  if (dialog.open) return;
  document.title = directoryTitle;
  if (["browse", "unavailable"].includes(dialog.returnValue)) return;
  if (location.hash === "#club/" + dialog.dataset.clubId) {
    if (history.state?.wlsaClub === dialog.dataset.clubId) history.back();
    else {
      const club = byId.get(dialog.dataset.clubId);
      chooseCollection(club.source ? "school" : "examples");
      history.replaceState(null, "", "#explore");
    }
  }
  const targetId = dialog.dataset.clubId;
  const target = [...cards.querySelectorAll("[data-open]")].find(
    (link) => link.dataset.open === targetId,
  );
  (target || search).focus();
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
const initialClub =
  location.hash.startsWith("#club/") && byId.get(location.hash.slice(6));
chooseCollection(initialClub && !initialClub.source ? "examples" : "school");
if (initialClub) {
  const index = clubs.filter(inCollection).indexOf(initialClub);
  if (index >= shown) {
    shown = batchSize * Math.ceil((index + 1) / batchSize);
    render();
  }
}
directoryControls.hidden = false;
document.querySelector("#directory-fallback").hidden = true;
syncProfileFromUrl();

// Build the room index directly from the final timetable.
const campusLocations = new Map();
for (const club of schoolDirectory) {
  for (const meeting of club.meetings) {
    for (const location of meeting.locations) {
      const building = location.building || "venues";
      const floor = location.floor || "venue";
      if (!campusLocations.has(building))
        campusLocations.set(building, new Map());
      const floors = campusLocations.get(building);
      if (!floors.has(floor)) floors.set(floor, []);
      floors.get(floor).push({ club, meeting, location });
    }
  }
}

const facetPanels = new Map(
  [...document.querySelectorAll("[data-facet]")].map((page) => [
    page.dataset.facet,
    page,
  ]),
);
const facetNav = document.querySelector(".facet-nav");
let activeFacet = "overview";

function facetTitle() {
  if (activeFacet === "overview") return label("pageTitle");
  const titleKey = {
    maps: "mapTitle",
    lottery: "lotteryTitle",
    announcements: "announcements",
  };
  return label(titleKey[activeFacet]) + " | " + label("footer");
}

function syncFacetFromUrl(isClubLink) {
  const route = location.hash.slice(1).split("?")[0];
  const next = isClubLink ? history.state?.clubFacet : route;
  const chosen = facetPanels.has(next)
    ? next
    : ["main", "top"].includes(route)
      ? activeFacet
      : "overview";
  const changed = activeFacet !== chosen;
  activeFacet = chosen;
  for (const [name, panel] of facetPanels) panel.hidden = name !== chosen;
  for (const link of facetNav.querySelectorAll("[data-facet-link]")) {
    if (link.dataset.facetLink === chosen)
      link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  if (!isClubLink) document.title = facetTitle();
  if (chosen === "lottery") loadLotteryScene();
  if (changed && !isClubLink && route === chosen) {
    window.scrollTo({ top: 0, behavior: "instant" });
    facetPanels.get(chosen).querySelector("h1").focus({ preventScroll: true });
  }
  if (chosen === "announcements" && route === chosen)
    syncAnnouncementsFromUrl();
  if (chosen === "maps" && route === chosen) syncMapFromUrl();
}

const mapPage = facetPanels.get("maps");
const mapDetail = document.querySelector("#map-detail");
const mapMarkers = mapPage.querySelectorAll("[data-building]");
let buildingNumber = "";
let floorNumber = "";

function buildingName(number) {
  return number === "venues"
    ? tr("Other venues", "其他场地")
    : tr("Building " + number, number + " 号楼");
}

function floorName(number) {
  return number === "venue"
    ? tr("Named venues", "场地")
    : tr("Floor " + number, number + " 楼");
}

function mapHref(building = "", floor = "") {
  const query = new URLSearchParams();
  if (building) query.set("building", building);
  if (floor) query.set("floor", floor);
  return "#maps" + (query.toString() ? "?" + query : "");
}

function syncMapFromUrl() {
  mapPage.querySelector(".campus-plan img").loading = "eager";
  const params = new URLSearchParams(location.hash.split("?")[1]);
  const building = params.get("building");
  const floor = params.get("floor");
  buildingNumber = campusLocations.has(building) ? building : "";
  floorNumber = campusLocations.get(buildingNumber)?.has(floor) ? floor : "";
  renderMap();
}

function renderMap() {
  for (const marker of mapMarkers) {
    const number = marker.dataset.building;
    const entries = [...campusLocations.get(number).values()].flat();
    const count = new Set(entries.map(({ club }) => club.id)).size;
    marker.setAttribute("aria-expanded", String(number === buildingNumber));
    if (marker.classList.contains("map-pin")) {
      marker.setAttribute("aria-label", buildingName(number));
      marker.replaceChildren(element("strong", number));
    } else {
      marker.replaceChildren(
        element("strong", buildingName(number)),
        element(
          "span",
          tr(count + (count === 1 ? " club" : " clubs"), count + " 个社团"),
        ),
      );
    }
  }

  const title = element(
    "h2",
    buildingNumber
      ? buildingName(buildingNumber)
      : tr("Choose a building or venue", "选择楼栋或场地"),
  );
  title.id = "building-title";
  title.tabIndex = -1;
  mapDetail.replaceChildren(title);
  if (!buildingNumber) {
    mapDetail.append(
      element(
        "p",
        tr(
          "Select a numbered building on the map, or use the locations above to see its timetable.",
          "点击地图上的楼栋编号，或选择上方场地查看活动安排。",
        ),
      ),
    );
    return;
  }

  const floors = campusLocations.get(buildingNumber);
  if (buildingNumber !== "venues") {
    const campus = Number(buildingNumber) >= 7 ? "campus303" : "campus299";
    mapDetail.append(element("p", label(campus), "map-detail-meta"));
  }
  const floorList = element("div", undefined, "map-floors");
  if (buildingNumber !== "venues") {
    const ordered = [...floors.keys()].sort((a, b) => {
      if (a === "venue") return 1;
      if (b === "venue") return -1;
      return Number(b) - Number(a);
    });
    for (const floor of ordered) {
      const button = element("button", floorName(floor));
      button.type = "button";
      button.dataset.floor = floor;
      button.setAttribute("aria-expanded", String(floorNumber === floor));
      button.setAttribute("aria-controls", "map-rooms");
      floorList.append(button);
    }
    mapDetail.append(floorList);
  }
  const rooms = element("div", undefined, "map-rooms");
  rooms.id = "map-rooms";
  mapDetail.append(rooms);
  const selectedFloor = buildingNumber === "venues" ? "venue" : floorNumber;
  if (!selectedFloor) {
    rooms.append(
      element(
        "p",
        tr("Choose a floor to see its rooms.", "选择楼层查看教室。"),
      ),
    );
    return;
  }

  const entries = [...floors.get(selectedFloor)].sort(
    (a, b) =>
      a.location.name.localeCompare(b.location.name, undefined, {
        numeric: true,
      }) ||
      listedWeekdays.indexOf(a.meeting.day) -
        listedWeekdays.indexOf(b.meeting.day),
  );
  const list = element("ul");
  for (const { club, meeting, location } of entries) {
    const item = element("li");
    const detail = element("div", undefined, "map-room-club");
    const link = element("a", clubName(club));
    link.href = "#club/" + club.id;
    link.dataset.open = club.id;
    detail.append(
      link,
      element("span", dayName(meeting.day) + " · " + meetingTime(meeting)),
    );
    item.append(element("span", locationName(location)), detail);
    list.append(item);
  }
  rooms.append(list);
}

function handleMapClick(event) {
  const building = event.target.closest("[data-building]");
  const floor = event.target.closest("[data-floor]");
  if (building) {
    const number = building.dataset.building;
    buildingNumber = buildingNumber === number ? "" : number;
    floorNumber = "";
    history.replaceState(null, "", mapHref(buildingNumber));
    renderMap();
    (buildingNumber
      ? document.querySelector("#building-title")
      : building
    ).focus();
  } else if (floor) {
    const number = floor.dataset.floor;
    floorNumber = floorNumber === number ? "" : number;
    history.replaceState(null, "", mapHref(buildingNumber, floorNumber));
    renderMap();
    mapDetail
      .querySelector('[data-floor="' + number + '"]')
      .focus({ preventScroll: true });
  }
}

const spinButton = document.querySelector("#lottery-spin");
const machine = document.querySelector("#lottery-machine");
const lotteryPaper = document.querySelector("#lottery-paper");
const lotteryStatus = document.querySelector("#lottery-status");
const sceneMount = document.querySelector("#lottery-scene");
const fallbackDrum = document.querySelector("#lottery-fallback");
const sampleBallNumbers = schoolDirectory
  .filter((_, index) => index % 9 === 0)
  .slice(0, 12)
  .map((club) => club.number);
let drawPile = [];
let drawnClub;
let drawing = false;
let sceneRequested = false;
let lotteryScene;
let latestBallNumbers;

function showLotteryScene(available) {
  if (available && drawing) return;
  sceneMount.hidden = !available;
  fallbackDrum.hidden = available;
}

async function loadLotteryScene() {
  if (sceneRequested) return;
  sceneRequested = true;
  try {
    const { createLotteryScene } = await import("./lottery-3d.js");
    lotteryScene = createLotteryScene(
      sceneMount,
      sampleBallNumbers,
      showLotteryScene,
    );
    if (drawnClub && !drawing) lotteryScene?.spin(latestBallNumbers, 0);
  } catch {
    // The inline drum still works if the device cannot render WebGL.
  }
}

function renderLottery() {
  spinButton.textContent = label(
    drawing ? "drawing" : drawnClub ? "drawAgain" : "drawFirst",
  );
  spinButton.setAttribute("aria-disabled", String(drawing));
  lotteryPaper.hidden = drawing || !drawnClub;
  if (!drawnClub || drawing) return;
  const name = clubName(drawnClub);
  document.querySelector("#lottery-name").textContent = name;
  document.querySelector("#lottery-ball-number").textContent = drawnClub.number;
  document.querySelector("#lottery-category").textContent = categoryName(
    drawnClub.category,
  );
  document.querySelector("#lottery-day").textContent =
    clubMeetingDays(drawnClub);
  const profile = document.querySelector("#lottery-profile");
  profile.href = "#club/" + drawnClub.id;
  profile.dataset.open = drawnClub.id;
}

function spinLottery() {
  if (drawing) return;
  if (!drawPile.length) drawPile = [...schoolDirectory];
  const index = Math.floor(Math.random() * drawPile.length);
  const [winner] = drawPile.splice(index, 1);
  const numbers = [
    winner.number,
    ...sampleBallNumbers.filter((n) => n !== winner.number),
  ].slice(0, sampleBallNumbers.length);
  latestBallNumbers = numbers;
  drawing = true;
  renderLottery();
  lotteryStatus.textContent = label("drawing");
  machine.classList.add("is-spinning");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const usingScene = lotteryScene?.available;
  const duration = reduced ? 0 : usingScene ? 1650 : 860;
  // Keep the fallback's exterior numbers in step with the chosen ball.
  fallbackDrum.querySelectorAll("[data-ball]").forEach((ball, i) => {
    ball.textContent = numbers[i];
  });
  lotteryScene?.spin(numbers, duration);
  window.setTimeout(() => {
    drawnClub = winner;
    drawing = false;
    machine.classList.remove("is-spinning");
    if (lotteryScene?.available && sceneMount.hidden) {
      showLotteryScene(true);
      if (!usingScene) lotteryScene.spin(numbers, 0);
    }
    renderLottery();
    lotteryStatus.textContent =
      tr("You drew ", "抽到的社团：") + clubName(drawnClub);
  }, duration);
}

function initializeFacets() {
  facetNav.hidden = false;
  mapPage.addEventListener("click", handleMapClick);
  spinButton.addEventListener("click", spinLottery);
  renderMap();
  renderLottery();
}

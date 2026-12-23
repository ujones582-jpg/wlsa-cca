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

// Coordinates correspond to the supplied 3043 × 1408 campus plan.
// Unlabelled court or room areas are explicitly approximate.
const venueDefinitions = [
  {
    id: "football-303",
    icon: "football",
    name: "303 Campus Football Field",
    x: 392,
    y: 846,
    note: [
      "Football field inside the 303 running track.",
      "303 校区跑道内的足球场。",
    ],
  },
  {
    id: "track-303",
    icon: "track",
    name: "303 Campus Field Track",
    x: 617,
    y: 850,
    note: [
      "Running track around the football field.",
      "足球场周围的田径跑道。",
    ],
  },
  {
    id: "pickleball-303",
    icon: "pickleball",
    name: "303 Campus Pickleball Court",
    x: 123,
    y: 899,
    note: [
      "Building 12, Floor 2, labelled Pickleball Court.",
      "12 号楼二楼，地图标有匹克球场。",
    ],
  },
  {
    id: "basketball-303",
    icon: "basketball",
    name: "303 Campus Basketball Court",
    x: 609,
    y: 455,
    note: ["Basketball courts beside Building 9.", "9 号楼旁的篮球场。"],
  },
  {
    id: "tennis-303",
    icon: "tennis",
    name: "303 Campus Tennis Court",
    x: 454,
    y: 240,
    approximate: true,
    note: [
      "Approximate outdoor court area on the 303 campus. The map does not identify the tennis court individually.",
      "303 校区室外球场的大致位置，地图未单独标明网球场。",
    ],
  },
  {
    id: "sports-hall",
    icon: "sports-hall",
    name: "Sports Hall",
    x: 1602,
    y: 518,
    note: ["Building 1, labelled Sports Hall.", "1 号楼，地图标有体育馆。"],
  },
  {
    id: "ensemble",
    icon: "music",
    name: "Ensemble Practice Room",
    x: 1430,
    y: 716,
    approximate: true,
    note: [
      "Building 1 practice and music classroom area. The map does not specify an individual ensemble room.",
      "1 号楼琴房及音乐教室区域，地图未标明具体合奏排练室。",
    ],
  },
  {
    id: "purrpost",
    icon: "cat",
    name: "299 Campus Cat House",
    x: 1917,
    y: 485,
    note: [
      "WLSA PurrPost is labelled next to Building 4.",
      "4 号楼旁，地图标有 WLSA PurrPost（豆花喵驿栈）。",
    ],
  },
  {
    id: "football-299",
    icon: "football",
    name: "299 Campus Football Field",
    x: 2415,
    y: 1006,
    note: ["Football field on the 299 campus.", "299 校区足球场。"],
  },
];
const venuesByName = new Map(
  venueDefinitions.map((venue) => [
    venue.name,
    {
      ...venue,
      entries: [],
    },
  ]),
);
for (const floors of campusLocations.values()) {
  for (const { club, meeting, location } of [...floors.values()].flat()) {
    venuesByName.get(location.name)?.entries.push({ club, meeting, location });
  }
}
const mapVenues = new Map(
  [...venuesByName.values()]
    .filter((venue) => venue.entries.length)
    .map((venue) => [venue.id, venue]),
);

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
const mapBuildingShortcuts = mapPage.querySelector(".map-shortcuts");
const mapVenuePins = document.querySelector("#map-venue-pins");
const mapVenueShortcuts = document.querySelector("#map-venue-shortcuts");
const mapVenueCaption = document.querySelector("#map-venue-caption");
const mapLayerButtons = mapPage.querySelectorAll(".map-layer-controls button");
let buildingNumber = "";
let floorNumber = "";
let venueId = "";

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

function mapHref(building = "", floor = "", venue = "") {
  const query = new URLSearchParams();
  if (building) query.set("building", building);
  if (floor) query.set("floor", floor);
  if (venue) query.set("venue", venue);
  return "#maps" + (query.toString() ? "?" + query : "");
}

function mapLocationHref(location) {
  const venue = venuesByName.get(location.name);
  return venue
    ? mapHref("venues", "", venue.id)
    : mapHref(location.building || "venues", location.floor || "venue");
}

function syncMapFromUrl() {
  mapPage.querySelector(".campus-plan img").loading = "eager";
  const params = new URLSearchParams(location.hash.split("?")[1]);
  const building = params.get("building");
  const floor = params.get("floor");
  buildingNumber = campusLocations.has(building) ? building : "";
  floorNumber = campusLocations.get(buildingNumber)?.has(floor) ? floor : "";
  const venue = params.get("venue");
  venueId = buildingNumber === "venues" && mapVenues.has(venue) ? venue : "";
  renderMap();
}

function venueIcon(venue) {
  const icon = element("span", undefined, "map-venue-icon");
  icon.setAttribute("aria-hidden", "true");
  icon.style.setProperty(
    "--venue-icon",
    'url("assets/venue-icons/' + venue.icon + '.svg")',
  );
  return icon;
}

function initializeVenueMarkers() {
  for (const venue of mapVenues.values()) {
    const pin = element("button", undefined, "map-venue-pin");
    pin.append(venueIcon(venue));
    pin.type = "button";
    pin.dataset.venue = venue.id;
    pin.style.left = (venue.x / 3043) * 100 + "%";
    pin.style.top = (venue.y / 1408) * 100 + "%";
    pin.classList.toggle("map-venue-approximate", Boolean(venue.approximate));
    pin.setAttribute("aria-controls", "map-detail");
    const shortcut = element("button");
    shortcut.type = "button";
    shortcut.dataset.venue = venue.id;
    shortcut.setAttribute("aria-controls", "map-detail");
    mapVenuePins.append(pin);
    mapVenueShortcuts.append(shortcut);
  }
}

function renderMap() {
  const venueMode = buildingNumber === "venues";
  const selectedVenue = mapVenues.get(venueId);
  mapBuildingShortcuts.hidden = venueMode;
  mapVenuePins.hidden = !venueMode;
  mapVenueShortcuts.hidden = !venueMode;
  mapVenueCaption.hidden = !venueMode;
  mapVenueCaption.textContent = selectedVenue
    ? locationName(selectedVenue.entries[0].location) +
      (selectedVenue.approximate
        ? tr(" (approximate location)", "（大致位置）")
        : "")
    : tr(
        "Select an activity icon to see its venue and clubs.",
        "选择活动图标，查看场地和社团。",
      );
  for (const button of mapLayerButtons) {
    button.setAttribute(
      "aria-pressed",
      String((button.dataset.mapLayer === "venues") === venueMode),
    );
  }
  for (const venue of mapVenues.values()) {
    const pin = mapVenuePins.querySelector('[data-venue="' + venue.id + '"]');
    const shortcut = mapVenueShortcuts.querySelector(
      '[data-venue="' + venue.id + '"]',
    );
    const name = locationName(venue.entries[0].location);
    const selected = String(venue.id === venueId);
    pin.setAttribute("aria-pressed", selected);
    pin.setAttribute(
      "aria-label",
      name + (venue.approximate ? tr(" (approximate)", "（大致位置）") : ""),
    );
    pin.title = pin.getAttribute("aria-label");
    shortcut.setAttribute("aria-pressed", selected);
    const key = element("span", undefined, "map-venue-key");
    key.append(venueIcon(venue));
    shortcut.replaceChildren(
      key,
      element(
        "strong",
        name.replace(" Campus ", " ") +
          (venue.approximate ? tr(" (approx.)", "（大致）") : ""),
      ),
    );
  }
  for (const marker of mapMarkers) {
    const number = marker.dataset.building;
    const entries = [...campusLocations.get(number).values()].flat();
    const count = new Set(entries.map(({ club }) => club.id)).size;
    const countLabel = tr(
      count + (count === 1 ? " club" : " clubs"),
      count + " 个社团",
    );
    marker.setAttribute("aria-expanded", String(number === buildingNumber));
    if (marker.classList.contains("map-pin")) {
      marker.hidden = venueMode;
      marker.setAttribute(
        "aria-label",
        buildingName(number) + ", " + countLabel,
      );
      const badge = element("span", undefined, "map-pin-count");
      badge.append(
        element("b", String(count)),
        element("span", tr(count === 1 ? "club" : "clubs", "个社团")),
      );
      marker.replaceChildren(element("strong", number), badge);
    } else {
      marker.replaceChildren(
        element("strong", buildingName(number)),
        element("span", countLabel),
      );
    }
  }

  const title = element(
    "h2",
    selectedVenue
      ? locationName(selectedVenue.entries[0].location)
      : buildingNumber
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
  if (selectedVenue) {
    mapDetail.append(element("p", tr(...selectedVenue.note), "map-venue-note"));
    const all = element(
      "button",
      tr("Show all activity venues", "查看全部活动场地"),
      "map-venue-all",
    );
    all.type = "button";
    all.dataset.mapLayer = "venues";
    mapDetail.append(all);
  }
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

  const entries = (
    venueMode
      ? selectedVenue
        ? [...selectedVenue.entries]
        : [...mapVenues.values()].flatMap((venue) => venue.entries)
      : [...floors.get(selectedFloor)]
  ).sort(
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
    const venue = venuesByName.get(location.name);
    if (venueMode && !selectedVenue && venue) {
      const locate = element(
        "button",
        locationName(location),
        "map-venue-locate",
      );
      locate.type = "button";
      locate.dataset.venue = venue.id;
      item.append(locate, detail);
    } else {
      item.append(element("span", locationName(location)), detail);
    }
    list.append(item);
  }
  rooms.append(list);
}

function handleMapClick(event) {
  const layer = event.target.closest("[data-map-layer]");
  const venue = event.target.closest("[data-venue]");
  const building = event.target.closest("[data-building]");
  const floor = event.target.closest("[data-floor]");
  if (layer) {
    buildingNumber = layer.dataset.mapLayer === "venues" ? "venues" : "";
    floorNumber = venueId = "";
    history.replaceState(null, "", mapHref(buildingNumber));
    renderMap();
    if (!layer.isConnected) mapLayerButtons[1].focus();
  } else if (venue) {
    buildingNumber = "venues";
    floorNumber = "";
    venueId = venue.dataset.venue;
    history.replaceState(null, "", mapHref(buildingNumber, "", venueId));
    renderMap();
    mapVenuePins.querySelector('[data-venue="' + venueId + '"]').focus();
  } else if (building) {
    const number = building.dataset.building;
    buildingNumber = buildingNumber === number ? "" : number;
    floorNumber = "";
    venueId = "";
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
  initializeVenueMarkers();
  spinButton.addEventListener("click", spinLottery);
  renderMap();
  renderLottery();
}

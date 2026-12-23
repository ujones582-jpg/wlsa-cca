const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { runInNewContext } = require("node:vm");

const catalog = readFileSync(
  path.join(__dirname, "../dist/catalog.js"),
  "utf8",
);
const { clubs, activeClubs } = runInNewContext(
  readFileSync(path.join(__dirname, "../dist/directory.js"), "utf8") +
    "\n" +
    catalog +
    "\n({ clubs, activeClubs: schoolDirectory })",
);

test("the final timetable contains every scheduled club and meeting", () => {
  assert.equal(activeClubs.length, 102);
  assert.equal(
    activeClubs.reduce((sum, club) => sum + club.meetings.length, 0),
    103,
  );
  for (const club of activeClubs) {
    for (const meeting of club.meetings) {
      assert(meeting.locations.length > 0, club.name);
      assert.match(meeting.time, /^(15:50–16:30|After 16:30)$/);
    }
  }
  const economics = activeClubs.find(
    (club) => club.name === "Economics Competition Club",
  );
  assert.equal(
    economics.meetings.map((meeting) => meeting.day).join(","),
    "Tuesday,Thursday",
  );
  assert(
    economics.meetings.every(
      (meeting) => meeting.locations[0].roomNumber === "9105",
    ),
  );
  const baseball = activeClubs.find(
    (club) => club.name === "WLSA Baseball Team",
  );
  assert(
    baseball.meetings[0].locations.some(
      (location) => location.name === "9405 (if rain)",
    ),
  );
  const jazz = activeClubs.find((club) => club.name === "Jazz Orchestra Band");
  assert.equal(jazz.meetings[0].time, "After 16:30");
  assert.equal(clubs.find((club) => club.id === "cca-31").meetings.length, 0);
});

test("each profile has a unique, linkable ID", () => {
  const ids = new Set();
  for (const club of clubs) {
    assert.match(club.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert(!ids.has(club.id), "Duplicate profile ID: " + club.id);
    ids.add(club.id);
  }
});

for (const club of clubs) {
  test(club.id + " has the required profile fields", () => {
    for (const field of ["name", "chineseName", "category"]) {
      assert.equal(typeof club[field], "string", field);
      assert(club[field].trim(), field);
    }
    if (club.number) {
      assert(club.day);
      assert.equal(Boolean(club.description), Boolean(club.chineseDescription));
    } else if (club.source) {
      assert(club.chineseDescription.trim());
      assert.equal(new URL(club.source).protocol, "https:");
      assert.match(club.checked, /^\d{4}-\d{2}-\d{2}$/);
      assert.equal(
        new Date(club.checked).toISOString().slice(0, 10),
        club.checked,
      );
      assert.equal(typeof club.question, "string");
      assert(club.question.trim());
    } else {
      assert(Array.isArray(club.activities) && club.activities.length > 0);
      assert(
        club.activities.every(
          (activity) => typeof activity === "string" && activity.trim(),
        ),
      );
      assert.equal(typeof club.goodFor, "string");
      assert(club.goodFor.trim());
      assert(club.chineseDescription.trim());
      assert(club.chineseGoodFor.trim());
      assert.equal(club.chineseActivities.length, club.activities.length);
      assert(club.chineseActivities.every((activity) => activity.trim()));
    }
  });
}

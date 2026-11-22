// Example content only. Replace these entries with verified WLSA club information.
const clubs = [
  {
    id: "science-explorers",
    name: "Science Explorers",
    category: "STEM",
    description:
      "Try small experiments, ask big questions, and learn by doing.",
    activities: [
      "Plan a hands-on experiment",
      "Share a discovery with the group",
      "Explore a question together",
    ],
    goodFor: "Curious students who enjoy testing ideas.",
    symbol: "✦",
    color: "#254d83",
  },
  {
    id: "creative-studio",
    name: "Creative Studio",
    category: "Arts",
    description: "A space to draw, design, photograph, and share new ideas.",
    activities: [
      "Try a new creative prompt",
      "Make a small personal project",
      "Give friendly feedback",
    ],
    goodFor: "Anyone who wants time to make something.",
    symbol: "◌",
    color: "#916e71",
  },
  {
    id: "community-action",
    name: "Community Action",
    category: "Service",
    description:
      "Work together on thoughtful projects for the people around you.",
    activities: [
      "Notice a local need",
      "Plan a practical response",
      "Reflect on the impact",
    ],
    goodFor: "Students who like turning care into action.",
    symbol: "✳",
    color: "#4d7b79",
  },
  {
    id: "debate-dialogue",
    name: "Debate & Dialogue",
    category: "Ideas",
    description:
      "Practice listening, speaking, and seeing questions from many sides.",
    activities: [
      "Discuss a current question",
      "Practice a short argument",
      "Listen and respond thoughtfully",
    ],
    goodFor: "Thoughtful speakers and listeners at any level.",
    symbol: "“",
    color: "#777194",
  },
  {
    id: "coding-circle",
    name: "Coding Circle",
    category: "STEM",
    description: "Build playful projects and solve problems with code.",
    activities: [
      "Start a tiny web project",
      "Solve a puzzle together",
      "Show what you built",
    ],
    goodFor: "Beginners and experienced coders alike.",
    symbol: "〈〉",
    color: "#567c91",
  },
  {
    id: "music-collective",
    name: "Music Collective",
    category: "Arts",
    description:
      "Make music with others, whether you perform or just want to begin.",
    activities: [
      "Play or listen together",
      "Try a group arrangement",
      "Share musical influences",
    ],
    goodFor: "Students who enjoy music in any form.",
    symbol: "♫",
    color: "#9b7e59",
  },
];

const cards = document.querySelector("#cards");
const search = document.querySelector("#search");
const count = document.querySelector("#count");
const empty = document.querySelector("#empty");
const dialog = document.querySelector("#club-dialog");
const dialogContent = document.querySelector("#dialog-content");
const savedCount = document.querySelector("#saved-count");
const storageKey = "wlsa-cca-saved-clubs";
let selected = "All";
let saved = new Set();

try {
  const stored = JSON.parse(localStorage.getItem(storageKey) || "[]");
  if (Array.isArray(stored))
    saved = new Set(
      stored.filter((id) => clubs.some((club) => club.id === id)),
    );
} catch {
  /* Browsing still works when local storage is unavailable. */
}

function saveClub(id) {
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  try {
    localStorage.setItem(storageKey, JSON.stringify([...saved]));
  } catch {
    /* Optional shortlist. */
  }
  render();
  const dialogSave = dialog.querySelector("[data-dialog-save]");
  if (dialogSave) {
    dialogSave.textContent = saved.has(id)
      ? "Remove from saved"
      : "Save this idea";
    dialogSave.setAttribute("aria-pressed", String(saved.has(id)));
  }
}

function render() {
  const query = search.value.trim().toLocaleLowerCase();
  const visible = clubs.filter(
    (club) =>
      (selected === "All" ||
        (selected === "Saved"
          ? saved.has(club.id)
          : club.category === selected)) &&
      `${club.name} ${club.category} ${club.description}`
        .toLocaleLowerCase()
        .includes(query),
  );
  cards.innerHTML = visible
    .map(
      (club) => `
    <article class="card">
      <div class="card-art" style="background:${club.color}" aria-hidden="true"><span>${club.symbol}</span></div>
      <div class="card-body"><div class="card-tag">${club.category} · Sample club</div>
        <h3>${club.name}</h3><p>${club.description}</p></div>
      <div class="card-footer"><button type="button" data-open="${club.id}">View profile</button>
        <button class="save-button" type="button" data-save="${club.id}" aria-pressed="${saved.has(club.id)}" aria-label="${saved.has(club.id) ? "Remove" : "Save"} ${club.name}">${saved.has(club.id) ? "♥ Saved" : "♡ Save"}</button></div>
    </article>`,
    )
    .join("");
  count.textContent = `${visible.length} sample ${visible.length === 1 ? "club" : "clubs"} shown`;
  savedCount.textContent = saved.size;
  empty.textContent =
    selected === "Saved" && saved.size === 0
      ? "No saved clubs yet. Save a sample club to make a shortlist."
      : "No sample clubs match. Try another search or interest.";
  empty.hidden = visible.length !== 0;
}

function openClub(id, updateUrl = true) {
  const club = clubs.find((item) => item.id === id);
  if (!club) return;
  dialogContent.innerHTML = `
    <div class="dialog-art" style="background:${club.color}" aria-hidden="true">${club.symbol}</div>
    <p class="card-tag">${club.category} · Example concept</p>
    <h2 id="dialog-title">${club.name}</h2>
    <p class="dialog-description">${club.description}</p>
    <div class="dialog-grid"><div><h3>What you might do</h3><ul>${club.activities.map((activity) => `<li>${activity}</li>`).join("")}</ul></div>
    <div><h3>Could be great for</h3><p>${club.goodFor}</p></div></div>
    <p class="dialog-disclaimer">This profile is illustrative. Meeting times, contacts, and availability have not been confirmed.</p>
    <div class="dialog-actions">
      <button class="dialog-save" type="button" data-dialog-save="${club.id}" aria-pressed="${saved.has(club.id)}">${saved.has(club.id) ? "Remove from saved" : "Save this idea"}</button>
      <button class="dialog-copy" type="button" data-copy="${club.id}">Copy profile link</button>
    </div>
    <p class="copy-status" role="status" aria-live="polite"></p>`;
  dialog.dataset.clubId = id;
  if (!dialog.open) dialog.showModal();
  if (updateUrl) history.pushState({ wlsaClub: id }, "", `#club/${id}`);
}

function syncProfileFromUrl() {
  const id = location.hash.startsWith("#club/") ? location.hash.slice(6) : null;
  if (clubs.some((club) => club.id === id)) {
    if (!dialog.open || dialog.dataset.clubId !== id) openClub(id, false);
  } else if (dialog.open) {
    dialog.dataset.closedFromHistory = "true";
    dialog.close();
  }
}

search.addEventListener("input", render);
document.querySelectorAll("[data-filter]").forEach((button) =>
  button.addEventListener("click", () => {
    selected = button.dataset.filter;
    document.querySelectorAll("[data-filter]").forEach((item) => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    render();
  }),
);
cards.addEventListener("click", (event) => {
  const open = event.target.closest("[data-open]");
  const save = event.target.closest("[data-save]");
  if (open) openClub(open.dataset.open);
  if (save) saveClub(save.dataset.save);
});
dialog.addEventListener("click", async (event) => {
  const save = event.target.closest("[data-dialog-save]");
  if (save) saveClub(save.dataset.dialogSave);
  const copy = event.target.closest("[data-copy]");
  if (copy) {
    const link = new URL(location.href);
    link.hash = `club/${copy.dataset.copy}`;
    const status = dialog.querySelector(".copy-status");
    try {
      await navigator.clipboard.writeText(link.href);
      status.textContent = "Link copied. This is a sample profile.";
    } catch {
      status.textContent = "Copy the link from your browser's address bar.";
    }
  }
  if (event.target === dialog || event.target.closest(".dialog-close"))
    dialog.close();
});
dialog.addEventListener("close", () => {
  if (dialog.dataset.closedFromHistory === "true") {
    delete dialog.dataset.closedFromHistory;
    return;
  }
  if (!location.hash.startsWith("#club/")) return;
  if (history.state?.wlsaClub === dialog.dataset.clubId) history.back();
  else history.replaceState(null, "", "#explore");
});
window.addEventListener("popstate", syncProfileFromUrl);
window.addEventListener("hashchange", syncProfileFromUrl);
document.querySelectorAll(".mobile-nav a").forEach((link) =>
  link.addEventListener("click", () => {
    document.querySelector(".mobile-nav").open = false;
  }),
);
render();
syncProfileFromUrl();

const draftForm = document.querySelector("#draft-form");
const draftPreview = document.querySelector("#draft-preview");
const draftCopyStatus = document.querySelector("#draft-copy-status");
const draftList = document.querySelector("#draft-list");
const draftStatus = document.querySelector("#draft-status-text");
const undoRemove = document.querySelector("#undo-remove");
const draftStorageKey = "wlsa-cca-local-drafts";
const draftCategories = ["Arts", "STEM", "Service", "Ideas", "Sports", "Other"];
let draftText = "";
let previewDraft = null;
let editingId = null;
let removedDraft = null;
let localDrafts = [];

try {
  const stored = JSON.parse(localStorage.getItem(draftStorageKey) || "[]");
  if (Array.isArray(stored))
    localDrafts = stored
      .filter(
        (item) =>
          item &&
          typeof item.id === "string" &&
          typeof item.name === "string" &&
          item.name.length <= 60 &&
          draftCategories.includes(item.category) &&
          typeof item.description === "string" &&
          item.description.length <= 240,
      )
      .slice(0, 50);
} catch {
  /* The form still works when browser storage is unavailable. */
}

function persistDrafts(next) {
  try {
    localStorage.setItem(draftStorageKey, JSON.stringify(next));
    localDrafts = next;
    return true;
  } catch {
    draftStatus.textContent =
      "Could not save in this browser. Copy the draft text instead.";
    return false;
  }
}

function renderDrafts() {
  draftList.replaceChildren();
  document.querySelector("#draft-count").textContent = localDrafts.length;
  if (!localDrafts.length) {
    const empty = document.createElement("p");
    empty.className = "draft-list-empty";
    empty.textContent = "No drafts saved yet. Make a preview above to begin.";
    draftList.append(empty);
    return;
  }
  localDrafts.forEach((draft) => {
    const card = document.createElement("article");
    card.className = "saved-draft-card";
    const category = document.createElement("span");
    category.className = "card-tag";
    category.textContent = `${draft.category} · Local draft`;
    const name = document.createElement("h4");
    name.textContent = draft.name;
    const description = document.createElement("p");
    description.textContent = draft.description;
    const actions = document.createElement("div");
    actions.className = "saved-draft-actions";
    for (const [action, label] of [
      ["edit", "Edit"],
      ["remove", "Remove"],
    ]) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.draftAction = action;
      button.dataset.draftId = draft.id;
      button.textContent = label;
      actions.append(button);
    }
    card.append(category, name, description, actions);
    draftList.append(card);
  });
}

function resetDraftForm() {
  draftForm.reset();
  editingId = null;
  previewDraft = null;
  draftText = "";
  draftPreview.hidden = true;
  document.querySelector("#preview-draft").textContent = "Preview draft";
  document.querySelector("#cancel-draft-edit").hidden = true;
}

draftForm.addEventListener("input", () => {
  draftPreview.hidden = true;
  draftCopyStatus.textContent = "";
  previewDraft = null;
});

draftForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const values = new FormData(draftForm);
  const name = String(values.get("name") || "").trim();
  const category = String(values.get("category") || "").trim();
  const description = String(values.get("description") || "").trim();
  if (!name || !draftCategories.includes(category) || !description) return;

  previewDraft = {
    id: editingId || crypto.randomUUID(),
    name,
    category,
    description,
  };
  document.querySelector("#draft-preview-name").textContent = name;
  document.querySelector("#draft-preview-category").textContent = category;
  document.querySelector("#draft-preview-description").textContent =
    description;
  draftText = `Club name: ${name}\nInterest area: ${category}\nWhat members do: ${description}\n\nBrowser draft — not submitted to WLSA.`;
  draftCopyStatus.textContent = "";
  draftPreview.hidden = false;
  draftPreview.scrollIntoView({ block: "nearest" });
});

document.querySelector("#save-draft").addEventListener("click", () => {
  if (!previewDraft) return;
  const next = editingId
    ? localDrafts.map((item) => (item.id === editingId ? previewDraft : item))
    : [previewDraft, ...localDrafts].slice(0, 50);
  if (!persistDrafts(next)) return;
  removedDraft = null;
  undoRemove.hidden = true;
  draftStatus.textContent = "Draft saved in this browser.";
  renderDrafts();
  resetDraftForm();
  document.querySelector(".saved-drafts").scrollIntoView({ block: "nearest" });
});

document
  .querySelector("#cancel-draft-edit")
  .addEventListener("click", resetDraftForm);

draftList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-draft-action]");
  if (!button) return;
  const index = localDrafts.findIndex(
    (item) => item.id === button.dataset.draftId,
  );
  if (index < 0) return;
  const draft = localDrafts[index];
  if (button.dataset.draftAction === "edit") {
    editingId = draft.id;
    draftForm.elements.namedItem("name").value = draft.name;
    draftForm.elements.namedItem("category").value = draft.category;
    draftForm.elements.namedItem("description").value = draft.description;
    draftPreview.hidden = true;
    document.querySelector("#preview-draft").textContent = "Preview changes";
    document.querySelector("#cancel-draft-edit").hidden = false;
    draftStatus.textContent = `Editing ${draft.name}. Preview and save your changes.`;
    draftForm.scrollIntoView({ block: "center" });
    draftForm.elements.name.focus();
  } else if (button.dataset.draftAction === "remove") {
    if (!persistDrafts(localDrafts.filter((item) => item.id !== draft.id)))
      return;
    removedDraft = { draft, index };
    if (editingId === draft.id) resetDraftForm();
    renderDrafts();
    draftStatus.textContent = `${draft.name} removed from this browser.`;
    undoRemove.hidden = false;
  }
});

undoRemove.addEventListener("click", () => {
  if (!removedDraft) return;
  const next = [...localDrafts];
  next.splice(removedDraft.index, 0, removedDraft.draft);
  if (!persistDrafts(next)) return;
  removedDraft = null;
  undoRemove.hidden = true;
  draftStatus.textContent = "Draft restored.";
  renderDrafts();
});

document.querySelector("#copy-draft").addEventListener("click", async () => {
  if (!draftText) return;
  try {
    await navigator.clipboard.writeText(draftText);
    draftCopyStatus.textContent = "Draft copied.";
  } catch {
    draftCopyStatus.textContent = "Copy unavailable; select the preview text.";
  }
});
renderDrafts();

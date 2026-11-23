const draftForm = document.querySelector("#draft-form");
const draftPreview = document.querySelector("#draft-preview");
const draftCopyStatus = document.querySelector("#draft-copy-status");
const draftList = document.querySelector("#draft-list");
const draftStatus = document.querySelector("#draft-status-text");
const undoRemove = document.querySelector("#undo-remove");
const draftStorageKey = "wlsa-cca-local-drafts";
const draftCategories = Array.from(
  draftForm.elements.category.options,
  (option) => option.value,
).filter(Boolean);
const saveDraftButton = document.querySelector("#save-draft");
let draftText = "";
let previewDraft = null;
let editingId = null;
let removedDraft = null;
let localDrafts = [];

const draftLimit = 50;
let editingOriginal = null;
function validFields(value) {
  return (
    !!value &&
    typeof value.name === "string" &&
    value.name.trim() &&
    value.name.length <= 60 &&
    draftCategories.includes(value.category) &&
    typeof value.description === "string" &&
    value.description.trim() &&
    value.description.length <= 240
  );
}
function readDrafts() {
  const items = JSON.parse(localStorage.getItem(draftStorageKey) || "[]");
  if (
    !Array.isArray(items) ||
    !items.every((item) => validFields(item) && typeof item.id === "string")
  ) {
    throw new Error("Could not read the saved drafts.");
  }
  return items;
}
try {
  localDrafts = readDrafts();
} catch {
  draftStatus.textContent = "Saved drafts are unavailable in this browser.";
}
function sameContent(a, b) {
  return (
    a &&
    b &&
    a.name === b.name &&
    a.category === b.category &&
    a.description === b.description
  );
}

// Read the latest list inside the lock so an edit in a second tab is preserved.
async function changeDrafts(change, status = draftStatus) {
  const write = () => {
    const items = readDrafts();
    const next = change(items);
    if (next.length > draftLimit)
      throw new RangeError(
        "This browser has 50 drafts. Remove one before adding another.",
      );
    localStorage.setItem(draftStorageKey, JSON.stringify(next));
    localDrafts = next;
    renderDrafts();
  };
  try {
    if (navigator.locks) await navigator.locks.request(draftStorageKey, write);
    else write();
    return true;
  } catch (error) {
    status.textContent =
      error instanceof RangeError
        ? error.message
        : "This browser could not save the change. Check that browser storage is available.";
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
    category.textContent = draft.category;
    const name = document.createElement("h4");
    name.textContent = draft.name;
    const description = document.createElement("p");
    description.textContent = draft.description;
    const actions = document.createElement("div");
    actions.className = "saved-draft-actions";
    for (const [action, label] of [
      ["edit", "Edit"],
      ["download", "Download"],
      ["remove", "Remove"],
    ]) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.draftAction = action;
      button.dataset.draftId = draft.id;
      button.textContent = label;
      button.setAttribute("aria-label", label + " " + draft.name);
      actions.append(button);
    }
    card.append(category, name, description, actions);
    draftList.append(card);
  });
}

function resetDraftForm() {
  draftForm.reset();
  draftForm.elements.name.setCustomValidity("");
  draftForm.elements.description.setCustomValidity("");
  document.querySelector("#draft-title").textContent = "Draft a club listing";
  saveDraftButton.textContent = "Save in this browser";
  editingId = null;
  editingOriginal = null;
  previewDraft = null;
  draftText = "";
  draftPreview.hidden = true;
  document.querySelector("#preview-draft").textContent = "Preview listing";
  document.querySelector("#cancel-draft-edit").hidden = true;
}

draftForm.addEventListener("input", (event) => {
  event.target.setCustomValidity?.("");
  draftPreview.hidden = true;
  draftCopyStatus.textContent = "";
  const cancel = document.querySelector("#cancel-draft-edit");
  cancel.textContent = editingId ? "Cancel edit" : "Clear form";
  cancel.hidden = !(
    editingId ||
    draftForm.elements.name.value ||
    draftForm.elements.category.value ||
    draftForm.elements.description.value
  );
  previewDraft = null;
});

draftForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const values = new FormData(draftForm);
  const name = String(values.get("name") || "").trim();
  const category = String(values.get("category") || "").trim();
  const description = String(values.get("description") || "").trim();
  if (!name || !description) {
    const field = draftForm.elements.namedItem(!name ? "name" : "description");
    field.setCustomValidity(
      !name ? "Enter a club name." : "Describe what members would do.",
    );
    field.reportValidity();
    return;
  }

  saveDraftButton.textContent = editingId
    ? "Save changes"
    : "Save in this browser";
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
  document.querySelector("#draft-preview-name").focus();
});

saveDraftButton.addEventListener("click", async () => {
  if (!previewDraft || saveDraftButton.disabled) return;
  saveDraftButton.disabled = true;
  const item = previewDraft;
  const ok = await changeDrafts((items) => {
    if (!editingId) return [item, ...items];
    if (
      !sameContent(
        items.find((d) => d.id === editingId),
        editingOriginal,
      )
    ) {
      editingId = null;
      item.id = crypto.randomUUID();
      document.querySelector("#save-draft").textContent = "Save as a new draft";
      throw new RangeError(
        "Your saved draft changed in another tab. Save this version as a new draft to keep both.",
      );
    }
    return items.map((d) => (d.id === editingId ? item : d));
  }, draftCopyStatus);
  saveDraftButton.disabled = false;
  if (!ok) {
    saveDraftButton.focus();
    return;
  }
  removedDraft = null;
  undoRemove.hidden = true;
  draftStatus.textContent = "Draft saved in this browser.";
  resetDraftForm();
  focusDraftEdit(item.id);
});

document.querySelector("#cancel-draft-edit").addEventListener("click", () => {
  const id = editingId;
  resetDraftForm();
  if (id) focusDraftEdit(id);
  else draftForm.elements.name.focus();
  draftStatus.textContent = "";
});

function focusDraftEdit(id) {
  const control = [
    ...draftList.querySelectorAll('[data-draft-action="edit"]'),
  ].find((button) => button.dataset.draftId === id);
  (control || draftForm.elements.name).focus();
}

draftList.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-draft-action]");
  if (!button) return;
  const index = localDrafts.findIndex(
    (item) => item.id === button.dataset.draftId,
  );
  if (index < 0) return;
  const draft = localDrafts[index];
  if (button.dataset.draftAction === "edit") {
    resetDraftForm();
    editingId = draft.id;
    editingOriginal = { ...draft };
    document.querySelector("#draft-title").textContent = "Edit a club listing";
    draftForm.elements.namedItem("name").value = draft.name;
    draftForm.elements.namedItem("category").value = draft.category;
    draftForm.elements.namedItem("description").value = draft.description;
    draftPreview.hidden = true;
    document.querySelector("#preview-draft").textContent = "Preview changes";
    document.querySelector("#cancel-draft-edit").textContent = "Cancel edit";
    document.querySelector("#cancel-draft-edit").hidden = false;
    draftStatus.textContent = `Editing ${draft.name}. Preview and save your changes.`;
    draftForm.scrollIntoView({ block: "center" });
    draftForm.elements.name.focus();
  } else if (button.dataset.draftAction === "download") {
    downloadDraft(draft);
  } else if (button.dataset.draftAction === "remove") {
    let removed;
    if (
      !(await changeDrafts((items) => {
        const position = items.findIndex((item) => item.id === draft.id);
        if (position < 0)
          throw new RangeError(
            "This draft was already removed in another tab.",
          );
        removed = { draft: items[position], index: position };
        return items.filter((item) => item.id !== draft.id);
      }))
    )
      return;
    removedDraft = removed;
    if (editingId === draft.id) resetDraftForm();
    draftStatus.textContent = `${removed.draft.name} removed from this browser.`;
    undoRemove.hidden = false;
    undoRemove.focus();
  }
});

undoRemove.addEventListener("click", async () => {
  if (!removedDraft) return;
  const { draft, index } = removedDraft;
  if (
    !(await changeDrafts((items) => {
      if (!items.some((item) => item.id === draft.id))
        items.splice(index, 0, draft);
      return items;
    }))
  )
    return;
  removedDraft = null;
  undoRemove.hidden = true;
  draftStatus.textContent = "Draft restored.";
  focusDraftEdit(draft.id);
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

const importDialog = document.querySelector("#import-dialog");
const fileInput = document.querySelector("#draft-file");
const importStatus = document.querySelector("#import-status");
let imported = null;
function downloadDraft({ name, category, description }) {
  const file = {
    format: "wlsa-club-draft",
    version: 1,
    listing: { name, category, description },
  };
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(file, null, 2)], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  const slug = name
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  link.download = (slug || "club") + ".wlsa.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
document
  .querySelector("#open-draft-file")
  .addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", async () => {
  const file = fileInput.files[0];
  fileInput.value = "";
  if (!file) return;
  try {
    if (file.size > 16384) throw new Error();
    const data = JSON.parse(await file.text());
    if (
      data?.format !== "wlsa-club-draft" ||
      data.version !== 1 ||
      !validFields(data.listing)
    )
      throw new Error();
    const { name, category, description } = data.listing;
    imported = {
      id: crypto.randomUUID(),
      name: name.trim(),
      category,
      description: description.trim(),
    };
    document.querySelector("#import-title").textContent = imported.name;
    document.querySelector("#import-category").textContent = category;
    document.querySelector("#import-description").textContent =
      imported.description;
    importStatus.textContent = "";
    draftStatus.textContent = "";
    importDialog.returnValue = "";
    importDialog.showModal();
  } catch {
    imported = null;
    draftStatus.textContent =
      "Choose a draft downloaded from this site (.wlsa.json).";
  }
});
document
  .querySelector("#close-import")
  .addEventListener("click", () => importDialog.close());
document.querySelector("#import-save").addEventListener("click", async () => {
  if (!imported) return;
  const item = imported;
  if (
    !(await changeDrafts((items) => {
      if (items.some((d) => sameContent(d, item)))
        throw new RangeError("This draft is already saved in your browser.");
      return [item, ...items];
    }, importStatus))
  )
    return;
  importDialog.close(item.id);
  draftStatus.textContent = item.name + " saved. Choose Edit to make changes.";
});
importDialog.addEventListener("close", () => {
  imported = null;
  if (importDialog.returnValue) focusDraftEdit(importDialog.returnValue);
  else document.querySelector("#open-draft-file").focus();
});
window.addEventListener("storage", (event) => {
  if (event.key === draftStorageKey || event.key === null) {
    try {
      localDrafts = readDrafts();
      renderDrafts();
    } catch {
      draftStatus.textContent = "Could not read the updated drafts.";
    }
  }
});

// An example is a starting point. Preserve a student's unfinished form when they browse away.
function exampleDraftAction(club) {
  const { name, category, description } = draftForm.elements;
  const hasWork = Boolean(
    editingId || name.value || category.value || description.value,
  );
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = hasWork ? "Continue your draft" : "Adapt this idea";
  button.addEventListener("click", () => {
    if (!hasWork) {
      resetDraftForm();
      name.value = club.name;
      category.value = club.category;
      description.value = club.description;
      document.querySelector("#cancel-draft-edit").textContent = "Clear form";
      document.querySelector("#cancel-draft-edit").hidden = false;
      draftStatus.textContent = "";
    }
    history.replaceState(null, "", "#draft");
    button.closest("dialog").close("draft");
    name.focus();
    document.querySelector("#draft").scrollIntoView({ block: "start" });
  });
  return button;
}
draftForm.hidden = false;
document.querySelector(".saved-drafts").hidden = false;
document.querySelector("#draft-fallback").hidden = true;

const apiKeyInput = document.getElementById("apiKey");
const toggleKeyBtn = document.getElementById("toggleKey");
const modelSelect = document.getElementById("modelSelect");
const modelManual = document.getElementById("modelManual");
const modelStatus = document.getElementById("modelStatus");
const saveBtn = document.getElementById("saveBtn");
const saveStatus = document.getElementById("saveStatus");
const presetList = document.getElementById("presetList");
const addPresetBtn = document.getElementById("addPresetBtn");

const DEFAULT_PRESETS = [
  {
    label: "Professional",
    descriptor: "professional and polished. Use clear, confident business language. Avoid jargon, filler phrases, and overly casual expressions. Every sentence should be purposeful and well-structured. The result should read like something a competent senior professional would be proud to send.",
  },
  {
    label: "Friendly",
    descriptor: "warm, genuine, and conversational. Use natural language and contractions. The reader should feel like they are hearing from a trusted colleague or friend — not a company. Avoid corporate stiffness, but stay appropriate for a work context.",
  },
  {
    label: "Formal",
    descriptor: "formal, measured, and respectful. Use complete sentences and avoid contractions and colloquialisms entirely. The tone should reflect traditional professional correspondence, appropriate for senior stakeholders, official matters, or first contact with someone you do not know well.",
  },
  {
    label: "Concise",
    descriptor: "concise and direct. Strip all filler words, unnecessary pleasantries, and redundant phrases. Every sentence must carry information. Reduce the overall length by at least 30% while preserving every key point. Use short sentences and active voice. Get to the point immediately.",
  },
  {
    label: "Persuasive",
    descriptor: "persuasive and action-oriented. Lead with the benefit to the reader. Build a clear, logical case for the desired outcome. Create appropriate urgency without using pressure tactics. End with a single, specific call to action. The reader should feel naturally compelled to respond or act.",
  },
  {
    label: "Empathetic",
    descriptor: "empathetic and emotionally aware. Acknowledge the reader's perspective, feelings, or situation before making requests or delivering information. Use inclusive, supportive language. Avoid blunt or transactional phrasing. The reader should feel genuinely heard and respected.",
  },
];

let modelsLoaded = false;

// ── Init ──────────────────────────────────────────────────────────────────────

chrome.storage.local.get(["apiKey", "model", "tonePresets"], ({ apiKey, model, tonePresets }) => {
  if (apiKey) {
    apiKeyInput.value = apiKey;
    fetchModels(apiKey, model);
  }

  if (model && !apiKey) {
    modelManual.value = model;
  }

  const presets = (tonePresets && tonePresets.length) ? tonePresets : DEFAULT_PRESETS;
  renderPresets(presets);
});

// ── Show/Hide API key ──────────────────────────────────────────────────────────

toggleKeyBtn.addEventListener("click", () => {
  const isPassword = apiKeyInput.type === "password";
  apiKeyInput.type = isPassword ? "text" : "password";
  toggleKeyBtn.textContent = isPassword ? "Hide" : "Show";
});

// ── Fetch models dynamically ───────────────────────────────────────────────────

async function fetchModels(apiKey, currentModel) {
  setModelStatus("Loading models…", "loading");

  const response = await chrome.runtime.sendMessage({
    type: "FETCH_MODELS",
    apiKey,
  });

  if (!response.success) {
    setModelStatus("Could not load models — enter manually below.", "error");
    showManualInput(currentModel);
    return;
  }

  const models = response.data;

  if (!models.length) {
    setModelStatus("No models returned — enter manually below.", "error");
    showManualInput(currentModel);
    return;
  }

  modelSelect.innerHTML = "";
  models.forEach(({ id, name }) => {
    const opt = document.createElement("option");
    opt.value = id;
    opt.textContent = name !== id ? `${name} (${id})` : id;
    modelSelect.appendChild(opt);
  });

  if (currentModel) {
    modelSelect.value = currentModel;
    if (!modelSelect.value) {
      const opt = document.createElement("option");
      opt.value = currentModel;
      opt.textContent = currentModel;
      modelSelect.insertBefore(opt, modelSelect.firstChild);
      modelSelect.value = currentModel;
    }
  }

  modelSelect.classList.remove("hidden");
  modelManual.classList.add("hidden");
  setModelStatus(`${models.length} models loaded.`, "");
  modelsLoaded = true;
}

function showManualInput(currentModel) {
  modelManual.classList.remove("hidden");
  modelSelect.classList.add("hidden");
  if (currentModel) modelManual.value = currentModel;
}

function setModelStatus(msg, type) {
  modelStatus.textContent = msg;
  modelStatus.className = `model-status ${type}`;
}

apiKeyInput.addEventListener("blur", () => {
  const key = apiKeyInput.value.trim();
  if (key && !modelsLoaded) {
    fetchModels(key, modelManual.value || null);
  }
});

// ── Tone Presets ──────────────────────────────────────────────────────────────

function renderPresets(presets) {
  presetList.innerHTML = "";
  presets.forEach((preset) => {
    presetList.appendChild(createPresetRow(preset, false));
  });
}

function createPresetRow(preset, startExpanded) {
  const row = document.createElement("div");
  row.className = "preset-row";

  // ── Collapsed summary card ──
  const summary = document.createElement("div");
  summary.className = "preset-summary";
  if (startExpanded) summary.classList.add("hidden");

  const summaryLabel = document.createElement("span");
  summaryLabel.className = "preset-summary-label";
  summaryLabel.textContent = preset.label || "Unnamed";

  const summaryDesc = document.createElement("span");
  summaryDesc.className = "preset-summary-desc";
  summaryDesc.textContent = preset.descriptor || "";

  const summaryActions = document.createElement("div");
  summaryActions.className = "preset-summary-actions";

  const editBtn = document.createElement("button");
  editBtn.className = "edit-preset-btn";
  editBtn.textContent = "Edit";

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "delete-preset-btn";
  deleteBtn.title = "Delete tone";
  deleteBtn.textContent = "✕";

  summaryActions.append(editBtn, deleteBtn);
  summary.append(summaryLabel, summaryDesc, summaryActions);

  // ── Expanded editor ──
  const editor = document.createElement("div");
  editor.className = "preset-editor";
  if (!startExpanded) editor.classList.add("hidden");

  const labelInput = document.createElement("input");
  labelInput.type = "text";
  labelInput.className = "preset-label";
  labelInput.placeholder = "Label (e.g. Friendly)";
  labelInput.value = preset.label || "";

  const descTextarea = document.createElement("textarea");
  descTextarea.className = "preset-descriptor";
  descTextarea.rows = 6;
  descTextarea.placeholder = "Describe how the AI should rewrite the email…\ne.g. warm, conversational, use contractions, avoid corporate language.";
  descTextarea.value = preset.descriptor || "";

  const editorActions = document.createElement("div");
  editorActions.className = "preset-editor-actions";

  const doneBtn = document.createElement("button");
  doneBtn.className = "done-preset-btn";
  doneBtn.textContent = "Done";

  const editorDeleteBtn = document.createElement("button");
  editorDeleteBtn.className = "delete-preset-btn-ghost";
  editorDeleteBtn.textContent = "Delete tone";

  editorActions.append(editorDeleteBtn, doneBtn);
  editor.append(labelInput, descTextarea, editorActions);

  row.append(summary, editor);

  // ── Events ──
  editBtn.addEventListener("click", () => {
    summary.classList.add("hidden");
    editor.classList.remove("hidden");
    labelInput.focus();
  });

  doneBtn.addEventListener("click", () => {
    summaryLabel.textContent = labelInput.value.trim() || "Unnamed";
    summaryDesc.textContent = descTextarea.value.trim();
    editor.classList.add("hidden");
    summary.classList.remove("hidden");
  });

  const removeSelf = () => row.remove();
  deleteBtn.addEventListener("click", removeSelf);
  editorDeleteBtn.addEventListener("click", removeSelf);

  return row;
}

function getPresetsFromDOM() {
  return Array.from(presetList.querySelectorAll(".preset-row")).map((row) => ({
    label: row.querySelector(".preset-label").value.trim(),
    descriptor: row.querySelector(".preset-descriptor").value.trim(),
  })).filter((p) => p.label && p.descriptor);
}

addPresetBtn.addEventListener("click", () => {
  const row = createPresetRow({ label: "", descriptor: "" }, true);
  presetList.appendChild(row);
  row.querySelector(".preset-label").focus();
});

// ── Save ──────────────────────────────────────────────────────────────────────

saveBtn.addEventListener("click", () => {
  const apiKey = apiKeyInput.value.trim();
  const model = modelsLoaded
    ? modelSelect.value
    : modelManual.value.trim();

  if (!apiKey) {
    showSaveStatus("Please enter your API key.", "error");
    return;
  }

  if (!model) {
    showSaveStatus("Please enter or select a model.", "error");
    return;
  }

  const tonePresets = getPresetsFromDOM();
  if (!tonePresets.length) {
    showSaveStatus("Add at least one tone preset.", "error");
    return;
  }

  chrome.storage.local.set({ apiKey, model, tonePresets }, () => {
    showSaveStatus("Saved!");
    setTimeout(() => window.close(), 800);
  });
});

function showSaveStatus(msg, type) {
  saveStatus.textContent = msg;
  saveStatus.className = `save-status ${type}`;
}

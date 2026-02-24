const draftInput = document.getElementById("draftInput");
const enhanceBtn = document.getElementById("enhanceBtn");
const clearBtn = document.getElementById("clearBtn");
const status = document.getElementById("status");
const outputSection = document.getElementById("outputSection");
const outputText = document.getElementById("outputText");
const copyBtn = document.getElementById("copyBtn");
const noKeyAlert = document.getElementById("noKeyAlert");
const toneGroup = document.getElementById("toneGroup");
const settingsBtn = document.getElementById("settingsBtn");
const goToSettings = document.getElementById("goToSettings");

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

let selectedDescriptor = DEFAULT_PRESETS[0].descriptor;

// ── Init ──────────────────────────────────────────────────────────────────────

chrome.storage.local.get(["apiKey", "savedDraft", "tonePresets"], ({ apiKey, savedDraft, tonePresets }) => {
  if (!apiKey) {
    noKeyAlert.classList.remove("hidden");
  }

  if (savedDraft) {
    draftInput.value = savedDraft;
  }

  const presets = (tonePresets && tonePresets.length) ? tonePresets : DEFAULT_PRESETS;
  renderTones(presets);
});

// ── Render tone buttons dynamically ───────────────────────────────────────────

function renderTones(presets) {
  toneGroup.innerHTML = "";
  presets.forEach((preset, i) => {
    const btn = document.createElement("button");
    btn.className = "tone-btn" + (i === 0 ? " active" : "");
    btn.textContent = preset.label;
    btn.dataset.descriptor = preset.descriptor;
    toneGroup.appendChild(btn);
  });
  // Set initial selected descriptor to first preset
  selectedDescriptor = presets[0]?.descriptor || DEFAULT_PRESETS[0].descriptor;
}

// ── Settings navigation ───────────────────────────────────────────────────────

function openOptions() {
  chrome.windows.create({
    url: chrome.runtime.getURL("options.html"),
    type: "popup",
    width: 560,
    height: 640,
  });
}

settingsBtn.addEventListener("click", openOptions);
goToSettings.addEventListener("click", (e) => {
  e.preventDefault();
  openOptions();
});

// ── Tone selection ─────────────────────────────────────────────────────────────

toneGroup.addEventListener("click", (e) => {
  const btn = e.target.closest(".tone-btn");
  if (!btn) return;
  toneGroup.querySelectorAll(".tone-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  selectedDescriptor = btn.dataset.descriptor;
});

// ── Draft persistence ──────────────────────────────────────────────────────────

draftInput.addEventListener("input", () => {
  chrome.storage.local.set({ savedDraft: draftInput.value });
});

// ── Clear ─────────────────────────────────────────────────────────────────────

clearBtn.addEventListener("click", () => {
  draftInput.value = "";
  chrome.storage.local.remove("savedDraft");
  outputSection.classList.add("hidden");
  outputText.value = "";
  clearStatus();
});

// ── Enhance ───────────────────────────────────────────────────────────────────

enhanceBtn.addEventListener("click", async () => {
  const draft = draftInput.value.trim();

  if (!draft) {
    showStatus("Please enter your email draft first.", "error");
    return;
  }

  const { apiKey, model } = await chrome.storage.local.get(["apiKey", "model"]);

  if (!apiKey) {
    showStatus("No API key set. Open Settings to add your OpenRouter key.", "error");
    return;
  }

  if (!model) {
    showStatus("No model set. Open Settings to choose a model.", "error");
    return;
  }

  setLoading(true);
  showStatus("Enhancing your draft…", "loading");

  const response = await chrome.runtime.sendMessage({
    type: "ENHANCE_EMAIL",
    draft,
    descriptor: selectedDescriptor,
    apiKey,
    model,
  });

  setLoading(false);

  if (response.success) {
    outputText.value = response.data;
    outputSection.classList.remove("hidden");
    clearStatus();
  } else {
    showStatus(`Error: ${response.error}`, "error");
  }
});

// ── Copy ──────────────────────────────────────────────────────────────────────

copyBtn.addEventListener("click", () => {
  navigator.clipboard.writeText(outputText.value).then(() => {
    copyBtn.textContent = "Copied!";
    copyBtn.classList.add("copied");
    setTimeout(() => {
      copyBtn.textContent = "Copy";
      copyBtn.classList.remove("copied");
    }, 2000);
  });
});

// ── Helpers ───────────────────────────────────────────────────────────────────

function showStatus(msg, type) {
  status.textContent = msg;
  status.className = `status ${type}`;
  status.classList.remove("hidden");
}

function clearStatus() {
  status.textContent = "";
  status.classList.add("hidden");
}

function setLoading(loading) {
  enhanceBtn.disabled = loading;
  enhanceBtn.textContent = loading ? "Enhancing…" : "Enhance";
}

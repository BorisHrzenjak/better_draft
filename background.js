chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === "ENHANCE_EMAIL") {
    handleEnhance(message).then(sendResponse);
    return true; // keep channel open for async response
  }
  if (message.type === "FETCH_MODELS") {
    handleFetchModels(message.apiKey).then(sendResponse);
    return true;
  }
});

async function handleEnhance({ draft, descriptor, apiKey, model }) {
  const systemPrompt =
    `You are an expert email editor. Rewrite the following email in a ${descriptor} tone. ` +
    `Preserve the original intent, key information, and recipient context. ` +
    `Return only the rewritten email — no explanations, no subject line suggestions, no preamble.`;

  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "HTTP-Referer": "chrome-extension://better-draft",
        "X-Title": "Better Draft",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: draft },
        ],
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      const errMsg = data?.error?.message || `HTTP ${res.status}`;
      return { success: false, error: errMsg };
    }

    const text = data.choices?.[0]?.message?.content;
    if (!text) return { success: false, error: "No content in response." };

    return { success: true, data: text };
  } catch (err) {
    return { success: false, error: err.message || "Network error." };
  }
}

async function handleFetchModels(apiKey) {
  try {
    const res = await fetch("https://openrouter.ai/api/v1/models", {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    });

    const data = await res.json();

    if (!res.ok) {
      return { success: false, error: data?.error?.message || `HTTP ${res.status}` };
    }

    const models = (data.data || [])
      .map((m) => ({ id: m.id, name: m.name || m.id }))
      .sort((a, b) => a.id.localeCompare(b.id));

    return { success: true, data: models };
  } catch (err) {
    return { success: false, error: err.message || "Network error." };
  }
}

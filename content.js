// ============================================================
//  Chat Scout – content.js  v2.1
//  Supports: ChatGPT · Claude · DeepSeek
//
//  DeepSeek selectors sourced from two independent community
//  scripts that read the live DOM:
//    - DeepSeek Chat Exporter v1.8.4 (endolith/blueberrycongee)
//    - DeepSeek Chat Exporter v1.7.1 (HSyuf/Blueberrycongee)
//  Verified against chat.deepseek.com as of 2025-02.
// ============================================================

const PLATFORMS = {

  // ── ChatGPT ───────────────────────────────────────────────
  chatgpt: {
    name: "ChatGPT",
    hostMatch: /chat\.openai\.com|chatgpt\.com/,
    strategy: "container",
    userMessageSelector: 'div[data-message-author-role="user"]',
    textSelector: '.whitespace-pre-wrap',
  },

  // ── Claude ────────────────────────────────────────────────
  claude: {
    name: "Claude",
    hostMatch: /claude\.ai/,
    strategy: "text-first",
    textSelector: 'div[data-testid="user-message"] p.whitespace-pre-wrap',
    scrollAncestorSelector: 'div.group.relative.inline-flex',
    scrollFallbackSelector: '[data-testid="user-message"]',
  },

  // ── DeepSeek ──────────────────────────────────────────────
  // Selectors confirmed from two independent open-source scripts:
  //   Primary text:  '._9663006 .fbb737a4'  (Exporter v1.8.4, Sept 2025)
  //   Fallback prefix: 'fa81'               (Exporter v1.7.1)
  //   Chat container: '.dad65929'           (both scripts, consistent)
  deepseek: {
    name: "DeepSeek",
    hostMatch: /chat\.deepseek\.com/,
    strategy: "container",
    userMessageSelector: '.dad65929',
    textSelector: '._9663006 .fbb737a4',
    textFallbackClassPrefix: 'fa81',
  },
};

// ── Detect current platform ──────────────────────────────────
function detectPlatform() {
  const host = window.location.hostname;
  for (const [key, cfg] of Object.entries(PLATFORMS)) {
    if (cfg.hostMatch.test(host)) return { key, ...cfg };
  }
  return null;
}

const platform = detectPlatform();
let extractedPrompts = [];

// ── Helpers ──────────────────────────────────────────────────

function formatText(raw) {
  const t = (raw || "").trim();
  return t.length > 120 ? t.substring(0, 120) + "…" : t;
}

// DeepSeek's class names are hashed & can change; this fallback
// finds any element whose class list contains a token starting
// with the given prefix (e.g. "fa81" → class="fa81xxxx ...").
function findByClassPrefix(container, prefix) {
  for (const el of container.querySelectorAll("*")) {
    for (const cls of el.classList) {
      if (cls.startsWith(prefix)) return el;
    }
  }
  return null;
}

// ── Extraction ───────────────────────────────────────────────

function extractUserMessages() {
  if (!platform) return;
  extractedPrompts = [];

  // ─── Claude: text-first ───────────────────────────────────
  if (platform.strategy === "text-first") {
    let index = 0;
    document.querySelectorAll(platform.textSelector).forEach((node) => {
      const text = node.innerText?.trim();
      if (!text) return;

      const scrollTarget =
        node.closest(platform.scrollAncestorSelector) ||
        node.closest(platform.scrollFallbackSelector) ||
        node.parentElement;

      if (scrollTarget) scrollTarget.setAttribute("data-chat-index", index);

      extractedPrompts.push({ id: index, text: formatText(text) });
      index++;
    });
    return;
  }

  // ─── ChatGPT & DeepSeek: container ───────────────────────
  let index = 0;
  document.querySelectorAll(platform.userMessageSelector).forEach((container) => {
    let text = "";

    // 1. Primary text selector
    const primary = container.querySelector(platform.textSelector);
    if (primary) text = primary.innerText?.trim() || "";

    // 2. Class-prefix fallback (DeepSeek resilience)
    if (!text && platform.textFallbackClassPrefix) {
      const fallback = findByClassPrefix(container, platform.textFallbackClassPrefix);
      if (fallback) text = fallback.innerText?.trim() || "";
    }

    // 3. Full container innerText as last resort
    if (!text) text = container.innerText?.trim() || "";

    if (!text) return;

    container.setAttribute("data-chat-index", index);
    extractedPrompts.push({ id: index, text: formatText(text) });
    index++;
  });
}

// ── Initial extraction (wait for React hydration) ────────────
setTimeout(extractUserMessages, 1500);

// ── Watch DOM for new messages ────────────────────────────────
const observer = new MutationObserver(extractUserMessages);
observer.observe(document.body, { childList: true, subtree: true });

// ── Message bridge to popup ───────────────────────────────────
chrome.runtime.onMessage.addListener((request, _sender, sendResponse) => {
  if (request.type === "GET_CHAT_DATA") {
    sendResponse({
      platform: platform ? platform.name : null,
      prompts: extractedPrompts,
    });
  }

  if (request.type === "SCROLL_TO") {
    const el = document.querySelector(`[data-chat-index="${request.id}"]`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  }
});
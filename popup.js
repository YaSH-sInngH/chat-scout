document.addEventListener("DOMContentLoaded", async () => {
  const list        = document.getElementById("list");
  const searchInput = document.getElementById("search");
  const badge       = document.getElementById("platform-badge");
  const badgeLabel  = badge.querySelector(".badge-label");
  const countLabel  = document.getElementById("count-label");
  const clearBtn    = document.getElementById("clear-btn");

  // ── Helpers ────────────────────────────────────────────────

  function setPlatformBadge(name) {
    if (!name) return;
    badgeLabel.textContent = name;
    // Map platform name → CSS class
    const cls = name.toLowerCase().replace(/\s+/g, "");
    badge.className = "badge " + cls;
  }

  function setCount(shown, total) {
    if (total === 0) {
      countLabel.textContent = "";
      return;
    }
    countLabel.textContent = shown === total
      ? `${total} prompt${total !== 1 ? "s" : ""}`
      : `${shown} of ${total}`;
  }

  function renderEmpty(icon, message, sub = "") {
    list.innerHTML = `
      <div class="empty">
        <div class="empty-icon">${icon}</div>
        <div>${message}</div>
        ${sub ? `<div class="empty-sub">${sub}</div>` : ""}
      </div>`;
    setCount(0, 0);
  }

  function renderList(data, total) {
    list.innerHTML = "";

    if (data.length === 0) {
      renderEmpty("🔍", "No matches found", "try a different keyword");
      setCount(0, total);
      return;
    }

    setCount(data.length, total);

    data.forEach((item, index) => {
      const div = document.createElement("div");
      div.className = "item";
      div.innerHTML = `
        <span class="item-num">${String(index + 1).padStart(2, "0")}</span>
        <span class="item-text">${escapeHtml(item.text)}</span>
      `;
      div.addEventListener("click", () => {
        chrome.tabs.sendMessage(tab.id, { type: "SCROLL_TO", id: item.id });
        window.close();
      });
      list.appendChild(div);
    });
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  // ── Fetch tab & data ────────────────────────────────────────

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  chrome.tabs.sendMessage(tab.id, { type: "GET_CHAT_DATA" }, (response) => {
    if (chrome.runtime.lastError || !response) {
      renderEmpty("🚫", "Not supported here", "open a ChatGPT, Claude or DeepSeek chat");
      return;
    }

    const { platform, prompts } = response;

    setPlatformBadge(platform || "Unknown");

    if (!prompts || prompts.length === 0) {
      renderEmpty("💬", "No prompts yet", "start a conversation first");
      return;
    }

    renderList(prompts, prompts.length);

    // ── Live search ──────────────────────────────────────────
    searchInput.addEventListener("input", (e) => {
      const value = e.target.value;
      clearBtn.classList.toggle("visible", value.length > 0);

      const filtered = value.trim()
        ? prompts.filter(item => item.text.toLowerCase().includes(value.toLowerCase()))
        : prompts;

      renderList(filtered, prompts.length);
    });

    // ── Clear button ─────────────────────────────────────────
    clearBtn.addEventListener("click", () => {
      searchInput.value = "";
      clearBtn.classList.remove("visible");
      renderList(prompts, prompts.length);
      searchInput.focus();
    });

    // Auto-focus search
    searchInput.focus();
  });
});
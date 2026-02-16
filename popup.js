document.addEventListener("DOMContentLoaded", async () => {
  const list = document.getElementById("list");
  const searchInput = document.getElementById("search");

  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true
  });

  chrome.tabs.sendMessage(
    tab.id,
    { type: "GET_CHAT_DATA" },
    (response) => {
      if (chrome.runtime.lastError || !response || response.length === 0) {
        list.innerHTML = `<div class="empty">No questions found</div>`;
        return;
      }

      renderList(response);

      // Live search
      searchInput.addEventListener("input", (e) => {
        const value = e.target.value.toLowerCase();

        const filtered = response.filter((item) =>
          item.text.toLowerCase().includes(value)
        );

        renderList(filtered);
      });
    }
  );

  function renderList(data) {
    list.innerHTML = "";

    if (data.length === 0) {
      list.innerHTML = `<div class="empty">No matching results</div>`;
      return;
    }

    data.forEach((item, index) => {
      const div = document.createElement("div");
      div.className = "item";
      div.textContent = `${index + 1}. ${item.text}`;

      div.addEventListener("click", () => {
        chrome.tabs.sendMessage(tab.id, {
          type: "SCROLL_TO",
          id: item.id
        });

        window.close();
      });

      list.appendChild(div);
    });
  }
});
s
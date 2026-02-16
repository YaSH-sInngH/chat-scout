let extractedPrompts = [];

function extractUserMessages() {
  extractedPrompts = [];

  const userMessages = document.querySelectorAll(
    'div[data-message-author-role="user"]'
  );

  let index = 0;

  userMessages.forEach((msg) => {
    const textContainer = msg.querySelector('.whitespace-pre-wrap');

    if (!textContainer) return;

    const text = textContainer.innerText.trim();

    if (text.length > 0) {
      msg.setAttribute("data-chat-index", index);

      extractedPrompts.push({
        id: index,
        text: text.length > 120 ? text.substring(0, 120) + "..." : text
      });

      index++;
    }
  });
}

// ChatGPT loads dynamically, so delay initial extraction
setTimeout(() => {
  extractUserMessages();
}, 1500);

// Observe dynamic updates
const observer = new MutationObserver(() => {
  extractUserMessages();
});

observer.observe(document.body, {
  childList: true,
  subtree: true
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === "GET_CHAT_DATA") {
    sendResponse(extractedPrompts);
  }

  if (request.type === "SCROLL_TO") {
    const element = document.querySelector(
      `[data-chat-index="${request.id}"]`
    );

    if (element) {
      element.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    }
  }
});

# Chat Scout (Chrome Extension)

Chat Scout is a lightweight Chrome extension that helps you navigate long AI chat threads faster. It extracts your prompts from the current conversation, shows them in a searchable popup list, and lets you jump to any prompt with one click.

## Features

- Works on `chatgpt.com`, `chat.openai.com`, `claude.ai`, and `chat.deepseek.com`
- Detects the active platform and shows a platform badge in the popup
- Lists user prompts with compact numbering
- Click any item to smoothly scroll to that message in the page
- Live search filter with clear button
- Prompt count indicator (`total` or `shown of total`)
- Handles unsupported pages and empty conversations with friendly states
- Watches for DOM updates so the list stays current as chats change

## Tech Stack

- Chrome Extension (Manifest V3)
- Vanilla JavaScript
- Content script DOM extraction + MutationObserver
- Popup UI with HTML/CSS/JS

## Project Structure

- `manifest.json`: Extension metadata, permissions, host matches, popup entry
- `content.js`: Platform detection, prompt extraction, scrolling bridge
- `popup.html`: Popup markup
- `popup.css`: Popup styling
- `popup.js`: Popup logic, rendering, search, message passing

## Installation (Local)

1. Clone or download this repository.
2. Open Chrome and go to `chrome://extensions/`.
3. Enable **Developer mode** (top-right).
4. Click **Load unpacked**.
5. Select this project folder (`chat-scout`).

## Usage

1. Open a supported chat website and enter a conversation.
2. Click the Chat Scout extension icon.
3. Browse or search your prompts in the popup.
4. Click a prompt to jump to it in the chat.

## Permissions

- `activeTab`: Access the currently active tab context
- `scripting`: Required for extension-tab interaction
- Host permissions for supported chat domains listed in `manifest.json`

## Notes

- Prompt extraction depends on platform DOM structure and selectors.
- DeepSeek selectors include fallback logic for hashed class changes.
- If a site updates its markup, selectors may need adjustment.
document.addEventListener(
  'click',
  (event) => {
    const askButton = event.target.closest?.('button[aria-label="Ask"]');
    if (!askButton) {
      return;
    }

    // Default view: let YouTube open the panel, then pick the chip.
    if (!document.querySelector('ytd-watch-flexy[theater]')) {
      clickSummarizeChipWhenReady();
      return;
    }

    const toggleButton = document.querySelector('#movie_player .ytp-size-button');
    if (!toggleButton) {
      return;
    }

    // 1. Toggle theater mode to default view.
    event.preventDefault();
    event.stopPropagation();
    toggleButton.click();

    // 2. Wait 0.1s, then 3. click the Ask button (re-queried in case the
    // DOM was rebuilt). That click re-enters this listener in default view,
    // which handles the chip.
    setTimeout(() => {
      document.querySelector('button[aria-label="Ask"]')?.click();
    }, 100);
  },
  true
);

// 4. Once the Ask panel renders its suggestion chips, click "Summarize the
// video". Matched by visible text, not class name, so a YouTube class rename
// can't break it. The panel loads lazily, so poll for up to ~10s.
const CHIP_TEXT = 'Summarize the video';

function findSummarizeChip() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.nodeValue.trim() !== CHIP_TEXT) continue;
    // Require a clickable, visible ancestor: skips an earlier "Summarize the
    // video" message already sitting in the chat history.
    const target = node.parentElement.closest('button, [role="button"], a');
    if (target?.checkVisibility()) return target;
  }
  return null;
}

function clickSummarizeChipWhenReady(attemptsLeft = 40) {
  const chip = findSummarizeChip();
  if (chip) {
    chip.click();
    return;
  }
  if (attemptsLeft > 0) {
    setTimeout(() => clickSummarizeChipWhenReady(attemptsLeft - 1), 250);
  }
}

/*
 * Floating WhatsApp button: greeting bubble.
 * Shows the bubble after `data-delay` seconds unless the visitor already dismissed it
 * in this browsing session. Markup and styles live in snippets/whatsapp-float.liquid.
 */
(() => {
  const STORAGE_KEY = 'rosetta:wa-bubble-dismissed';
  const HIDE_ANIMATION_MS = 250;

  const root = document.querySelector('[data-wa-float]');
  const bubble = root && root.querySelector('[data-wa-bubble]');
  if (!bubble) return;

  const isDismissed = () => {
    try {
      return window.sessionStorage.getItem(STORAGE_KEY) === '1';
    } catch (error) {
      return false;
    }
  };

  const rememberDismissal = () => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, '1');
    } catch (error) {
      // Storage unavailable (private mode, blocked site data): dismiss for this page only.
    }
  };

  const showBubble = () => {
    if (isDismissed()) return;
    bubble.hidden = false;
    // Force a reflow so the transition runs after leaving `display: none`.
    void bubble.offsetWidth;
    bubble.classList.add('is-visible');
  };

  const hideBubble = () => {
    bubble.classList.remove('is-visible');
    rememberDismissal();
    window.setTimeout(() => {
      bubble.hidden = true;
    }, HIDE_ANIMATION_MS);
  };

  if (isDismissed()) return;

  const closeButton = bubble.querySelector('[data-wa-close]');
  if (closeButton) closeButton.addEventListener('click', hideBubble);

  bubble.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') hideBubble();
  });

  const delaySeconds = Math.max(0, Number(root.dataset.delay) || 0);
  window.setTimeout(showBubble, delaySeconds * 1000);
})();

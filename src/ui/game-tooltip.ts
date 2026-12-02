// The game binds its styled tooltips (UI.ToolTip) once at page init, over the elements present then.
// Our badges are injected later, so the game never picks them up and the browser shows the plain
// native `title` instead. We mark our elements and register them with the game engine ourselves after
// injection; if the engine isn't available we keep the native `title` as a graceful fallback.

const TIP_CLASS = 'twf-tip';

/** Attach tooltip text to an element. Use `\n` for line breaks; bindGameTooltips converts them. */
export function setTooltip(el: HTMLElement, text: string): void {
  el.classList.add(TIP_CLASS);
  el.title = text;
}

/**
 * Register every marked tooltip with the game's own engine so they render as styled game tooltips.
 * The engine reads HTML from `title` and splits title/body at the first `<br>`, so we swap `\n` for
 * `<br>` first. No-op (native `title` stays) when the game engine or jQuery isn't present.
 */
export function bindGameTooltips(): void {
  const toolTip = window.UI?.ToolTip;
  const jquery = window.$;
  if (typeof toolTip !== 'function' || typeof jquery !== 'function') return;

  const nodes = window.document.querySelectorAll<HTMLElement>(`.${TIP_CLASS}`);
  const pending: HTMLElement[] = [];
  nodes.forEach((el) => {
    if (el.dataset['twfTip'] === 'bound') return; // already registered this run
    el.title = el.title.replace(/\n/g, '<br>');
    el.dataset['twfTip'] = 'bound';
    pending.push(el);
  });
  if (pending.length > 0) toolTip(jquery(pending));
}

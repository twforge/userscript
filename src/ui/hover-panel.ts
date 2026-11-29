// The floating panels everything hover-driven shares.
//
// One element per level is reused for all of them; the caller's class decides how it looks. An anchor
// on the page opens the level-0 panel. An anchor inside an open panel opens the next level on top of
// it, so the panel holding the anchor stays put instead of being replaced underneath the pointer.
// A level stays open while the pointer is on its anchor, on it or on any level above it.
//
// A hover may render immediately, load asynchronously, or both: `open` puts something on screen at
// once (a placeholder, or the finished content), and `load` replaces it when the data arrives — unless
// the pointer has moved on to another anchor in the meantime.

/** `beside` puts the panel next to the anchor (report-sized), `below` under it (tooltip-sized). */
export type HoverPlacement = 'beside' | 'below';

export interface HoverPanelOptions {
  /** Added next to the base class, so each caller keeps its own surface. */
  className: string;
  placement: HoverPlacement;
  open(): Node;
  /** Optional follow-up; its result replaces the content. Return null to leave what `open` rendered. */
  load?(): Promise<Node | null>;
}

const HIDE_DELAY_MS = 150;

interface Level {
  element: HTMLElement;
  hideTimer?: ReturnType<typeof setTimeout>;
  /** Guards against a slow load landing after the pointer has already moved to another anchor. */
  sequence: number;
}

const levels: Level[] = [];

export function attachHoverPanel(anchor: HTMLElement, options: HoverPanelOptions): void {
  anchor.addEventListener('mouseenter', () => {
    const depth = depthOf(anchor);
    cancelHide(depth);
    void show(depth, anchor, options);
  });
  anchor.addEventListener('mouseleave', () => scheduleHide(depthOf(anchor), depthOf(anchor)));
}

/** The level an anchor opens: one above the panel it sits in, 0 on the page itself. */
function depthOf(anchor: HTMLElement): number {
  const index = levels.findIndex((level) => level.element.contains(anchor));
  return index + 1;
}

async function show(depth: number, anchor: HTMLElement, options: HoverPanelOptions): Promise<void> {
  hideFrom(depth + 1);
  const level = ensureLevel(depth);
  const id = ++level.sequence;
  const target = level.element;
  target.className = `twf-hover ${options.className}`;
  target.replaceChildren(options.open());
  target.style.display = 'block';
  position(target, anchor, options.placement);

  if (!options.load) return;
  const content = await options.load();
  // Superseded by another hover, or closed while loading — whatever came back is stale.
  if (id !== level.sequence || target.style.display === 'none') return;
  if (content) target.replaceChildren(content);
  position(target, anchor, options.placement);
}

function ensureLevel(depth: number): Level {
  const existing = levels[depth];
  if (existing) return existing;
  const element = window.document.createElement('div');
  // Inside a panel the pointer keeps it and every level below open; leaving it lets them all go,
  // unless the pointer lands on one of them, which keeps that one.
  element.addEventListener('mouseenter', () => cancelHide(depth));
  element.addEventListener('mouseleave', () => scheduleHide(0, depth));
  window.document.body.appendChild(element);
  const level: Level = { element, sequence: 0 };
  levels[depth] = level;
  return level;
}

/** Cancels the pending hide of every level up to `depth`. */
function cancelHide(depth: number): void {
  for (let i = 0; i <= depth && i < levels.length; i++) clearTimeout(levels[i]?.hideTimer);
}

/** Hides the levels `from`..`to` after a short delay; hiding a level also hides the ones above it. */
function scheduleHide(from: number, to: number): void {
  for (let i = from; i <= to && i < levels.length; i++) {
    const level = levels[i];
    if (!level) continue;
    clearTimeout(level.hideTimer);
    level.hideTimer = setTimeout(() => hideFrom(i), HIDE_DELAY_MS);
  }
}

function hideFrom(depth: number): void {
  for (let i = depth; i < levels.length; i++) {
    const level = levels[i];
    if (!level) continue;
    clearTimeout(level.hideTimer);
    level.element.style.display = 'none';
  }
}

function position(element: HTMLElement, anchor: HTMLElement, placement: HoverPlacement): void {
  const rect = anchor.getBoundingClientRect();
  if (placement === 'below') {
    element.style.left = `${Math.round(rect.left)}px`;
    const below = rect.bottom + 6;
    // Flip above when the panel would run past the bottom and there is room up there.
    element.style.top =
      below + element.offsetHeight > window.innerHeight && rect.top - element.offsetHeight - 6 > 0
        ? `${Math.round(rect.top - element.offsetHeight - 6)}px`
        : `${Math.round(below)}px`;
    return;
  }

  const right = rect.right + 8;
  element.style.left =
    right + element.offsetWidth <= window.innerWidth
      ? `${Math.round(right)}px`
      : `${Math.round(Math.max(4, rect.left - element.offsetWidth - 8))}px`;
  // A rendered report is tall, so clamping the top matters more than staying level with the anchor.
  const top = Math.min(rect.top, window.innerHeight - element.offsetHeight - 8);
  element.style.top = `${Math.round(Math.max(4, top))}px`;
}

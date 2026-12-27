/** Left, top, right, bottom, then the corner radii clockwise from the top left. */
export type Box = number[];

/** Corner radius of the phone's screen in phone-docs.css. */
const screenRadius = 48;
const gap = 3;
const inset = 2;

/** Where to draw the outline: just outside the element, but never outside the screen. Null when it is off screen. */
export function measure(element: Element, width: number, height: number): Box | null {
  const rect = element.getBoundingClientRect();
  if (rect.bottom <= 0 || rect.top >= height || rect.right <= 0 || rect.left >= width || !rect.width || !rect.height) return null;

  const left = Math.max(rect.left - gap, inset);
  const top = Math.max(rect.top - gap, inset);
  const right = Math.min(rect.right + gap, width - inset);
  const bottom = Math.min(rect.bottom + gap, height - inset);
  const style = getComputedStyle(element);
  const limit = Math.min(right - left, bottom - top) / 2;

  const corner = (value: string, x: number, y: number) => {
    // In the screen's own corners, a tighter radius would be cut off by the bezel.
    const needed = x + y < screenRadius / 2 ? screenRadius - inset : 0;
    return Math.min(limit, Math.max(needed, (parseFloat(value) || 9) + gap));
  };
  return [
    left, top, right, bottom,
    corner(style.borderTopLeftRadius, left, top),
    corner(style.borderTopRightRadius, width - right, top),
    corner(style.borderBottomRightRadius, width - right, height - bottom),
    corner(style.borderBottomLeftRadius, left, height - bottom),
  ];
}

/** Moves from one box to another. The destination may itself be moving, for example while it scrolls. */
export function mix(from: Box, to: Box, progress: number): Box {
  const eased = 1 - (1 - progress) ** 4;
  return to.map((value, index) => from[index] + (value - from[index]) * eased);
}

export function draw(outline: HTMLElement, [left, top, right, bottom, ...radii]: Box) {
  outline.style.transform = `translate(${left}px, ${top}px)`;
  outline.style.width = `${right - left}px`;
  outline.style.height = `${bottom - top}px`;
  outline.style.borderRadius = radii.map((radius) => `${radius}px`).join(" ");
}

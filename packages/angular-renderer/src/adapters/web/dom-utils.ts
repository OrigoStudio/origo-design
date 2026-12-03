/**
 * Returns true if the DOM event originated inside `host`, traversing nested Shadow DOM
 * boundaries safely via `event.composedPath()` before falling back to `host.contains()`.
 */
export function isEventInsideHost(host: Element, event: Event): boolean {
  const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
  if (path.includes(host)) {
    return true;
  }
  const target = event.target as Node | null;
  return !!target && host.contains(target);
}

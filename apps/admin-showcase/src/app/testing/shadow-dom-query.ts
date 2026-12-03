export function queryDeep<T extends Element = HTMLElement>(
  root: ParentNode,
  selector: string
): T | null {
  const direct = root.querySelector<T>(selector);
  if (direct) {
    return direct;
  }

  const elements = root.querySelectorAll('*');
  for (const el of Array.from(elements)) {
    if (el.shadowRoot) {
      const found = queryDeep<T>(el.shadowRoot, selector);
      if (found) {
        return found;
      }
    }
  }

  return null;
}

export function queryDeepAll<T extends Element = HTMLElement>(
  root: ParentNode,
  selector: string
): T[] {
  const results = new Set<T>(Array.from(root.querySelectorAll<T>(selector)));

  const elements = root.querySelectorAll('*');
  for (const el of Array.from(elements)) {
    if (el.shadowRoot) {
      for (const nested of queryDeepAll<T>(el.shadowRoot, selector)) {
        results.add(nested);
      }
    }
  }

  return Array.from(results);
}

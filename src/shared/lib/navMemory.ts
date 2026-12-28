/**
 * Remembers the last query string of list pages (filters, search) for this tab.
 * When you leave a filtered list and come back through the menu or a breadcrumb,
 * the filters are restored. The URL itself keeps them on reload or when shared.
 */
const lastSearch = new Map<string, string>()

export const navMemory = {
  remember(pathname: string, search: string) {
    if (search) lastSearch.set(pathname, search)
    else lastSearch.delete(pathname)
  },
  /** pathname + the query string it had last time, e.g. "/history?verdict=fake" */
  withSearch(pathname: string): string {
    return pathname + (lastSearch.get(pathname) ?? '')
  },
  clear() {
    lastSearch.clear()
  },
}

const HIDDEN_PUBLIC_NAVIGATION_PATHS = new Set(["/pricing", "/community", "/leaders"]);

export function isPublicNavigationItemVisible(href: string) {
  return !HIDDEN_PUBLIC_NAVIGATION_PATHS.has(href);
}

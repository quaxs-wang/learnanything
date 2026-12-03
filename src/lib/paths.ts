export function resolvePortalPath(baseUrl: string, href: string): string {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const normalizedHref = href.replace(/^\/+/, '');
  return `${normalizedBase}${normalizedHref}`;
}

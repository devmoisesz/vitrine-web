const PRODUCTION_SITE_ORIGIN = "https://vitrineweb-app.vercel.app";

function resolvePublicSiteOrigin(configuredUrl: string | undefined) {
  if (!configuredUrl?.trim()) return PRODUCTION_SITE_ORIGIN;

  try {
    const url = new URL(configuredUrl.trim());
    const isLoopbackIpv4 = /^127(?:\.\d{1,3}){3}$/.test(url.hostname);
    const isLocalHost =
      url.hostname === "localhost" ||
      url.hostname.endsWith(".localhost") ||
      isLoopbackIpv4 ||
      url.hostname === "0.0.0.0" ||
      url.hostname === "[::1]";

    if (url.protocol !== "https:" || isLocalHost) return PRODUCTION_SITE_ORIGIN;
    return url.origin;
  } catch {
    return PRODUCTION_SITE_ORIGIN;
  }
}

const PUBLIC_SITE_ORIGIN = resolvePublicSiteOrigin(process.env.NEXT_PUBLIC_SITE_URL);

export function buildPublicPageUrl(path: string) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return new URL(normalizedPath, PUBLIC_SITE_ORIGIN).toString();
}

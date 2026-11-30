/**
 * Public website runtime/build configuration helpers.
 * Never fabricates an unconfirmed production domain.
 */

export function getConfiguredSiteUrl(): URL | undefined {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return undefined;

  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return undefined;
    }
    // Prevent local `next dev` from accidentally publishing a remote production canonical.
    if (
      process.env.NODE_ENV === "development" &&
      parsed.hostname !== "localhost" &&
      parsed.hostname !== "127.0.0.1"
    ) {
      return undefined;
    }
    return parsed;
  } catch {
    return undefined;
  }
}

export function getConfiguredSiteHostLabel(): string | null {
  const url = getConfiguredSiteUrl();
  if (!url) return null;
  if (url.hostname === "localhost" || url.hostname === "127.0.0.1") {
    return null;
  }
  return url.host;
}

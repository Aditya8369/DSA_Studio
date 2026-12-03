function hasControlCharacters(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);

    if (code <= 31 || code === 127) {
      return true;
    }
  }

  return false;
}

export function getSafeRedirect(next?: string | null): string {
  const fallback = "/";

  if (
    !next ||
    !next.startsWith("/") ||
    next.startsWith("//") ||
    next.includes("\\") ||
    hasControlCharacters(next)
  ) {
    return fallback;
  }

  try {
    const base = "https://internal.invalid";
    const url = new URL(next, base);

    if (
      url.origin !== base ||
      url.pathname.startsWith("//") ||
      url.pathname === "/login" ||
      url.pathname === "/auth/callback"
    ) {
      return fallback;
    }

    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}

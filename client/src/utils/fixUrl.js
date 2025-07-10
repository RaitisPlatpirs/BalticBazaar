// Utility to transform image URLs so they work both in local dev (localhost) and in production/mini-app
// 1. Rewrites `http://localhost:<port>` to the current host (protocol + host) when running remotely.
// 2. Prepends a leading slash to relative paths that lack one, so they are treated as same-origin.
// 3. Leaves absolute http/https URLs that already point elsewhere untouched.
export function fixUrl(url) {
  if (!url) return url;

  // Replace localhost with current host (keeps path intact)
  if (url.startsWith('http://localhost')) {
    try {
      const { protocol, host } = window.location;
      // also upgrade to https if current protocol is https
      return url.replace(/^http:\/\/localhost(:\d+)?/, `${protocol}//${host}`);
    } catch (e) {
      // window not defined (SSR) – just return original
      return url;
    }
  }

  // If stored without protocol/host (e.g., "uploads/abc.jpg" or "assets/foo.jpg")
  if (!url.startsWith('http')) {
    return url.startsWith('/') ? url : `/${url}`;
  }

  return url;
}

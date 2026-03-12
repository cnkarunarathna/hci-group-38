const S3_BASE = "https://hci-group-38.s3.ap-southeast-1.amazonaws.com/";

/**
 * Rewrites a full S3 URL to the local Next.js proxy path (/s3-models/...).
 * This avoids CORS errors when Three.js fetches models and textures from the browser.
 * Non-S3 paths (local /models/*.glb) are returned unchanged.
 */
export function toProxiedUrl(url: string): string {
  if (url.startsWith(S3_BASE)) {
    return "/s3-models/" + url.slice(S3_BASE.length);
  }
  return url;
}

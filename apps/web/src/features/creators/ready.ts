const pictures = new Map<string, Promise<void>>();

/** Resolves once a picture can be painted straight away, or cannot be loaded at all. */
export function ready(src: string) {
  const known = pictures.get(src);
  if (known) return known;
  const picture = new window.Image();
  picture.fetchPriority = "low";
  picture.src = src;
  const loading = picture.decode().catch(() => undefined);
  pictures.set(src, loading);
  return loading;
}

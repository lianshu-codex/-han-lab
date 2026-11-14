/** Resolve only catalogued resources, using their canonical, same-origin URL. */
export function resolvePreview<T extends { href?: string }>(
  requestedSource: string,
  works: readonly T[],
): T | undefined {
  let path: string;
  try {
    path = decodeURIComponent(requestedSource);
  } catch {
    return undefined;
  }
  if (
    !path.startsWith('/portfolio/') ||
    /[\\?#]/.test(path) ||
    Array.from(path).some((character) => character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127) ||
    path.split('/').some((segment) => segment === '.' || segment === '..')
  ) return undefined;
  return works.find((work) => work.href && decodeURIComponent(work.href) === path);
}

export const LAST_STORE_KEY = "ultimaLojaVitrine";

export function getStoreProductsPath(pathname: string) {
  const match = pathname.match(/^\/loja\/([a-zA-Z0-9_-]+)(?:\/produtos)?\/?$/);
  return match ? `/loja/${match[1]}` : null;
}

export function getSavedStoreProductsPath() {
  if (typeof window === "undefined") return null;

  const savedPath = window.localStorage.getItem(LAST_STORE_KEY);
  const match = savedPath?.match(/^\/loja\/([a-zA-Z0-9_-]+)(?:\/produtos)?$/);
  return match
    ? `/loja/${match[1]}`
    : null;
}

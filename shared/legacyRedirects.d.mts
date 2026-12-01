export function normalizePathname(pathname: string): string;
export function resolveLegacyRequest(pathname: string):
  | { type: "redirect"; status: 301; to: string }
  | { type: "not_found"; status: 404 }
  | null;
export function renderCloudflareRedirects(): string;

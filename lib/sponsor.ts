export type SponsorPlacement = {
  slot: string;
  name: string;
  href: string;
  text: string;
};

const MAX_NAME = 80;
const MAX_TEXT = 180;

function clean(value: string | undefined, max: number) {
  return (value || "").replace(/\s+/g, " ").trim().slice(0, max);
}

function allowedHref(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * A sponsor is configured only when the placement is explicitly enabled and
 * has both a name and an http(s) link. Otherwise every slot stays hidden.
 */
export function sponsorPlacement(slot: string): SponsorPlacement | null {
  if (process.env.NEXT_PUBLIC_SPONSOR_ENABLED !== "true") return null;
  const name = clean(process.env.NEXT_PUBLIC_SPONSOR_NAME, MAX_NAME);
  const href = clean(process.env.NEXT_PUBLIC_SPONSOR_HREF, 300);
  const text = clean(process.env.NEXT_PUBLIC_SPONSOR_TEXT, MAX_TEXT);
  if (!name || !href || !allowedHref(href)) return null;
  return { slot, name, href, text };
}

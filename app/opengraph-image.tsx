import { renderShareImage } from "@/lib/share-image";

export const runtime = "nodejs";
export const alt = "Labour Finland — sourced wages and working life in Finland";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderShareImage("Understand your pay in Finland.");
}

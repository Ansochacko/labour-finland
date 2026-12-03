import { renderShareImage } from "@/lib/share-image";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const title = new URL(request.url).searchParams.get("title");
  const image = await renderShareImage(title);
  image.headers.set("Cache-Control", "public, max-age=86400");
  return image;
}

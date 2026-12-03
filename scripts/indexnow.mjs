/**
 * Submit Labour Finland URLs to IndexNow.
 *
 * The key is public: it is the file public/<key>.txt and is not a build secret.
 * Run this after https://labourfinland.com/<key>.txt is deployed.
 *
 *   node scripts/indexnow.mjs --dry-run --from-source
 *   node scripts/indexnow.mjs
 *   node scripts/indexnow.mjs --sitemap https://labourfinland.com/sitemap.xml
 */
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const HOST = "labourfinland.com";
const ORIGIN = `https://${HOST}`;
const ENDPOINT = "https://api.indexnow.org/indexnow";

const args = new Set(process.argv.slice(2));
const dryRun = args.has("--dry-run");
const fromSource = args.has("--from-source");
const sitemapFlag = process.argv.find((arg) => arg.startsWith("--sitemap="));
const sitemapIndex = process.argv.indexOf("--sitemap");
const sitemapValue = sitemapIndex >= 0 ? process.argv[sitemapIndex + 1] : undefined;
const sitemapUrl = sitemapFlag
  ? sitemapFlag.slice("--sitemap=".length)
  : sitemapValue && !sitemapValue.startsWith("--")
    ? sitemapValue
    : `${ORIGIN}/sitemap.xml`;

function loadKey() {
  const publicDir = join(root, "public");
  const files = readdirSync(publicDir).filter((name) => /^[a-f0-9]{8,128}\.txt$/i.test(name));
  if (files.length !== 1) {
    throw new Error(`Expected one IndexNow key file in public/, found ${files.length}: ${files.join(", ")}`);
  }
  const key = files[0].replace(/\.txt$/i, "");
  const body = readFileSync(join(publicDir, files[0]), "utf8").trim();
  if (body !== key) {
    throw new Error("IndexNow key file contents must equal the filename without .txt");
  }
  return { key, keyLocation: `${ORIGIN}/${key}.txt` };
}

function slugsFrom(relativePath) {
  const text = readFileSync(join(root, relativePath), "utf8");
  return [...text.matchAll(/^\s+slug:\s*"([^"]+)"/gm)].map((match) => match[1]);
}

function urlsFromSource() {
  const occupations = JSON.parse(readFileSync(join(root, "data/occupations.json"), "utf8")).occupations
    .filter((occupation) => occupation.status === "ACTIVE")
    .map((occupation) => `${ORIGIN}/wages/${occupation.slug}-salary-finland`);
  const staticPaths = [
    "/",
    "/wages",
    "/jobs",
    "/students",
    "/calculator",
    "/working-in-finland",
    "/methodology",
    "/about",
    "/contact",
    "/privacy",
    "/disclaimer",
    "/advertise",
    "/llms.txt",
  ];
  const guides = slugsFrom("lib/guides.ts").map((slug) => `${ORIGIN}/working-in-finland/${slug}`);
  const jobs = slugsFrom("lib/jobs.ts").map((slug) => `${ORIGIN}/jobs/${slug}`);
  const students = slugsFrom("lib/students.ts").map((slug) => `${ORIGIN}/students/${slug}`);
  return [...staticPaths.map((path) => `${ORIGIN}${path === "/" ? "/" : path}`), ...occupations, ...guides, ...jobs, ...students];
}

function urlsFromSitemap(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((match) => match[1].trim())
    .filter((url) => url.startsWith(`${ORIGIN}/`) || url === `${ORIGIN}/`);
}

async function loadUrls() {
  if (fromSource) return urlsFromSource();
  const response = await fetch(sitemapUrl);
  if (!response.ok) {
    throw new Error(`Sitemap request failed: ${response.status} ${sitemapUrl}`);
  }
  const urls = urlsFromSitemap(await response.text());
  if (!urls.length) throw new Error(`No Labour Finland URLs found in ${sitemapUrl}`);
  return urls;
}

async function main() {
  const { key, keyLocation } = loadKey();
  const urlList = [...new Set(await loadUrls())];
  if (urlList.length > 10000) {
    throw new Error(`IndexNow accepts 10,000 URLs per request; got ${urlList.length}`);
  }
  const payload = { host: HOST, key, keyLocation, urlList };
  console.log(
    `${dryRun ? "Dry run" : "Submitting"} ${urlList.length} URL(s) from ${fromSource ? "source" : sitemapUrl}`
  );
  console.log(`Key location: ${keyLocation}`);
  console.log(urlList.slice(0, 8).join("\n"));
  if (urlList.length > 8) console.log(`… ${urlList.length - 8} more`);
  if (dryRun) return;

  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });
  const body = await response.text();
  console.log(`IndexNow responded ${response.status}`);
  if (body) console.log(body.slice(0, 500));
  if (response.status !== 200 && response.status !== 202) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});

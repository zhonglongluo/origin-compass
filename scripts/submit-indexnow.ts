/**
 * Submits all URLs from the live OriginCompass sitemap to IndexNow
 * (Bing, ChatGPT Search, DuckDuckGo, Yandex, Naver, Seznam).
 *
 * Usage: npx tsx scripts/submit-indexnow.ts
 */

const HOST = "origin-compass-one.vercel.app";
const SITE_URL = `https://${HOST}`;
const INDEXNOW_KEY = "7c8f4a2e9b1d6035a8e2c4f9b7d1e305";
const KEY_LOCATION = `${SITE_URL}/${INDEXNOW_KEY}.txt`;
const SITEMAP_URL = `${SITE_URL}/sitemap.xml`;
const ENDPOINT = "https://api.indexnow.org/indexnow";

async function main() {
  // 1. Verify key file is live
  const keyRes = await fetch(KEY_LOCATION);
  const keyText = (await keyRes.text()).trim();
  if (!keyRes.ok || keyText !== INDEXNOW_KEY) {
    throw new Error(
      `IndexNow key file not yet live at ${KEY_LOCATION} (status=${keyRes.status}). Wait for Vercel deployment to finish and retry.`
    );
  }
  console.log(`Verified IndexNow key at ${KEY_LOCATION}`);

  // 2. Fetch sitemap and extract all <loc> URLs
  const sitemapRes = await fetch(SITEMAP_URL);
  if (!sitemapRes.ok) {
    throw new Error(`Failed to fetch sitemap ${SITEMAP_URL}: ${sitemapRes.status}`);
  }
  const xml = await sitemapRes.text();
  const urls = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g), (m) => m[1].trim());
  if (urls.length === 0) {
    throw new Error("No URLs found in sitemap.xml");
  }
  console.log(`Found ${urls.length} URLs in ${SITEMAP_URL}`);

  // 3. Submit to IndexNow (up to 10,000 URLs per request)
  const payload = {
    host: HOST,
    key: INDEXNOW_KEY,
    keyLocation: KEY_LOCATION,
    urlList: urls,
  };

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });

  const body = await res.text();
  if (res.status === 200 || res.status === 202) {
    console.log(
      `SUCCESS: IndexNow accepted ${urls.length} URLs (HTTP ${res.status}).${body ? ` Response: ${body}` : ""}`
    );
  } else {
    throw new Error(`IndexNow submission failed (HTTP ${res.status}): ${body}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

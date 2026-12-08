
import { parseHTML } from "linkedom";

const ROOT = "https://igod.gov.in";

const CONCURRENCY = 24;
const MAX_PAGES = 12000;
const TIMEOUT = 12000;
const RETRIES = 2;
const CHECKPOINT_EVERY = 100;

const TLS_INSECURE = process.env.IGOD_INSECURE_TLS === "1";

const seeds = [
  "/",
  "/categories",
  "/site_map",
  "/sectors",
  "/advanced_search",
  "/ug/categories",
  "/ug/E003/organizations",
  "/apx/states",
];

const queue: string[] = [];
const queued = new Set<string>();
const visited = new Set<string>();

const allUrls = new Set<string>();
const internalUrls = new Set<string>();
const externalUrls = new Set<string>();
const externalHosts = new Set<string>();

let processed = 0;
let failed = 0;
let interrupted = false;

const staticFile = /\.(?:png|jpe?g|gif|svg|ico|webp|css|js|woff2?|ttf|eot|pdf|zip|mp4|mp3|map)$/i;

function normalize(raw: string, base: string): string | null {
  try {
    const u = new URL(raw, base);

    if (!["http:", "https:"].includes(u.protocol)) return null;
    if (u.username || u.password) return null;

    u.hash = "";

    for (const key of [...u.searchParams.keys()]) {
      if (/^(utm_|fbclid|gclid)/i.test(key)) {
        u.searchParams.delete(key);
      }
    }

    return u.href;
  } catch {
    return null;
  }
}

function internal(url: string): boolean {
  const host = new URL(url).hostname.toLowerCase();
  return host === "igod.gov.in" || host.endsWith(".igod.gov.in");
}

function enqueue(url: string) {
  if (visited.has(url) || queued.has(url)) return;
  if (visited.size + queue.length >= MAX_PAGES) return;

  queued.add(url);
  queue.push(url);
}

function save(name: string, data: Iterable<string>) {
  const values = [...new Set(data)].sort();
  return Bun.write(name, values.join("\n") + "\n");
}

async function checkpoint() {
  const gov = new Set<string>();

  for (const host of externalHosts) {
    if (/\.(gov\.in|nic\.in|mil\.in|ac\.in|edu\.in|res\.in)$/i.test(host)) {
      gov.add(host);
    }
  }

  await Promise.all([
    save("all-urls. ", allUrls),
    save("internal-urls.txt", internalUrls),
    save("external-urls.txt", externalUrls),
    save("external-hosts.txt", externalHosts),
    save("indian-gov-domains.txt", gov),
    save("visited-pages.txt", visited),
  ]);

  console.log(
    `[CHECKPOINT] ${processed} pages | ${allUrls.size} URLs | ${externalHosts.size} hosts`
  );
}

async function fetchPage(url: string): Promise<string[]> {
  for (let attempt = 0; attempt <= RETRIES; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT);

    try {
      const response = await fetch(url, {
        signal: controller.signal,
        redirect: "follow",
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; IGODResearchCrawler/1.0)",
          "Accept": "text/html,application/xhtml+xml",
        },
        ...(TLS_INSECURE
          ? { tls: { rejectUnauthorized: false } }
          : {}),
      });

      if (response.status === 429 || response.status === 503) {
        const retryAfter = Number(response.headers.get("retry-after"));
        await response.body?.cancel();

        if (attempt < RETRIES) {
          await Bun.sleep(
            Number.isFinite(retryAfter) && retryAfter > 0
              ? Math.min(retryAfter * 1000, 30000)
              : 1500 * (attempt + 1)
          );
          continue;
        }

        return [];
      }

      if (!response.ok) {
        console.log(`[HTTP ${response.status}] ${url}`);
        return [];
      }

      const type = response.headers.get("content-type") || "";

      if (!/text\/html|application\/xhtml\+xml/i.test(type)) {
        return [];
      }

      const html = await response.text();
      const { document } = parseHTML(html);
      const base = response.url || url;
      const found = new Set<string>();

      for (const el of document.querySelectorAll(
        "a[href],area[href],iframe[src],frame[src],link[href],form[action]"
      )) {
        const raw =
          el.getAttribute("href") ||
          el.getAttribute("src") ||
          el.getAttribute("action");

        if (!raw) continue;

        const normalized = normalize(raw, base);
        if (normalized) found.add(normalized);
      }

      for (const el of document.querySelectorAll("[data-href],[data-url]")) {
        const raw =
          el.getAttribute("data-href") ||
          el.getAttribute("data-url");

        if (!raw) continue;

        const normalized = normalize(raw, base);
        if (normalized) found.add(normalized);
      }

      return [...found];
    } catch (error) {
      if (attempt === RETRIES) {
        failed++;
        console.log(`[FAILED] ${url}: ${String(error)}`);
        return [];
      }

      await Bun.sleep(500 * (attempt + 1));
    } finally {
      clearTimeout(timer);
    }
  }

  return [];
}

async function processPage(url: string) {
  const links = await fetchPage(url);

  for (const link of links) {
    allUrls.add(link);

    if (internal(link)) {
      internalUrls.add(link);

      if (!staticFile.test(new URL(link).pathname)) {
        enqueue(link);
      }
    } else {
      externalUrls.add(link);
      externalHosts.add(new URL(link).hostname.toLowerCase());
    }
  }

  processed++;
}

async function main() {
  console.log("========== IGOD FAST CRAWLER ==========");
  console.log(`Concurrency: ${CONCURRENCY}`);
  console.log(`Maximum pages: ${MAX_PAGES}`);
  console.log(`TLS verification: ${TLS_INSECURE ? "DISABLED" : "ENABLED"}`);

  for (const seed of seeds) {
    enqueue(new URL(seed, ROOT).href);
  }

  process.on("SIGINT", () => {
    console.log("\n[!] Interrupt received. Finishing current batch...");
    interrupted = true;
  });

  while (queue.length > 0 && !interrupted) {
    const batch = queue.splice(0, CONCURRENCY);

    for (const url of batch) {
      queued.delete(url);
      visited.add(url);
    }

    await Promise.all(batch.map(processPage));

    console.log(
      `[${processed}] Processed | ${queue.length} queued | ` +
      `${allUrls.size} URLs | ${externalHosts.size} hosts | ${failed} failures`
    );

    if (processed % CHECKPOINT_EVERY < batch.length || interrupted) {
      await checkpoint();
    }
  }

  await checkpoint();

  console.log("\n========== COMPLETE ==========");
  console.log(`Processed: ${processed}`);
  console.log(`Visited: ${visited.size}`);
  console.log(`All URLs: ${allUrls.size}`);
  console.log(`Internal: ${internalUrls.size}`);
  console.log(`External: ${externalUrls.size}`);
  console.log(`External hosts: ${externalHosts.size}`);
  console.log(`Failed: ${failed}`);
}

await main();

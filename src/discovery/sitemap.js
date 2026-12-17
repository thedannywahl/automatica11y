import { gunzipSync } from "node:zlib";
import { inScope } from "./context.js";

const MAX_BYTES = 5 * 1024 * 1024;
const SITEMAP_NAMESPACES = new Set(["", "http://www.sitemaps.org/schemas/sitemap/0.9", "https://www.sitemaps.org/schemas/sitemap/0.9", "http://www.google.com/schemas/sitemap/0.9", "http://www.google.com/schemas/sitemap/0.84"]);

/**
 * Fetch only approved sitemap documents. Browser cookies are scoped by Playwright;
 * headers are supplied per URL, never forwarded across a redirect automatically.
 * @param {string} input
 * @param {{ root: string, headers: (url: string) => Promise<Record<string, string>>, fetch?: typeof globalThis.fetch }} options
 */
export async function fetchSitemap(input, { root, headers, fetch = globalThis.fetch }) {
  let url = input;
  for (let redirect = 0; redirect <= 5; redirect++) {
    if (!inScope(url, root, "origin")) throw new Error("Sitemap redirect left the approved origin.");
    const response = await fetch(url, { headers: await headers(url), redirect: "manual", signal: AbortSignal.timeout(15_000) });
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location");
      await response.body?.cancel();
      if (!location) throw new Error("Sitemap redirect has no Location header.");
      url = new URL(location, url).href;
      continue;
    }
    if (!response.ok) {
      await response.body?.cancel();
      throw new Error(`Sitemap responded with HTTP ${response.status}.`);
    }
    if (Number(response.headers.get("content-length")) > MAX_BYTES) {
      await response.body?.cancel();
      throw new Error("Sitemap exceeds the 5 MiB response limit.");
    }
    const chunks = [];
    let bytes = 0;
    for await (const chunk of response.body) {
      bytes += chunk.length;
      if (bytes > MAX_BYTES) throw new Error("Sitemap exceeds the 5 MiB response limit.");
      chunks.push(chunk);
    }
    let body = Buffer.concat(chunks);
    if (body[0] === 0x1f && body[1] === 0x8b) body = gunzipSync(body, { maxOutputLength: MAX_BYTES });
    const xml = body.toString("utf8");
    if (/<!DOCTYPE|<!ENTITY/i.test(xml) || !/<(?:[\w.-]+:)?(?:urlset|sitemapindex)(?:\s|\/?>)/.test(xml)) throw new Error("Expected sitemap XML without DTD/entity declarations.");
    return xml;
  }
  throw new Error("Sitemap redirect limit exceeded.");
}

/**
 * Parse approved sitemap documents without allowing the parser to fetch nested URLs.
 * @param {string[]} sources
 * @param {{ root: string, headers: (url: string) => Promise<Record<string, string>>, add: (url: string) => Promise<void>, event: (url: string, reason: string) => void, gap: (reason: string) => void }} options
 */
export async function loadSitemaps(sources, { root, headers, add, event, gap }) {
  const { default: sax } = await import("sax");
  const pending = sources.map((url) => ({ url, depth: 0 }));
  const seen = new Set();
  const deadline = Date.now() + 120_000;
  let entries = 0;
  while (pending.length) {
    if (seen.size >= 100 || Date.now() > deadline) {
      gap("Sitemap document/time limit reached; remaining inventory is unknown.");
      break;
    }
    const source = pending.shift();
    if (seen.has(source.url)) continue;
    seen.add(source.url);
    try {
      const xml = await fetchSitemap(source.url, { root, headers });
      const parser = sax.parser(true, { xmlns: true });
      parser.onerror = (error) => { throw error; };
      /** @type {Array<{ loc: string, nested: boolean }>} */
      const items = [];
      /** @type {Array<{ local: string, sitemap: boolean }>} */
      const path = [];
      let nested = false;
      let location = "";
      parser.onopentag = (tag) => {
        if (!("local" in tag)) throw new Error("Sitemap parser did not provide XML namespaces.");
        path.push({ local: tag.local, sitemap: SITEMAP_NAMESPACES.has(tag.uri) });
        if (path.length === 1) {
          if (!path[0].sitemap || !["urlset", "sitemapindex"].includes(tag.local)) throw new Error("Expected a sitemap XML root.");
          nested = tag.local === "sitemapindex";
        }
        if (path.length === 3 && tag.local === "loc" && path.every((part) => part.sitemap) && path[1].local === (nested ? "sitemap" : "url")) location = "";
      };
      const text = (/** @type {string} */ value) => {
        if (path.length === 3 && path.every((part) => part.sitemap) && path[2].local === "loc" && path[1].local === (nested ? "sitemap" : "url")) location += value;
      };
      parser.ontext = text;
      parser.oncdata = text;
      parser.onclosetag = () => {
        if (path.length === 3 && path.every((part) => part.sitemap) && path[2].local === "loc" && path[1].local === (nested ? "sitemap" : "url") && location.trim() && items.length <= 10_000) {
          items.push({ loc: location.trim(), nested });
        }
        path.pop();
      };
      parser.write(xml).close();
      for (const item of items) {
        if (++entries > 10_000) {
          gap("Sitemap entry limit reached; remaining inventory is unknown.");
          return;
        }
        const url = new URL(item.loc).href;
        if (!inScope(url, root, "origin")) {
          event(url, "sitemap-outside-origin");
        } else if (item.nested) {
          if (source.depth >= 5) gap("Sitemap index depth limit reached.");
          else pending.push({ url, depth: source.depth + 1 });
        } else {
          await add(url);
        }
      }
    } catch (error) {
      event(source.url, "sitemap-failed");
      gap(`Sitemap ${source.url}: ${error instanceof Error ? error.message : "loading failed"}`);
    }
  }
}

import assert from "node:assert/strict";

const base = process.env.SEO_CHECK_URL || "http://localhost:3000";
const canonicalOrigin = "https://srivigneshwarapackaging.com";
// Every public page is in the sitemap, so the sitemap is the list to check.
const listed = await (await fetch(new URL("/sitemap.xml", base))).text();
const routes = [...listed.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url).pathname);
assert(routes.length >= 17, `sitemap lists only ${routes.length} pages`);
const pages = new Map();
const attribute = (tag, name) => tag.match(new RegExp(`\\b${name}="([^"]*)"`, "i"))?.[1];
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "gi"))].map(m => m[0]);
async function get(path) {
  const response = await fetch(new URL(path, base), { signal: AbortSignal.timeout(60000) });
  assert.equal(response.status, 200, `${path} must return 200`);
  return response;
}

for (const route of routes) {
  const html = await (await get(route)).text();
  pages.set(route, html);
  assert.equal(tags(html, "h1").length, 1, `${route}: expected one H1`);
  assert.match(html, /<title>[^<]+<\/title>/, `${route}: missing title`);
  const metas = tags(html, "meta");
  assert(metas.some(t => attribute(t, "name") === "description" && attribute(t, "content")?.length), `${route}: missing description`);
  assert(!metas.some(t => attribute(t, "name") === "robots" && attribute(t, "content")?.includes("noindex")), `${route}: public page is noindex`);
  const canonical = tags(html, "link").filter(t => attribute(t, "rel") === "canonical");
  assert.equal(canonical.length, 1, `${route}: expected one canonical`);
  assert.equal(new URL(attribute(canonical[0], "href")).href, new URL(route, canonicalOrigin).href);
  assert(metas.some(t => attribute(t, "property") === "og:image"), `${route}: missing OG image`);
  for (const img of tags(html, "img")) assert.notEqual(attribute(img, "alt"), undefined, `${route}: image missing alt`);
  let previous = 0;
  for (const heading of html.matchAll(/<h([1-6])\b/gi)) {
    const level = Number(heading[1]);
    assert(level <= previous + 1, `${route}: heading jumps H${previous} → H${level}`);
    previous = level;
  }
  console.log(`PASS ${route}: title, description, canonical, OG, indexing, H1, headings, alt attributes`);
}

for (const [route, html] of pages) {
  for (const tag of tags(html, "a")) {
    const href = attribute(tag, "href");
    if (!href || (!href.startsWith("/") && !href.startsWith("#")) || href.startsWith("//")) continue;
    const url = new URL(href, new URL(route, base));
    const target = pages.get(url.pathname);
    if (!target) { await get(url.pathname); continue; }
    if (url.hash) assert(tags(target, "[a-z][a-z0-9]*").some(t => attribute(t, "id") === decodeURIComponent(url.hash.slice(1))), `${route}: broken link ${href}`);
  }
}
const sitemap = await (await get("/sitemap.xml")).text();
for (const route of routes) assert(sitemap.includes(new URL(route, canonicalOrigin).href));
assert(!/localhost|\/admin|\/auth/.test(sitemap));
const robots = await (await get("/robots.txt")).text();
assert(robots.includes(`${canonicalOrigin}/sitemap.xml`));
assert(!robots.includes("localhost"));
const auth = await (await get("/auth/admin")).text();
assert(tags(auth, "meta").some(t => attribute(t, "name") === "robots" && attribute(t, "content")?.includes("noindex")));
const og = await get("/opengraph-image");
assert(og.headers.get("content-type")?.startsWith("image/"));
assert((await og.arrayBuffer()).byteLength > 1000);
const schemas = [...pages.get("/").matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
assert(schemas.length > 0, "Missing business schema");
const homepageSchemas = schemas.map((block) => JSON.parse(block[1]));
const business = homepageSchemas.find((schema) => schema["@type"] === "LocalBusiness");
const website = homepageSchemas.find((schema) => schema["@type"] === "WebSite");
assert(business, "Missing LocalBusiness schema");
assert(website, "Missing WebSite schema");
assert.equal(business.url, canonicalOrigin);
assert.equal(website.url, canonicalOrigin);
for (const route of routes.filter((path) => !["/", "/privacy", "/terms"].includes(path))) {
  const routeSchemas = [
    ...pages.get(route).matchAll(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g
    ),
  ].map((block) => JSON.parse(block[1]));
  assert(
    routeSchemas.some((schema) => schema["@type"] === "BreadcrumbList"),
    `${route}: missing breadcrumb schema`
  );
}
const titles = new Map();
for (const [route, html] of pages) {
  const title = html.match(/<title>([^<]+)<\/title>/)[1];
  assert(!titles.has(title), `${route} and ${titles.get(title)} share a title`);
  titles.set(title, route);
}
console.log("PASS unique titles, internal links, anchors, sitemap, robots, private-page noindex, OG image and structured data");

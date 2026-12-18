import fs from "node:fs";
const url = new URL(process.argv[2]);
if (
  url.protocol !== "https:" ||
  url.username ||
  url.password ||
  url.search ||
  url.hash ||
  url.pathname.match(/[&<>"]/) ||
  !url.pathname.endsWith("/")
)
  throw Error("Supply the HTTPS Pages base URL, ending in /");
const file = "index.html";
const html = fs
  .readFileSync(file, "utf8")
  .replace(
    /(<meta\s+property="og:image"\s+content=")[^"]+"/,
    "$1" + url.href + 'assets/social.jpg"',
  );
if (!html.includes(url.href + "assets/social.jpg"))
  throw Error("og:image missing");
fs.writeFileSync(file, html);
fs.writeFileSync(
  "robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + url.href + "sitemap.xml\n",
);
fs.writeFileSync(
  "sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' +
    url.href +
    "</loc></url></urlset>\n",
);

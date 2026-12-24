const fs = require('node:fs');
const path = require('node:path');

const ALIASES = {'/readme': '/'};

function redirectPage(siteUrl, target) {
  const href = `${siteUrl}${target}`;
  return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8">
    <title>Redirecting…</title>
    <link rel="canonical" href="${href}">
    <meta http-equiv="refresh" content="0; url=${target}">
    <script>window.location.replace(${JSON.stringify(target)} + window.location.search + window.location.hash);</script>
  </head>
  <body><a href="${target}">${href}</a></body>
</html>
`;
}

function listHtml(dir, base = '') {
  return fs.readdirSync(path.join(dir, base), {withFileTypes: true}).flatMap((entry) => {
    const rel = path.join(base, entry.name);
    if (entry.isDirectory()) return listHtml(dir, rel);
    return entry.name.endsWith('.html') ? [rel] : [];
  });
}

function writeStub(outDir, from, to, siteUrl) {
  const file = path.join(outDir, from, 'index.html');
  if (fs.existsSync(file)) return false;
  fs.mkdirSync(path.dirname(file), {recursive: true});
  fs.writeFileSync(file, redirectPage(siteUrl, to));
  return true;
}

// GitHub Pages cannot send real redirects, and GitBook answered "/page/" and
// "/readme" with redirects, so old links in that form get meta-refresh stubs.
module.exports = function gitbookUrlRedirects() {
  return {
    name: 'gitbook-url-redirects',
    async postBuild({outDir, siteConfig}) {
      const siteUrl = siteConfig.url.replace(/\/$/, '');
      let count = 0;
      for (const file of listHtml(outDir)) {
        if (file === 'index.html' || file === '404.html' || path.basename(file) === 'index.html') continue;
        const route = `/${file.replace(/\.html$/, '')}`;
        if (writeStub(outDir, route, route, siteUrl)) count++;
      }
      for (const [from, to] of Object.entries(ALIASES)) {
        if (writeStub(outDir, from, to, siteUrl)) count++;
      }
      console.log(`[gitbook-url-redirects] wrote ${count} redirect pages`);
    },
  };
};

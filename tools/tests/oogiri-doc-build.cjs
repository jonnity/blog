// npm run build の後に node --test tools/tests/oogiri-doc-build.cjs で実行する。
const assert = require("node:assert/strict");
const fs = require("node:fs");
const test = require("node:test");
const frontMatter = require("front-matter");

for (const key of ["terms", "privacy"]) {
  test(`${key} の静的 HTML に正本の URL・表題・原稿ごとの日付が出る`, () => {
    const path = `/work/oogiri-doc/${key}`;
    const url = `https://jonnity.com${path}`;
    const { attributes } = frontMatter(
      fs.readFileSync(`src/works/oogiri-doc/${key}.md`, "utf8"),
    );
    const html = fs.readFileSync(`out${path}/index.html`, "utf8");
    const [head, body] = html.split("</head>");

    // Next.js の末尾スラッシュ補完や、同じタグの二重出力も検出する。
    assert.deepEqual(
      [...head.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(
        (m) => m[1],
      ),
      [url],
    );
    assert.deepEqual(
      [...head.matchAll(/<meta property="og:url" content="([^"]+)"/g)].map(
        (m) => m[1],
      ),
      [url],
    );
    assert.deepEqual(
      [...body.matchAll(/<h1[^>]*>(.*?)<\/h1>/g)].map((m) => m[1]),
      [attributes.title],
    );
    const dates = [attributes.createdAt, attributes.updatedAt].filter(Boolean);
    assert.deepEqual(
      [...body.matchAll(/<time datetime="([^"]+)">([^<]+)<\/time>/gi)].map(
        (m) => m.slice(1),
      ),
      dates.map((date) => [
        date.replaceAll("/", "-"),
        date.split("/").map(Number).join("/"),
      ]),
    );
    assert.equal(body.includes("なし（初版）"), !attributes.updatedAt);
  });
}

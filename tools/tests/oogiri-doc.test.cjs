const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const frontMatter = require("front-matter");
const sitemap = require("../../next-sitemap.config.js");

const base = "/work/oogiri-doc";

function readSource(suffix) {
  const file = path.resolve(
    __dirname,
    "../../src/works/oogiri-doc" + suffix + ".md",
  );
  return frontMatter(fs.readFileSync(file, "utf8"));
}

test("紹介にはログイン要件と公開ログの区別があり、履歴の前から両文書に進める", () => {
  const { body } = readSource("");
  const [intro, history] = body.split("## リリースノート");
  assert.ok(history);
  assert.doesNotMatch(
    body,
    /ユーザー名のみ|未認証ユーザーのゲスト参加|本サイトのプライバシーポリシー/,
  );
  assert.match(
    intro,
    /作成・参加・回答には、Google、X、Discordのいずれかでログインが必要/,
  );
  assert.match(intro, /ログインしなくても公開済みの回答ログを読めます/);
  assert.match(intro, /^## プライバシーポリシー$/m);
  for (const href of [base + "/terms", base + "/privacy", "/profile"]) {
    assert.ok(intro.includes(`](${href})`), href);
  }
});

for (const [key, title, other] of [
  ["terms", "利用規約", "privacy"],
  ["privacy", "プライバシーポリシー", "terms"],
]) {
  test(`${title}の表題は原稿のメタデータだけにあり、窓口ともう一方の文書へ進める`, () => {
    const { attributes, body } = readSource("/" + key);
    assert.equal(attributes.title, "大喜利DOC " + title);
    assert.doesNotMatch(body, /^# |^\*\*大喜利DOC /m);
    assert.match(body, /^## お問い合わせ・権利侵害の申し立て$/m);
    assert.ok(body.includes("[プロフィール](/profile)上部のSNS"));
    assert.ok(body.includes(`](${base}/${other})`));
  });
}

for (const zone of ["Asia/Tokyo", "UTC"]) {
  test(`${zone} でもサイトマップのURLと暦日は末尾の / に依存しない`, async (t) => {
    const original = process.env.TZ;
    t.after(() => {
      if (original === undefined) delete process.env.TZ;
      else process.env.TZ = original;
    });
    process.env.TZ = zone;
    for (const suffix of ["", "/terms", "/privacy"]) {
      const { createdAt, updatedAt } = readSource(suffix).attributes;
      const loc = base + suffix;
      const lastmod = (updatedAt || createdAt).replaceAll("/", "-");
      for (const input of [loc, loc + "/"]) {
        assert.deepEqual(await sitemap.transform(sitemap, input), {
          loc,
          lastmod,
          trailingSlash: false,
        });
      }
    }
  });
}
